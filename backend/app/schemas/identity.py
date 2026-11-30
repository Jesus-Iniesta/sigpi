"""Pydantic contracts for user accounts and role assignments."""

import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.core.permissions import RoleName
from app.models.enums import SupportLevel, UserType


class UserCreate(BaseModel):
    """Datos que captura el administrador al dar de alta una cuenta (S5-27).

    El alta ya no depende del directorio institucional: nombre, correo y tipo se
    capturan en SIGPI. La cuenta institucional es opcional; si no se envía, el
    servicio la genera a partir del correo.
    """

    model_config = ConfigDict(extra="forbid")

    full_name: str = Field(min_length=1, max_length=180)
    email: str = Field(min_length=3, max_length=254)
    user_type: UserType
    institutional_id: str | None = Field(default=None, min_length=1, max_length=80)
    password: str = Field(min_length=8, max_length=128)
    role: RoleName
    unit_id: uuid.UUID | None = None
    max_load: int | None = Field(default=None, ge=0)

    @field_validator("full_name")
    @classmethod
    def _recorta_nombre(cls, value: str) -> str:
        value = " ".join(value.split())
        if not value:
            raise ValueError("El nombre completo es obligatorio.")
        return value

    @field_validator("email")
    @classmethod
    def _normaliza_correo(cls, value: str) -> str:
        # El dominio institucional lo valida el servicio, que responde con el
        # código `non_institutional_email` (HU-10.1).
        return value.strip().lower()

    @field_validator("institutional_id")
    @classmethod
    def _recorta_cuenta(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = value.strip()
        if not value:
            raise ValueError("La cuenta institucional no puede quedar en blanco.")
        return value


class UserUpdate(BaseModel):
    """Fields that can be modified on an existing account.

    Only fields explicitly sent by the client are applied (ver `exclude_unset`
    en el servicio); omitir un campo lo deja sin cambios, mientras que enviarlo
    explícitamente como `null` lo limpia.
    """

    model_config = ConfigDict(extra="forbid")

    role: RoleName | None = None
    unit_id: uuid.UUID | None = None
    max_load: int | None = Field(default=None, ge=0)


class UserRead(BaseModel):
    """Public representation of a user account, with roles flattened to their names."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    institutional_id: str
    full_name: str
    email: str
    user_type: UserType
    support_level: SupportLevel | None
    is_active: bool
    max_load: int | None
    roles: list[str]
    created_at: datetime
    updated_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _flatten_roles(cls, data: Any) -> Any:
        if isinstance(data, dict):
            return data
        role_names = [ur.role.name for ur in getattr(data, "roles", []) if ur.role is not None]
        return {
            "id": data.id,
            "institutional_id": data.institutional_id,
            "full_name": data.full_name,
            "email": data.email,
            "user_type": data.user_type,
            "support_level": data.support_level,
            "is_active": data.is_active,
            "max_load": data.max_load,
            "roles": role_names,
            "created_at": data.created_at,
            "updated_at": data.updated_at,
        }
