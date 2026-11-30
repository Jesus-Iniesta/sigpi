"""Cifras del panel de inicio del personal: activas, en seguimiento y resueltas del mes."""

import uuid
from dataclasses import dataclass
from datetime import UTC, datetime

from app.core.config import settings
from app.domain.panel import AbiertaMedida, ResueltaMedida, ResumenPanel, resumir_panel
from app.models.enums import RequestStatus
from app.models.request import Request
from app.repositories.panel_repository import PanelRepository
from app.services.sla_clock_service import minutos_efectivos
from app.services.sla_service import as_utc


def _comprometidos(request: Request) -> int | None:
    version = request.service_level_version
    return version.resolution_minutes if version else None


@dataclass(frozen=True)
class EventoActividad:
    id: uuid.UUID
    solicitud_id: uuid.UUID
    folio: str
    titulo: str
    accion: str
    estatus_nuevo: RequestStatus | None
    autor: str | None
    fecha: datetime


class PanelService:
    def __init__(self, repository: PanelRepository) -> None:
        self._repository = repository

    async def resumen(self, ahora: datetime | None = None) -> ResumenPanel:
        corte = ahora or datetime.now(UTC)
        inicio_mes = corte.astimezone(UTC).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        abiertas = [
            AbiertaMedida(
                estatus=str(r.status),
                minutos_efectivos=minutos_efectivos(r, corte),
                minutos_comprometidos=_comprometidos(r),
            )
            for r in await self._repository.abiertas()
        ]
        resueltas = [
            ResueltaMedida(
                minutos_resolucion=r.resolution_minutes,
                minutos_comprometidos=_comprometidos(r),
            )
            for r in await self._repository.resueltas_desde(inicio_mes)
        ]
        return resumir_panel(abiertas, resueltas, inicio_mes.date(), settings.sla_warning_threshold)

    async def actividad(
        self, limite: int, participante_id: uuid.UUID | None = None
    ) -> list[EventoActividad]:
        """Últimos eventos de la bitácora; `participante_id` acota a lo de esa persona."""
        entradas = await self._repository.actividad_reciente(limite, participante_id)
        return [
            EventoActividad(
                id=e.id,
                solicitud_id=e.request_id,
                folio=e.request.folio,
                titulo=e.request.title,
                accion=e.action,
                estatus_nuevo=e.new_status,
                autor=e.author.full_name if e.author else None,
                fecha=as_utc(e.created_at),
            )
            for e in entradas
        ]
