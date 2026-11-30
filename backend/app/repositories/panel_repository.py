"""Consultas de solo lectura para el panel de inicio del personal."""

import uuid
from collections.abc import Sequence
from datetime import datetime

from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.request import Request, RequestAssignment, RequestLog
from app.services.sla_monitor_service import ESTADOS_CERRADOS


class PanelRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def abiertas(self) -> Sequence[Request]:
        """Solicitudes no resueltas ni cerradas, con lo necesario para medir su SLA."""
        result = await self._session.scalars(
            select(Request)
            .where(Request.status.not_in(list(ESTADOS_CERRADOS)))
            .options(
                selectinload(Request.service_level_version),
                selectinload(Request.sla_pauses),
            )
        )
        return list(result)

    async def resueltas_desde(self, inicio: datetime) -> Sequence[Request]:
        """Solicitudes resueltas a partir de `inicio` (sigan resueltas o ya cerradas)."""
        result = await self._session.scalars(
            select(Request)
            .where(Request.resolved_at.is_not(None), Request.resolved_at >= inicio)
            .options(selectinload(Request.service_level_version))
        )
        return list(result)

    async def actividad_reciente(
        self, limite: int, participante_id: uuid.UUID | None = None
    ) -> Sequence[RequestLog]:
        """Entradas más recientes de la bitácora de solicitudes.

        Con `participante_id`, solo las de solicitudes que esa persona tiene o tuvo
        asignadas y las que registró ella misma; con `None`, todas.
        """
        consulta = (
            select(RequestLog)
            .options(selectinload(RequestLog.request), selectinload(RequestLog.author))
            .order_by(RequestLog.created_at.desc(), RequestLog.id.desc())
            .limit(limite)
        )
        if participante_id is not None:
            asignadas = select(RequestAssignment.request_id).where(
                RequestAssignment.technician_id == participante_id
            )
            consulta = consulta.where(
                or_(
                    RequestLog.author_id == participante_id,
                    RequestLog.request_id.in_(asignadas),
                )
            )
        result = await self._session.scalars(consulta)
        return list(result)
