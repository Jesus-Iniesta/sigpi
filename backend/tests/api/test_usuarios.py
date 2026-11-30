"""Pruebas del alta de cuentas (S2-06, S5-27, HU-10.1).

Ejercitan el router, el servicio y el repositorio reales de usuarios contra una
base de datos SQLite en memoria. Desde S5-27 el alta no consulta el directorio
institucional: el administrador captura nombre, correo institucional y tipo, y la
cuenta institucional es opcional (se genera a partir del correo).
"""

import asyncio
import uuid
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
from app.main import app as fastapi_app
from app.models.identity import Role

VALID_PASSWORD = "ClaveSegura#2026"


ADMIN_ID = uuid.uuid4()


def _administrador() -> SimpleNamespace:
    """Usuario en sesión con rol de administrador (lo que consulta `require_permission`)."""
    return SimpleNamespace(
        id=ADMIN_ID,
        is_active=True,
        roles=[SimpleNamespace(role=SimpleNamespace(name="administrator"))],
    )


@pytest.fixture
def client():
    engine = create_async_engine(
        "sqlite+aiosqlite://",
        poolclass=StaticPool,
        connect_args={"check_same_thread": False},
    )
    maker = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async def prepare() -> None:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        async with maker() as session:
            session.add(Role(name=RoleName.REQUESTER.value, description="Solicitante"))
            await session.commit()

    asyncio.run(prepare())

    async def override_session():
        async with maker() as session:
            yield session

    fastapi_app.dependency_overrides[get_session] = override_session
    fastapi_app.dependency_overrides[get_current_user] = _administrador
    try:
        yield TestClient(fastapi_app)
    finally:
        fastapi_app.dependency_overrides.clear()
        asyncio.run(engine.dispose())


MENSAJE_CORREO = "El correo debe ser institucional (@uaemex.mx o @alumno.uaemex.mx)."


def _datos(**cambios) -> dict:
    datos = {
        "full_name": "Rosa Elena Vázquez Mora",
        "email": "rvazquez@uaemex.mx",
        "user_type": "academic",
        "password": VALID_PASSWORD,
        "role": "requester",
    }
    datos.update(cambios)
    return {clave: valor for clave, valor in datos.items() if valor is not None}


def _alta(client: TestClient, **cambios):
    return client.post("/usuarios", json=_datos(**cambios))


def test_alta_de_persona_fuera_del_directorio_sin_cuenta_institucional_responde_201(
    client,
) -> None:
    response = _alta(client)

    assert response.status_code == 201, response.text
    body = response.json()
    assert body["full_name"] == "Rosa Elena Vázquez Mora"
    assert body["email"] == "rvazquez@uaemex.mx"
    assert body["user_type"] == "academic"
    assert body["institutional_id"] == "rvazquez"
    assert body["is_active"] is True
    assert body["roles"] == ["requester"]
    assert "password" not in body
    assert "password_hash" not in body


def test_alta_valida_aparece_en_el_listado_de_cuentas_activas(client) -> None:
    _alta(client)

    listado = client.get("/usuarios").json()

    assert [u["institutional_id"] for u in listado] == ["rvazquez"]


def test_la_cuenta_institucional_indicada_se_respeta(client) -> None:
    response = _alta(client, institutional_id="  2026-0451  ")

    assert response.status_code == 201
    assert response.json()["institutional_id"] == "2026-0451"


def test_el_correo_y_el_nombre_se_normalizan(client) -> None:
    response = _alta(client, email="  RVazquez@UAEMEX.mx ", full_name="  Rosa   Elena  ")

    assert response.status_code == 201
    body = response.json()
    assert body["email"] == "rvazquez@uaemex.mx"
    assert body["full_name"] == "Rosa Elena"


def test_correos_con_la_misma_parte_local_reciben_cuentas_distintas(client) -> None:
    primero = _alta(client, email="amartinez@uaemex.mx")
    segundo = _alta(client, email="amartinez@alumno.uaemex.mx", user_type="student")
    tercero = _alta(client, email="a.martinez@uaemex.mx")

    assert primero.json()["institutional_id"] == "amartinez"
    assert segundo.json()["institutional_id"] == "amartinez-2"
    assert tercero.json()["institutional_id"] == "a.martinez"


