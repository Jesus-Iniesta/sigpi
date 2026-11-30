"""Cálculo puro de las cifras del panel de inicio del personal (resumen operativo).

No conoce la base de datos ni HTTP: recibe las solicitudes abiertas y las resueltas
en el mes, ya medidas por el servicio, y devuelve las cifras de las tarjetas.
"""

from collections.abc import Iterable
from dataclasses import dataclass
from datetime import date

# Abiertas que todavía no tienen técnico trabajándolas.
ESTADOS_SIN_ASIGNAR = frozenset(
    {"registered", "pending_verification", "classified", "pending_review"}
)
# Abiertas que ya están en manos de un técnico.
ESTADOS_EN_SEGUIMIENTO = frozenset({"assigned", "in_progress", "waiting", "escalated"})


@dataclass(frozen=True)
class AbiertaMedida:
    estatus: str
    # Tiempo efectivo (sin esperas) al momento del corte.
    minutos_efectivos: float
    # Tiempo de resolución comprometido por su acuerdo; `None` sin acuerdo.
    minutos_comprometidos: int | None


@dataclass(frozen=True)
class ResueltaMedida:
    minutos_resolucion: int | None
    minutos_comprometidos: int | None


@dataclass(frozen=True)
class ResumenPanel:
    mes: date
    activas: int
    sin_asignar: int
    en_seguimiento: int
    requieren_atencion: int
    resueltas_mes: int
    resueltas_mes_con_sla: int
    resueltas_mes_en_tiempo: int
    # Porcentaje de 0 a 100; `None` si ninguna resuelta del mes tiene acuerdo.
    cumplimiento_sla_mes: float | None


def requiere_atencion(solicitud: AbiertaMedida, umbral: float) -> bool:
    """Con acuerdo y con su tiempo efectivo en el umbral de riesgo o más allá."""
    return (
        solicitud.minutos_comprometidos is not None
        and solicitud.minutos_efectivos >= umbral * solicitud.minutos_comprometidos
    )


def resumir_panel(
    abiertas: Iterable[AbiertaMedida],
    resueltas_mes: Iterable[ResueltaMedida],
    mes: date,
    umbral: float,
) -> ResumenPanel:
    abiertas = list(abiertas)
    resueltas = list(resueltas_mes)
    seguimiento = [s for s in abiertas if s.estatus in ESTADOS_EN_SEGUIMIENTO]
    con_sla = [
        r
        for r in resueltas
        if r.minutos_comprometidos is not None and r.minutos_resolucion is not None
    ]
    en_tiempo = sum(1 for r in con_sla if r.minutos_resolucion <= r.minutos_comprometidos)
    return ResumenPanel(
        mes=mes,
        activas=len(abiertas),
        sin_asignar=sum(1 for s in abiertas if s.estatus in ESTADOS_SIN_ASIGNAR),
        en_seguimiento=len(seguimiento),
        requieren_atencion=sum(1 for s in seguimiento if requiere_atencion(s, umbral)),
        resueltas_mes=len(resueltas),
        resueltas_mes_con_sla=len(con_sla),
        resueltas_mes_en_tiempo=en_tiempo,
        cumplimiento_sla_mes=round(100 * en_tiempo / len(con_sla), 1) if con_sla else None,
    )
