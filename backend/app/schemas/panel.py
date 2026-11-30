"""Esquema de respuesta del panel de inicio del personal."""

import uuid
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict

from app.models.enums import RequestStatus


class ResumenPanelRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    mes: date
    activas: int
    sin_asignar: int
    en_seguimiento: int
    requieren_atencion: int
    resueltas_mes: int
    resueltas_mes_con_sla: int
    resueltas_mes_en_tiempo: int
    cumplimiento_sla_mes: float | None


class EventoActividadRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    solicitud_id: uuid.UUID
    folio: str
    titulo: str
    accion: str
    estatus_nuevo: RequestStatus | None
    autor: str | None
    fecha: datetime
