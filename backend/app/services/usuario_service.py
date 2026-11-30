"""Use cases for provisioning and maintaining user accounts (HU-10.1)."""

import re
import uuid
from typing import Any

from sqlalchemy.exc import IntegrityError

from app.core.exceptions import BusinessRuleError
from app.core.permissions import RoleName
from app.core.security import hash_password, is_institutional_email
from app.domain.auditoria import AuditContext, campos_modificados, snapshot
from app.models.enums import UserType
from app.models.identity import User
from app.repositories.usuario_repository import UsuarioRepository
from app.services.auditoria_service import AuditoriaService

ENTIDAD_USUARIO = "user"
# Campos del usuario que se guardan en la bitácora; `password_hash` nunca se incluye.
CAMPOS_AUDITADOS_USUARIO: tuple[str, ...] = (
    "id",
    "institutional_id",
    "full_name",
    "email",
    "user_type",
    "unit_id",
    "max_load",
    "is_active",
)


def _snapshot_usuario(user: User) -> dict[str, Any]:
    datos = snapshot(user, CAMPOS_AUDITADOS_USUARIO)
    datos["roles"] = sorted(ur.role.name for ur in user.roles if ur.role is not None)
    return datos


# Longitud de la columna `users.institutional_id`.
_MAX_INSTITUTIONAL_ID = 80
# Caracteres que se conservan al generar la cuenta a partir del correo.
_CARACTERES_NO_VALIDOS = re.compile(r"[^a-z0-9._-]+")


class DuplicateUserError(ValueError):
    """Raised when the account is already registered in SIGPI."""


class NonInstitutionalEmailError(BusinessRuleError):
    """El correo capturado en el alta no es institucional (HU-10.1)."""

    code = "non_institutional_email"
    default_message = "El correo debe ser institucional (@uaemex.mx o @alumno.uaemex.mx)."


class RoleNotConfiguredError(LookupError):
    """Raised when the requested role has not been seeded into the database."""


class UsuarioService:
    def __init__(self, repository: UsuarioRepository, auditoria: AuditoriaService) -> None:
        self.repository = repository
        self.auditoria = auditoria

    async def create_user(
        self,
        *,
        full_name: str,
        email: str,
        user_type: UserType,
        password: str,
        role: RoleName,
        institutional_id: str | None = None,
        unit_id: uuid.UUID | None = None,
        max_load: int | None = None,
        contexto: AuditContext | None = None,
    ) -> User:
        """Da de alta una cuenta con los datos capturados en SIGPI (S5-27).

        No consulta el directorio institucional. El correo debe ser institucional y
        único; si no se indica la cuenta institucional, se genera a partir del correo.
        """
        email = email.strip().lower()
        if not is_institutional_email(email):
            raise NonInstitutionalEmailError(
                f"El correo {email} no es institucional (@uaemex.mx o @alumno.uaemex.mx)."
            )
        if await self.repository.get_by_email(email) is not None:
            raise DuplicateUserError(f"Ya existe una cuenta con el correo {email}.")

        if institutional_id is None:
            institutional_id = await self._cuenta_disponible(email)
        elif await self.repository.get_by_institutional_id(institutional_id) is not None:
            raise DuplicateUserError(f"La cuenta {institutional_id} ya está registrada en SIGPI.")

        role_row = await self.repository.get_role_by_name(role)
        if role_row is None:
            raise RoleNotConfiguredError(f"El rol {role.value} no está configurado.")

        user = User(
            institutional_id=institutional_id,
            full_name=full_name,
            email=email,
            password_hash=hash_password(password),
            user_type=user_type,
            unit_id=unit_id,
            max_load=max_load,
            is_active=True,
        )
        try:
            created = await self.repository.add(user)
        except IntegrityError as exc:
            # Otra alta simultánea ocupó el mismo correo o la misma cuenta.
            await self.repository.rollback()
            raise DuplicateUserError(
                f"Ya existe una cuenta con el correo {email} o la cuenta {institutional_id}."
            ) from exc
        await self.repository.assign_role(created.id, role_row.id)
        loaded = await self.repository.get_by_id(created.id)
        assert loaded is not None
        await self.auditoria.registrar(
            contexto,
            action="usuario.creado",
            entity_type=ENTIDAD_USUARIO,
            entity_id=loaded.id,
            new_values=_snapshot_usuario(loaded),
        )
        await self.repository.commit()
        return loaded

    async def _cuenta_disponible(self, email: str) -> str:
        """Genera una cuenta institucional libre a partir de la parte local del correo.

        `ldiazm@alumno.uaemex.mx` → `ldiazm`; si ya existe, `ldiazm-2`, `ldiazm-3`…
        """
        local = email.split("@", 1)[0]
        base = _CARACTERES_NO_VALIDOS.sub("", local).strip("._-") or "usuario"
        base = base[:_MAX_INSTITUTIONAL_ID]
        candidata = base
        sufijo = 1
        while await self.repository.get_by_institutional_id(candidata) is not None:
            sufijo += 1
            marca = f"-{sufijo}"
            candidata = base[: _MAX_INSTITUTIONAL_ID - len(marca)] + marca
        return candidata

    async def deactivate_user(
        self, user_id: uuid.UUID, contexto: AuditContext | None = None
    ) -> User:
        user = await self.repository.get_by_id(user_id)
        if user is None:
            raise LookupError(f"No existe un usuario con id {user_id}.")
        antes = _snapshot_usuario(user)
        deactivated = await self.repository.deactivate(user)
        old_values, new_values = campos_modificados(antes, _snapshot_usuario(deactivated))
        await self.auditoria.registrar(
            contexto,
            action="usuario.desactivado",
            entity_type=ENTIDAD_USUARIO,
            entity_id=deactivated.id,
            old_values=old_values,
            new_values=new_values,
        )
        await self.repository.commit()
        return deactivated

    async def list_active_users(self) -> list[User]:
        return await self.repository.list_active()

    async def update_user(
        self,
        user_id: uuid.UUID,
        updates: dict[str, Any],
        contexto: AuditContext | None = None,
    ) -> User:
        user = await self.repository.get_by_id(user_id)
        if user is None:
            raise LookupError(f"No existe un usuario con id {user_id}.")
        antes = _snapshot_usuario(user)

        role = updates.pop("role", None)
        if role is not None:
            role_row = await self.repository.get_role_by_name(role)
            if role_row is None:
                raise RoleNotConfiguredError(f"El rol {role.value} no está configurado.")
            await self.repository.replace_roles(user.id, role_row.id)

        if updates:
            await self.repository.update_fields(user, updates)

        refreshed = await self.repository.get_by_id(user_id)
        assert refreshed is not None
        old_values, new_values = campos_modificados(antes, _snapshot_usuario(refreshed))
        await self.auditoria.registrar(
            contexto,
            action="usuario.modificado",
            entity_type=ENTIDAD_USUARIO,
            entity_id=refreshed.id,
            old_values=old_values,
            new_values=new_values,
        )
        await self.repository.commit()
        return refreshed
