# Informe de cobertura de pruebas

- **Fecha:** 2026-11-28
- **Commit medido:** `5d2dbbd` (rama `feature/S5-23-cobertura-en-ci`, sobre `main` en `7b139e9`)
- **Umbral de la CI:** 80 % en backend y frontend. Si la cobertura baja de ese valor, el job falla.
- **Historia:** Kanban S5-01 «Ampliar la cobertura de pruebas al 80 %» (tarjeta S5-23).

## Resumen

| Proyecto | Pruebas | Sentencias | Ramas | Funciones | Líneas |
| -------- | ------: | ---------: | ----: | --------: | -----: |
| Backend (`app/`) | 938 | **97,2 %** | — | — | — |
| Frontend (`src/`) | 216 | **89,7 %** | **82,0 %** | **88,4 %** | **90,5 %** |

En el backend, `pytest-cov` mide sentencias. No se activó la cobertura de ramas.

## Backend por capa

| Capa | Sentencias | Cobertura |
| ---- | ---------: | --------: |
| `api/routers` | 461 | 94,1 % |
| `api/dependencies.py`, `api/usuarios.py` | 87 | 83,9 % |
| `services` | 1 359 | 98,0 % |
| `domain` | 281 | 98,9 % |
| `repositories` | 516 | 97,3 % |
| `models` | 575 | 99,7 % |
| `schemas` | 334 | 99,4 % |
| `core` | 277 | 97,1 % |
| `integrations` | 230 | 98,7 % |
| `seeds` (sin `__main__.py`) | 134 | 85,1 % |
| Resto (`main.py`, `db`, `templates`) | 73 | 100 % |
| **Total** | **4 327** | **97,2 %** |

## Frontend por capa

| Capa | Sentencias | Ramas | Funciones |
| ---- | ---------: | ----: | --------: |
| `src/api` | 97,7 % | 89,4 % | 98,6 % |
| `src/features` | 88,2 % | 81,4 % | 86,9 % |
| `src/shared` | 85,4 % | 80,6 % | 85,7 % |
| `src/routes` | 91,3 % | 66,7 % | 87,5 % |

Quedan fuera de la medición los archivos de prueba, `src/test/**`, `src/api/openapi.ts` (generado) y `src/main.tsx`.

## Módulos por debajo del 70 % (sentencias)

| Módulo | Cobertura | Observación |
| ------ | --------: | ----------- |
| `backend/app/models/audit.py` | 0 % | Reexporta `app.models.auditoria` por compatibilidad y ya nadie lo importa. Es candidato a borrarse en un issue aparte. |
| `frontend/src/features/dashboard/dashboard-page.tsx` | 0 % | Página de inicio enlazada desde `App.tsx`. No tiene pruebas. |
| `frontend/src/features/auth/api.ts` | 66,7 % | Una de las llamadas de sesión (`login`, `logout`, `getCurrentUser`) no tiene prueba directa. |
| `frontend/src/features/users/users-page.tsx` | 66,7 % | Hay flujos de la página sin probar. Las líneas exactas salen en `pnpm run test:coverage`. |

## Cómo reproducirlo

Backend (requiere PostgreSQL 16 con la base `sigpi_test` y las variables del job `backend` de `.github/workflows/ci.yml`):

```bash
cd backend
pip install -r requirements.txt -r requirements-dev.txt
alembic upgrade head
SIGPI_REQUIRE_DB=1 pytest -q -rs --cov=app --cov-report=term --cov-report=xml
```

Frontend (Node 22, como en la CI):

```bash
cd frontend
pnpm install --frozen-lockfile
pnpm run test:coverage
```

La configuración está en `backend/pyproject.toml` (`[tool.coverage.*]`, `fail_under = 80`) y en `frontend/vite.config.ts` (`test.coverage.thresholds`).
