"""Resumen operativo del panel de inicio para el personal que atiende solicitudes."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_current_user, require_permission
from app.core.permissions import Permission, RoleName
from app.db.session import get_session
from app.models.identity import User
from app.repositories.panel_repository import PanelRepository
from app.schemas.panel import EventoActividadRead, ResumenPanelRead
from app.services.panel_service import PanelService

router = APIRouter(
    prefix="/panel",
    tags=["panel"],
    # Administrador, jefe de servicio y técnico de soporte: quienes ven las tarjetas.
    dependencies=[Depends(require_permission(Permission.REQUESTS_UPDATE))],
)


# Roles que supervisan todo el servicio y ven la bitácora completa.
ROLES_SUPERVISION = frozenset({RoleName.ADMINISTRATOR.value, RoleName.SERVICE_MANAGER.value})


def get_panel_service(session: AsyncSession = Depends(get_session)) -> PanelService:
    return PanelService(PanelRepository(session))


@router.get("/resumen", response_model=ResumenPanelRead)
async def resumen(service: PanelService = Depends(get_panel_service)):
    """Solicitudes activas, en seguimiento (y cuántas en riesgo de SLA) y resueltas del mes."""
    return await service.resumen()


@router.get("/actividad", response_model=list[EventoActividadRead])
async def actividad(
    limite: int = Query(default=6, ge=1, le=20),
    user: User = Depends(get_current_user),
    service: PanelService = Depends(get_panel_service),
):
    """Últimos eventos de la bitácora de solicitudes, del más reciente al más antiguo.

    El administrador y el jefe de servicio ven todos; el técnico de soporte, solo los
    de solicitudes que tiene o tuvo asignadas y los que registró él mismo.
    """
    roles = {ur.role.name for ur in user.roles if ur.role is not None}
    supervisa = bool(roles & ROLES_SUPERVISION)
    return await service.actividad(limite, participante_id=None if supervisa else user.id)
