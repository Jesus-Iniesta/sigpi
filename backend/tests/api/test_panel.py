"""Pruebas del resumen del panel de inicio del personal.

Usan el router, el servicio y el repositorio reales contra SQLite en memoria; el
usuario en sesión se reemplaza con `dependency_overrides`.
"""

import asyncio
import uuid
from datetime import UTC, date, datetime, timedelta
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import StaticPool

import app.models  # noqa: F401  (registra todas las tablas en Base.metadata)
from app.api.dependencies import get_current_user
from app.core.permissions import RoleName
from app.db.base import Base
from app.db.session import get_session
from app.domain.panel import AbiertaMedida, ResueltaMedida, resumir_panel
from app.main import app as fastapi_app
from app.models.enums import Priority, RequestChannel, RequestStatus, UserType
from app.models.identity import User
from app.models.request import Request, RequestAssignment, RequestLog
from app.models.sla import ServiceLevelAgreement, ServiceLevelVersion


def _en_sesion(role: str, user_id: uuid.UUID | None = None) -> SimpleNamespace:
    return SimpleNamespace(
        id=user_id or uuid.uuid4(),
        is_active=True,
        roles=[SimpleNamespace(role=SimpleNamespace(name=role))],
    )


def test_resumir_panel_cuenta_por_grupo_y_cumplimiento():
    abiertas = [
        AbiertaMedida("registered", 10, 240),
        AbiertaMedida("pending_review", 500, 240),  # en riesgo, pero aún sin asignar
        AbiertaMedida("in_progress", 200, 240),  # 200 ≥ 0.8 × 240: requiere atención
        AbiertaMedida("waiting", 100, 240),
        AbiertaMedida("escalated", 9999, None),  # sin acuerdo: no cuenta
    ]
    resueltas = [ResueltaMedida(100, 240), ResueltaMedida(500, 480), ResueltaMedida(600, 480)]
    resueltas.append(ResueltaMedida(50, None))

    r = resumir_panel(abiertas, resueltas, date(2026, 11, 1), 0.8)

    assert (r.activas, r.sin_asignar, r.en_seguimiento, r.requieren_atencion) == (5, 2, 3, 1)
    assert (r.resueltas_mes, r.resueltas_mes_con_sla, r.resueltas_mes_en_tiempo) == (4, 3, 1)
    assert r.cumplimiento_sla_mes == 33.3


def test_resumir_panel_sin_resueltas_con_acuerdo_no_inventa_porcentaje():
    r = resumir_panel([], [ResueltaMedida(50, None)], date(2026, 11, 1), 0.8)

    assert r.activas == 0 and r.resueltas_mes == 1
    assert r.cumplimiento_sla_mes is None