def test_correo_ya_registrado_responde_409_aunque_cambien_las_mayusculas(client) -> None:
    _alta(client)

    response = _alta(client, email="RVAZQUEZ@uaemex.mx", institutional_id="otra-cuenta")

    assert response.status_code == 409
    assert "rvazquez@uaemex.mx" in response.json()["detail"]
    assert len(client.get("/usuarios").json()) == 1


def test_cuenta_institucional_ya_registrada_responde_409(client) -> None:
    _alta(client, institutional_id="2026-0451")

    response = _alta(client, email="otra@uaemex.mx", institutional_id="2026-0451")

    assert response.status_code == 409
    assert "2026-0451" in response.json()["detail"]


def test_rol_no_configurado_responde_422(client) -> None:
    response = _alta(client, role=RoleName.AUDITOR.value)

    assert response.status_code == 422
    assert client.get("/usuarios").json() == []


@pytest.mark.parametrize(
    "cambios",
    [
        {"role": "rol-que-no-existe"},
        {"institutional_id": ""},
        {"institutional_id": "   "},
        {"max_load": -1},
        {"campo_extra": "x"},
        {"full_name": None},
        {"full_name": "   "},
        {"email": None},
        {"user_type": None},
        {"user_type": "visitante"},
        {"password": None},
        {"password": "corta"},
    ],
    ids=[
        "rol_invalido",
        "id_vacio",
        "id_en_blanco",
        "carga_negativa",
        "campo_extra",
        "sin_nombre",
        "nombre_en_blanco",
        "sin_correo",
        "sin_tipo",
        "tipo_invalido",
        "sin_contrasena",
        "contrasena_corta",
    ],
)
def test_datos_de_alta_invalidos_responden_422(client, cambios) -> None:
    response = _alta(client, **cambios)

    assert response.status_code == 422
    assert client.get("/usuarios").json() == []


def test_cuenta_creada_puede_iniciar_sesion_con_su_correo(client) -> None:
    _alta(client)

    response = client.post(
        "/auth/login", json={"email": "rvazquez@uaemex.mx", "password": VALID_PASSWORD}
    )

    assert response.status_code == 200
    assert response.json()["user"]["institutional_id"] == "rvazquez"


def test_alta_de_alumno_con_dominio_alumno_responde_201(client) -> None:
    response = _alta(client, email="ldiazm@alumno.uaemex.mx", user_type="student")

    assert response.status_code == 201
    body = response.json()
    assert body["email"] == "ldiazm@alumno.uaemex.mx"
    assert body["user_type"] == "student"
    assert body["institutional_id"] == "ldiazm"


def test_alumno_creado_puede_iniciar_sesion_con_su_correo(client) -> None:
    _alta(client, email="ldiazm@alumno.uaemex.mx", user_type="student")

    response = client.post(
        "/auth/login", json={"email": "ldiazm@alumno.uaemex.mx", "password": VALID_PASSWORD}
    )

    assert response.status_code == 200
    assert response.json()["user"]["institutional_id"] == "ldiazm"


@pytest.mark.parametrize(
    "email", ["pexterno@gmail.com", "alguien@uaemex.mx.evil.com", "alguien@otro.uaemex.mx"]
)
def test_alta_con_correo_externo_responde_422_y_no_crea_el_usuario(client, email: str) -> None:
    response = _alta(client, email=email)

    assert response.status_code == 422
    body = response.json()
    assert body["code"] == "non_institutional_email"
    assert email in body["detail"]
    assert client.get("/usuarios").json() == []


@pytest.mark.parametrize(
    "email", ["alguien@gmail.com", "alguien@uaemex.mx.evil.com", "alguien@otro.uaemex.mx"]
)
def test_login_con_correo_no_institucional_responde_422_con_el_mensaje_nuevo(
    client, email: str
) -> None:
    response = client.post("/auth/login", json={"email": email, "password": VALID_PASSWORD})

    assert response.status_code == 422
    assert MENSAJE_CORREO in str(response.json()["detail"])