@pytest.fixture
def client():
    engine = create_async_engine(
        "sqlite+aiosqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False}
    )
    maker = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    ahora = datetime.now(UTC)
    inicio_mes = ahora.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    def solicitud(folio: str, **campos) -> Request:
        base = {
            "folio": folio,
            "title": f"Solicitud {folio}",
            "description": "Descripción",
            "physical_location": "Edificio A",
            "channel": RequestChannel.PORTAL,
            "status": RequestStatus.REGISTERED,
            "created_at": ahora - timedelta(minutes=5),
        }
        base.update(campos)
        return Request(**base)

    async def prepare() -> None:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        sla_id, p2_id = uuid.uuid4(), uuid.uuid4()
        async with maker() as session:
            session.add(ServiceLevelAgreement(id=sla_id, name="General", is_default=True))
            await session.flush()
            session.add(
                ServiceLevelVersion(
                    id=p2_id,
                    agreement_id=sla_id,
                    version=1,
                    priority=Priority.P2,
                    first_response_minutes=30,
                    resolution_minutes=240,
                    valid_from=ahora - timedelta(days=400),
                )
            )
            await session.flush()
            session.add_all(
                [
                    solicitud("SIGPI-1"),
                    # En seguimiento y ya vencida: requiere atención.
                    solicitud(
                        "SIGPI-2",
                        status=RequestStatus.IN_PROGRESS,
                        priority=Priority.P2,
                        service_level_version_id=p2_id,
                        created_at=ahora - timedelta(days=2),
                    ),
                    # En seguimiento y con tiempo de sobra.
                    solicitud(
                        "SIGPI-3",
                        status=RequestStatus.ASSIGNED,
                        priority=Priority.P2,
                        service_level_version_id=p2_id,
                    ),
                    # Resuelta este mes, en tiempo.
                    solicitud(
                        "SIGPI-4",
                        status=RequestStatus.CLOSED,
                        service_level_version_id=p2_id,
                        resolved_at=inicio_mes + timedelta(seconds=1),
                        resolution_minutes=100,
                    ),
                    # Resuelta el mes pasado: no cuenta.
                    solicitud(
                        "SIGPI-5",
                        status=RequestStatus.CLOSED,
                        service_level_version_id=p2_id,
                        resolved_at=inicio_mes - timedelta(seconds=1),
                        resolution_minutes=100,
                    ),
                ]
            )
            await session.commit()

    asyncio.run(prepare())

    async def override_session():
        async with maker() as session:
            yield session

    fastapi_app.dependency_overrides[get_session] = override_session
    fastapi_app.dependency_overrides[get_current_user] = lambda: _en_sesion(
        RoleName.SUPPORT_AGENT.value
    )
    yield TestClient(fastapi_app)
    fastapi_app.dependency_overrides.clear()
    asyncio.run(engine.dispose())


def test_resumen_del_panel_con_datos_reales(client):
    response = client.get("/panel/resumen")

    assert response.status_code == 200
    body = response.json()
    assert body["activas"] == 3
    assert body["sin_asignar"] == 1
    assert body["en_seguimiento"] == 2
    assert body["requieren_atencion"] == 1
    assert body["resueltas_mes"] == 1
    assert body["resueltas_mes_con_sla"] == 1
    assert body["cumplimiento_sla_mes"] == 100.0
    assert date.fromisoformat(body["mes"]).day == 1


@pytest.mark.parametrize("rol", [RoleName.REQUESTER, RoleName.CLASSIFIER, RoleName.AUDITOR])
def test_resumen_del_panel_solo_para_el_personal_de_atencion(client, rol):
    fastapi_app.dependency_overrides[get_current_user] = lambda: _en_sesion(rol.value)

    assert client.get("/panel/resumen").status_code == 403


# --- Actividad reciente (bitácora de solicitudes) ---------------------------------

ACTOR = {"jefe": uuid.uuid4(), "tecnico": uuid.uuid4(), "otro": uuid.uuid4()}


@pytest.fixture
def actividad_client():
    """Cinco eventos, uno por solicitud, del más antiguo (A) al más reciente (E).

    A: asignada hoy al técnico. B: estuvo asignada al técnico y se reasignó.
    C: no es suya, pero él registró el evento. D y E: ajenas al técnico.
    """
    engine = create_async_engine(
        "sqlite+aiosqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False}
    )
    maker = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    ahora = datetime.now(UTC)

    async def prepare() -> None:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        async with maker() as session:
            for clave, uid in ACTOR.items():
                session.add(
                    User(
                        id=uid,
                        institutional_id=f"u-{clave}",
                        full_name=clave.capitalize(),
                        email=f"{clave}@example.test",
                        user_type=UserType.TECHNICAL,
                    )
                )
            await session.flush()
            solicitudes = {}
            for i, letra in enumerate("ABCDE"):
                solicitudes[letra] = Request(
                    id=uuid.uuid4(),
                    folio=f"SIGPI-{letra}",
                    title=f"Solicitud {letra}",
                    description="Descripción",
                    physical_location="Edificio A",
                    channel=RequestChannel.PORTAL,
                    status=RequestStatus.ASSIGNED,
                    created_at=ahora - timedelta(hours=1),
                )
                session.add(solicitudes[letra])
            await session.flush()
            asignaciones = [
                ("A", ACTOR["tecnico"], None),
                ("B", ACTOR["tecnico"], ahora - timedelta(minutes=40)),
                ("B", ACTOR["otro"], None),
                ("E", ACTOR["otro"], None),
            ]
            for letra, tecnico, fin in asignaciones:
                session.add(
                    RequestAssignment(
                        request_id=solicitudes[letra].id,
                        technician_id=tecnico,
                        assigned_at=ahora - timedelta(minutes=50),
                        unassigned_at=fin,
                    )
                )
            autores = {"C": ACTOR["tecnico"]}
            for i, letra in enumerate("ABCDE"):
                session.add(
                    RequestLog(
                        request_id=solicitudes[letra].id,
                        author_id=autores.get(letra, ACTOR["jefe"]),
                        previous_status=RequestStatus.CLASSIFIED,
                        new_status=RequestStatus.ASSIGNED,
                        action=f"Evento {letra}",
                        created_at=ahora - timedelta(minutes=30 - 5 * i),
                    )
                )
            await session.commit()

    asyncio.run(prepare())

    async def override_session():
        async with maker() as session:
            yield session

    fastapi_app.dependency_overrides[get_session] = override_session
    yield TestClient(fastapi_app)
    fastapi_app.dependency_overrides.clear()
    asyncio.run(engine.dispose())


def _como(rol: RoleName, actor: str = "jefe") -> None:
    fastapi_app.dependency_overrides[get_current_user] = lambda: _en_sesion(rol.value, ACTOR[actor])


@pytest.mark.parametrize("rol", [RoleName.SERVICE_MANAGER, RoleName.ADMINISTRATOR])
def test_supervision_ve_toda_la_actividad_del_mas_reciente_al_mas_antiguo(actividad_client, rol):
    _como(rol)

    response = actividad_client.get("/panel/actividad", params={"limite": 20})

    assert response.status_code == 200
    body = response.json()
    assert [e["folio"] for e in body] == ["SIGPI-E", "SIGPI-D", "SIGPI-C", "SIGPI-B", "SIGPI-A"]
    primero = body[0]
    assert primero["accion"] == "Evento E"
    assert primero["titulo"] == "Solicitud E"
    assert primero["estatus_nuevo"] == "assigned"
    assert primero["autor"] == "Jefe"
    assert datetime.fromisoformat(primero["fecha"]).tzinfo is not None


def test_actividad_respeta_el_limite(actividad_client):
    _como(RoleName.SERVICE_MANAGER)

    body = actividad_client.get("/panel/actividad", params={"limite": 2}).json()

    assert [e["folio"] for e in body] == ["SIGPI-E", "SIGPI-D"]


@pytest.mark.parametrize("limite", [0, 21])
def test_actividad_rechaza_limites_fuera_de_rango(actividad_client, limite):
    _como(RoleName.SERVICE_MANAGER)

    assert actividad_client.get("/panel/actividad", params={"limite": limite}).status_code == 422


def test_tecnico_solo_ve_la_actividad_de_lo_que_atiende_o_registro(actividad_client):
    _como(RoleName.SUPPORT_AGENT, "tecnico")

    body = actividad_client.get("/panel/actividad", params={"limite": 20}).json()

    assert [e["folio"] for e in body] == ["SIGPI-C", "SIGPI-B", "SIGPI-A"]


@pytest.mark.parametrize(
    "rol", [RoleName.REQUESTER, RoleName.CLASSIFIER, RoleName.AUDITOR, RoleName.KNOWLEDGE_MANAGER]
)
def test_actividad_solo_para_el_personal_de_atencion(actividad_client, rol):
    _como(rol)

    assert actividad_client.get("/panel/actividad").status_code == 403
