---
title: "Manual técnico"
subtitle: "Requerimientos implementados por sprint, arquitectura, diagramas, riesgos y tablero Kanban · Entrega final"
ver: "Versión 1.0 · Datos de la rama main en dbb1c1a · FastAPI en capas · React + TypeScript · PostgreSQL 16"
date: "30 de noviembre de 2026"
toc: "2"
---

# 1. Propósito y alcance

Este manual describe **qué se construyó en SIGPI y cómo**, para quien tenga que mantenerlo,
desplegarlo o continuarlo en las entregas 2 y 3. Reúne en un solo documento:

- los requerimientos (historias de usuario) que se implementaron en **cada sprint**, con su
  evidencia en el repositorio (capítulos 3 y 4);
- la arquitectura y los **diagramas** del sistema: capas, despliegue, modelo de datos, ciclo
  de vida de la solicitud, secuencia del alta y casos de uso (capítulo 5);
- el despliegue, las pruebas y la calidad (capítulos 6 y 7);
- la **gestión de riesgos** a lo largo del proyecto (capítulo 8);
- el **tablero Kanban** de los cinco sprints en su estado final (capítulo 9);
- la deuda y el trabajo pendiente (capítulo 10).

**Fuentes.** Historias de usuario v3, Tablero Kanban v2 y v3, Sprint Backlogs 2 a 5,
Registro de velocidad del Sprint 2, RiskLogs v2 y v3, Matriz de trazabilidad del Sprint 4,
Registro de aceptación, Retrospectiva del proyecto, Product Backlog v5 y el código de la
rama `main`. Todas las referencias `#nn` son pull requests del repositorio
`jesus-iniesta/sigpi`.

<div class="kpis">
<div class="kpi"><div class="v">5</div><div class="k">sprints, uno por fase de RUP</div></div>
<div class="kpi"><div class="v">103</div><div class="k">tarjetas · 541 h comprometidas</div></div>
<div class="kpi"><div class="v">18 / 18</div><div class="k">historias «Debe» de la primera entrega</div></div>
<div class="kpi"><div class="v">97.2 %</div><div class="k">de las horas entregadas (526 de 541)</div></div>
<div class="kpi"><div class="v">983</div><div class="k">pruebas del servidor · 97.7 % de cobertura</div></div>
<div class="kpi"><div class="v">364</div><div class="k">pruebas de la interfaz · 90.9 % de cobertura</div></div>
<div class="kpi"><div class="v">56</div><div class="k">endpoints REST en 14 routers</div></div>
<div class="kpi"><div class="v">33</div><div class="k">tablas · 14 migraciones Alembic</div></div>
</div>

# 2. Metodología: RUP con seguimiento Scrum

El equipo usó el **Proceso Unificado (RUP)** como modelo de proceso y **Scrum** para el
seguimiento. Cada sprint de dos semanas corresponde a una fase de RUP; RUP define qué
artefactos se entregan (visión, historias, arquitectura, matriz de trazabilidad, RiskLog) y
Scrum la cadencia (planeación, tablero, demostración y retrospectiva).

| Sprint | Fase RUP | Objetivo | Tarjetas | Horas | Hito verificable |
|:-:|---|---|:-:|:-:|---|
| 1 | Inicio | Visión, backlog, arquitectura y diseño del dominio | 14 | 83 | Minuta de validación S1-13 (7 de septiembre) |
| 2 | Elaboración | Base ejecutable e historias cimiento | 21 | 154 | Registro de velocidad (corte al 4 de octubre) |
| 3 | Construcción I | Alta, registro asistido, prioridad, bitácora y reloj del SLA | 22 | 97 | Commits del 14 al 20 de octubre |
| 4 | Construcción II | Consulta y confirmación, avisos y clasificación con revisión | 22 | 100 | Último PR del sprint el 9 de noviembre (#77) |
| 5 | Transición | Bandeja, asignación, entrenamiento, aceptación y cierre | 24 | 107 | PR #78 al #121, del 16 al 29 de noviembre |

**Adaptación escolar (Tablero Kanban v3).** Al terminar el Sprint 2 el plan de los sprints 3
a 5 se redujo de 508 h a 304 h y se sustituyeron las dependencias externas: el inicio de
sesión con Microsoft 365 por autenticación local con JWT, el directorio institucional por
una tabla local con datos de prueba y el correo por avisos dentro de la aplicación. Todas
quedaron detrás de la capa `integrations/`, como prevé la mitigación del riesgo RG-03.

**Roles Scrum.** Product Owner: Haide Sánchez. Scrum Master: Emmanuel Bernal. Developers:
los cuatro integrantes.

# 3. Requerimientos del sistema

## 3.1 Requerimientos funcionales: historias de usuario

El Product Backlog tiene **41 historias** con prioridad MoSCoW. Las **18 «Debe»** forman la
primera entrega y se implementaron en los sprints 1 a 5; las 23 «Debería» y «Podría» pasan a
las entregas 2 y 3 (capítulo 10). La figura agrupa las 18 historias por actor.

<div class="actores">
<div class="col sol"><h4>ACT-01 · Solicitante</h4>
<div class="hu"><b>HU-01.1</b> Registrar una solicitud desde el portal</div>
<div class="hu"><b>HU-04.3</b> Consultar el estatus y confirmar la solución</div>
<div class="hu"><b>HU-07.1</b> Recibir avisos del ciclo de vida</div></div>
<div class="col tec"><h4>ACT-02 · ACT-03 · Técnico</h4>
<div class="hu"><b>HU-01.3</b> Registrar por teléfono o en persona</div>
<div class="hu"><b>HU-02.1</b> Proponer categoría, urgencia e impacto</div>
<div class="hu"><b>HU-02.2</b> Revisar clasificaciones de baja confianza</div>
<div class="hu"><b>HU-02.5</b> Consultar la cola de revisión</div>
<div class="hu"><b>HU-04.1</b> Registrar el avance en una bitácora única</div>
<div class="hu"><b>HU-04.2</b> Suspender el reloj del SLA</div>
<div class="hu"><b>HU-04.6</b> Consultar la bandeja de asignadas</div>
<div class="hu"><b>HU-07.2</b> Alertar el riesgo de incumplimiento</div></div>
<div class="col jef"><h4>ACT-04 · Jefe del Departamento</h4>
<div class="hu"><b>HU-02.3</b> Calcular la prioridad con la matriz</div>
<div class="hu"><b>HU-03.1</b> Proponer al técnico idóneo</div>
<div class="hu"><b>HU-03.3</b> Garantizar la asignación de críticas</div>
<div class="hu"><b>HU-08.1</b> Definir y versionar los SLA</div></div>
<div class="col adm"><h4>ACT-09 · Administrador</h4>
<div class="hu"><b>HU-10.1</b> Administrar cuentas y roles</div>
<div class="hu"><b>HU-10.3</b> Auditar las acciones de administración</div>
<div class="hu"><b>HU-11.1</b> Mantener el catálogo de técnicos y áreas</div></div>
</div>

<p class="leyenda">Historias «Debe» de la primera entrega agrupadas por actor. Fuente: Historias de usuario v3 y Tablero Kanban v3 (tabla 11).</p>

## 3.2 Requerimientos no funcionales implementados

| Atributo | Requerimiento | Cómo se cumple | Evidencia |
|---|---|---|---|
| Seguridad | Autenticación y control de acceso por rol | Contraseñas con Argon2, token JWT con vencimiento, 7 roles y permisos por módulo verificados en cada endpoint | `core/security.py`, `core/permissions.py`, #10, #80 |
| Seguridad | Mensaje genérico ante credenciales inválidas | El inicio de sesión no indica qué dato falló | S3-03, RiskLog v3 (RT-03) |
| Trazabilidad | Auditoría inalterable de la administración | Tabla `audit_logs` con autor, IP, valores anteriores y nuevos; disparador contra `UPDATE`, `DELETE` y `TRUNCATE` | S2-07 a S2-09, #35, #108 |
| Desempeño | Clasificación en menos de 5 s | 50 predicciones en menos de 5 s en la prueba de desempeño | `test_clasificacion.py`, #61 |
| Disponibilidad | El alta nunca falla por el clasificador | Si el modelo falla se usan reglas; si todo falla, la solicitud queda «Registrada» | `solicitud_service.py`, #69 |
| Calidad | Cobertura mínima de pruebas | La CI exige 80 % en servidor e interfaz y falla por debajo | #109, #112 |
| Portabilidad | Despliegue reproducible | Docker Compose con PostgreSQL 16, servidor y SPA | `docker-compose.yml`, `DEPLOY.md` (#92) |
| Usabilidad | Interfaz en español con mensajes claros | Errores del servidor con código y mensaje en español | #38 |
| Mantenibilidad | Reglas de negocio aisladas | Capa `domain/` pura, sin base de datos ni framework | Capítulo 5 |

## 3.3 Reglas de negocio principales

| Regla | Descripción | Implementación |
|---|---|---|
| Matriz urgencia-impacto | La prioridad P1 a P4 se calcula con urgencia e impacto y no se edita a mano | `domain/priority.py` |
| Umbral de confianza | Con confianza menor al umbral (0.75 por omisión, configurable de 0.50 a 0.95) la solicitud va a revisión humana | `revision_service.py`, `app_settings` |
| Puntaje de idoneidad | Especialidad +100, turno vigente +20, carga 10 − solicitudes activas | `domain/asignacion.py` |
| Solicitudes críticas | Una P1 se asigna sola al registrarse, aun con el técnico en su carga máxima; sin candidatos se avisa a los jefes | `asignacion_service.py` |
| Reloj del SLA | Se suspende en «En espera» y se detiene al resolver; el tiempo efectivo descuenta las esperas | `sla_clock_service.py`, `domain/estados.py` |
| Alerta al 80 % | Un monitor en segundo plano avisa al técnico y a los jefes al consumir el 80 % del tiempo | `sla_monitor_service.py` |
| SLA versionado | Cada cambio de tiempos crea una versión; la solicitud conserva la vigente al clasificarse | `sla_service.py` |

# 4. Requerimientos implementados por sprint

Cada sección lista las historias trabajadas, lo que quedó funcionando y su evidencia. El
tablero de cada sprint está en el capítulo 9.

## 4.1 Sprint 1 · Inicio

**Objetivo.** Entender el problema, ordenar el backlog y fijar la arquitectura antes de
programar.

| Historia o artefacto | Qué se entregó | Evidencia |
|---|---|---|
| Visión y contexto | Visión del producto y diagrama de contexto con los actores ACT-01 a ACT-10 | S1-01, S1-02 |
| Arquitectura | Decisión de capas para el servidor y el frontend, con reglas de dependencia | `architecture-layers.md` |
| Esqueletos | Proyecto FastAPI en capas y proyecto React + TypeScript por features | Primer commit, 20 de septiembre |
| HU-10.1 (diseño) | Roles y permisos por módulo | `matriz_permisos.md`, `core/permissions.py` |
| HU-08.1 (diseño) | Acuerdos de servicio versionados por categoría y prioridad | `models/sla.py` |
| HU-11.1 (diseño) | Áreas, especialidades, turnos y cargas máximas | `models/catalog.py` |
| HU-01.1 (diseño) | Entidad Solicitud con folio, estatus y ubicación; contrato del alta | `models/request.py`, `schemas/` |
| HU-02.3 (diseño) | Matriz urgencia-impacto como tabla de datos | `domain/priority.py` |
| Gestión | Acta de arranque, Product Backlog v1 con 41 historias, minuta de validación y plan de riesgos | `Sprint_1/` |

## 4.2 Sprint 2 · Elaboración

**Objetivo.** Construir la base ejecutable y las historias cimiento en todas sus capas.
Se entregaron las 17 tarjetas de desarrollo (144 h).

| Historia | Qué quedó funcionando | Evidencia |
|---|---|---|
| Base ejecutable | Modelo relacional y migraciones Alembic, pipeline CI (ruff, pytest, ESLint, Vitest), Docker Compose y cliente API tipado | S2-01 a S2-03, #2 |
| HU-10.1 Cuentas y roles | Alta, edición y baja de cuentas con su rol; pantalla **Usuarios** | #4, #5, `abdcec3` |
| HU-10.3 Auditoría | Registro inalterable de autor, fecha y valores anteriores y nuevos | `8312379`, `05486b1` |
| HU-11.1 Catálogo | Áreas, categorías, especialidades, turnos y técnicos con vigencia inmediata; pantalla **Catálogo** | #3, `dce046a`, `0ec0d8a` |
| HU-08.1 Acuerdos de servicio | Versiones, histórico y acuerdo predeterminado; pantalla **Tickets** | #6, #7, #8 |
| HU-01.1 Alta (servidor) | Alta con folio consecutivo y validaciones RN-02 y RN-03 | `4fbf283` |
| HU-04.1 Bitácora (diseño) | Modelo de la bitácora: marca de tiempo, autor, estatus anterior y nuevo | `d2a8522` |

## 4.3 Sprint 3 · Construcción I

**Objetivo.** Primer incremento de punta a punta: entrar, registrar y dar seguimiento.
Las 17 tarjetas de desarrollo (91 h) las ejecutó la persona asignada.

| Historia | Qué quedó funcionando | Evidencia |
|---|---|---|
| HU-01.1 Registrar desde el portal | Inicio de sesión con JWT y roles, pantalla de acceso con rutas protegidas, formulario de alta con acuse de folio | #10, #14, `3f6134f`, `bb87149` |
| HU-01.3 Registro asistido | Alta por teléfono o en persona con búsqueda del solicitante; si no se localiza, «Por verificar» | #11, #15, #18, #22, #24 |
| HU-02.3 Prioridad | Servicio central de prioridad; la prioridad no se edita a mano; pruebas de las nueve combinaciones | #12, `44f3c2b` |
| HU-04.1 Bitácora única | Diagnóstico, solución y cambios de estatus en la bitácora; detalle de la solicitud | #16, #21, `053459e` |
| HU-04.2 Reloj del SLA | Estado «En espera» con motivo, suspensión y reanudación del reloj | #13, `17d3de4`, `b8c6f99` |
| Transversal | Manejo uniforme de errores y registro estructurado de eventos; guía de contribución | #17, #19 |

## 4.4 Sprint 4 · Construcción II

**Objetivo.** Avisos, consulta del solicitante y clasificación automática con revisión
humana. Se entregaron las 17 tarjetas de desarrollo (93 h) y se adelantó trabajo del
Sprint 5 (cola de revisión y prueba de desempeño).

| Historia | Qué quedó funcionando | Evidencia |
|---|---|---|
| HU-04.3 Consultar y confirmar | El solicitante consulta por folio, ve la línea de tiempo y confirma la solución; la solicitud se cierra | #60, #65, #66, #70 |
| HU-07.1 Avisos del ciclo de vida | Catálogo de eventos y destinatarios, servicio de avisos y campana con contador | #42, #45, #58, #74 |
| HU-07.2 Riesgo de incumplimiento | Monitor que detecta el 80 % del tiempo y avisa al técnico y a los jefes como aviso importante | #62, #67, #72 |
| HU-02.1 Clasificación automática | Conjunto de datos etiquetado (120 ejemplos), clasificador Naive Bayes con caída a reglas, clasificación al dar de alta | #44, #61, #64, #69, #71 |
| HU-02.2 Revisión de clasificaciones | Umbral configurable, pantalla de revisión con justificación obligatoria, correcciones guardadas para reentrenar | #43, #59, #68, #73, #76 |

## 4.5 Sprint 5 · Transición

**Objetivo.** Cerrar la primera entrega y dejar el sistema listo para operar. Se entregaron
23 de 24 tarjetas; la tarjeta S5-15 (temporizador de P1) pasó a deuda. El detalle está en
la Documentación general del Sprint 5.

| Historia | Qué quedó funcionando | Evidencia |
|---|---|---|
| HU-04.6 Bandeja del técnico | **Mi bandeja** ordenada por prioridad y compromiso, filtros y vista de todo el equipo (sin paginación) | #79, #87 |
| HU-02.5 Cola de revisión | Cola ordenada por antigüedad y estado vacío (adelantada en el Sprint 4) | #43, #59 |
| HU-02.1 Entrenamiento | Dataset v2 de 260 ejemplos; exactitud de categoría de 51.7 % a 67.7 %; reentrenamiento desde la interfaz | #81, #84, #86 |
| HU-03.1 Técnico idóneo | Puntaje de idoneidad, propuesta de candidatos, asignación con aviso y desglose visible | #82, #85, #90, #91 |
| HU-03.3 Solicitudes críticas | Carga máxima por técnico; P1 se asigna aunque todos estén al tope (sin el temporizador de 5 min) | #94 |
| Fuera del tablero | Indicadores con CSV, administración del clasificador, botones de atención, pantalla de auditoría, correcciones de seguridad | #80, #83, #88, #107, #108, #113 a #117 |
| Cierre | Cobertura en la CI, guía de despliegue, manual de usuario, pruebas de aceptación y documentos de cierre | #92, #93, #109, #111, #112, #118 a #121 |

## 4.6 Historias por sprint

| Historia | S1 | S2 | S3 | S4 | S5 | Estado final |
|---|:-:|:-:|:-:|:-:|:-:|---|
| HU-01.1 Registrar desde el portal | D | ● | ● | | ● | Entregada |
| HU-01.3 Registro asistido | | | ● | | | Entregada |
| HU-02.1 Clasificación automática | | | | ● | ● | Entregada |
| HU-02.2 Revisión de clasificaciones | | | | ● | | Entregada |
| HU-02.3 Prioridad | D | | ● | | | Entregada |
| HU-02.5 Cola de revisión | | | | ● | | Entregada |
| HU-03.1 Técnico idóneo | | | | | ● | Entregada |
| HU-03.3 Solicitudes críticas | | | | | ● | Con deuda D-01, D-02 |
| HU-04.1 Bitácora única | | D | ● | | ● | Entregada |
| HU-04.2 Reloj del SLA | | | ● | | ● | Entregada |
| HU-04.3 Consultar y confirmar | | | | ● | | Entregada |
| HU-04.6 Bandeja | | | | | ● | Con deuda D-03 |
| HU-07.1 Avisos | | | | ● | ● | Entregada (en la aplicación) |
| HU-07.2 Riesgo de SLA | | | | ● | | Entregada (en la aplicación) |
| HU-08.1 Acuerdos de servicio | D | ● | | | | Entregada |
| HU-10.1 Cuentas y roles | D | ● | | | | Entregada |
| HU-10.3 Auditoría | | ● | | | ● | Entregada |
| HU-11.1 Catálogo | D | ● | | | | Entregada |

<p class="leyenda">D: diseño en el Sprint 1. ●: implementación o ajuste en el sprint.</p>

# 5. Arquitectura y diseño

## 5.1 Arquitectura en capas

El servidor sigue una regla de dependencia única: cada capa conoce solo a la inferior y el
dominio no depende de ninguna. La interfaz se organiza por features y consume la API con un
cliente tipado.

![Arquitectura lógica de SIGPI: interfaz React y servidor FastAPI en capas.](img/diag-arquitectura.png){.alto}

| Capa | Paquete | Responsabilidad |
|---|---|---|
| Presentación | `api/routers`, `schemas` | Recibe la petición, valida con Pydantic, verifica el permiso y llama a un servicio |
| Aplicación | `services/` | Casos de uso: registrar, clasificar, asignar, atender, avisar; coordina transacciones |
| Dominio | `domain/` | Reglas puras: prioridad, puntaje, estados, SLA, eventos, indicadores |
| Acceso a datos | `repositories/`, `models/`, `alembic/` | Modelos SQLAlchemy asíncronos, consultas y migraciones |
| Integración | `integrations/` | Clasificador (reglas y Naive Bayes) y directorio simulado |
| Transversal | `core/` | Configuración por entorno, seguridad, permisos, errores y logging |

**Interfaz (`frontend/src`).** `routes/` (rutas y menú por rol), `features/` (auditoria,
auth, bandeja, catalog, clasificacion, clasificador, dashboard, indicadores,
notificaciones, requests, sla, solicitudes, users), `api/` (cliente tipado) y `shared/ui`
(componentes reutilizables). El estado del servidor se maneja con TanStack Query.

## 5.2 Despliegue

![Diagrama de despliegue con Docker Compose.](img/diag-despliegue.png)

| Servicio | Imagen | Puerto | Función |
|---|---|:-:|---|
| `db` | `postgres:16-alpine` | 5432 | Base de datos; volumen `sigpi_db_data` y `healthcheck` |
| `backend` | `backend/Dockerfile` (Python 3.14) | 8000 | API FastAPI y monitor del SLA en segundo plano; monta `./ml` en solo lectura |
| `frontend` | `frontend/Dockerfile` (Node 22) | 4173 | SPA compilada con Vite y servida con `serve` |

## 5.3 Modelo de datos

La base tiene 33 tablas. Las figuras muestran las que usa la primera entrega; las de
inventario, mantenimiento y conocimiento (`assets`, `maintenance_orders`,
`knowledge_articles`, etc.) ya existen para las entregas 2 y 3.

![Organización, identidad, catálogo y acuerdos de servicio.](img/diag-datos.png){.medio}

![La solicitud y sus tablas de seguimiento, clasificación y avisos.](img/diag-datos-solicitud.png){.medio}

| Tabla | Contenido |
|---|---|
| `service_requests` | Solicitud: folio, título, descripción, ubicación, canal, urgencia, impacto, prioridad, estatus, fechas y confianza de la clasificación |
| `request_logs` | Bitácora única: autor, acción, estatus anterior y nuevo, notas |
| `request_assignments` | Asignaciones con técnico, si fue automática y el desglose del puntaje |
| `request_sla_pauses` | Periodos «En espera» con motivo |
| `classification_results`, `classification_corrections` | Propuesta del modelo y correcciones humanas |
| `model_versions`, `classifier_models` | Versiones del modelo y parámetros entrenados |
| `service_level_agreements`, `service_level_versions` | Acuerdos de servicio y sus versiones con tiempos por prioridad |
| `notifications`, `notification_templates` | Avisos por destinatario y su plantilla |
| `audit_logs` | Auditoría inalterable |
| `users`, `roles`, `user_roles`, `user_specialties`, `shifts` | Cuentas, roles, especialidades y turnos |

## 5.4 Ciclo de vida de la solicitud

Las transiciones válidas están en `domain/estados.py` y se verifican en el servidor y en la
interfaz. Los estados «Escalada» y «Cerrada sin verificar» existen en el modelo, pero sus
flujos (HU-05.x y HU-04.5) son de la entrega 2.

![Diagrama de estados de la solicitud.](img/diag-estados.png){.alto}

## 5.5 Secuencia del alta de una solicitud

![Secuencia del alta: registro, clasificación, prioridad y asignación automática de P1.](img/diag-secuencia-alta.png)

## 5.6 Diagramas UML de casos de uso

Los diagramas UML del Sprint 3 relacionan los actores con las historias y los casos de uso
del primer incremento funcional.

![Actores e historias de usuario del Sprint 3.](img/uml-actores-historias-s3.png){.alto}

![Casos de uso del Sprint 3 con sus relaciones «include» y «use».](img/uml-casos-de-uso-s3.png){.alto}

## 5.7 API REST

La documentación interactiva está en `/docs` (Swagger) al levantar el servidor. Todas las
rutas, salvo el inicio de sesión, exigen token y permiso.

| Router | Rutas principales | Uso |
|---|---|---|
| `/auth` | `POST /login`, `POST /logout`, `GET /me` | Sesión |
| `/usuarios` | `GET`, `POST`, `PATCH /{id}`, `DELETE /{id}` | Cuentas y roles |
| `/catalog` | `GET/POST /areas`, `/categories`, `/specialties`, `/shifts`; `GET /technicians`, `PATCH` | Catálogo |
| `/solicitudes` | `POST`, `GET` (paginado), `POST /asistido`, `POST /{id}/espera`, `/reanudar`, `/iniciar`, `/diagnostico`, `/resolver`, `/confirmar`; `GET /{id}`, `/{id}/bitacora` | Alta, consulta y atención |
| `/mis-solicitudes` | `GET`, `GET /{folio}`, `POST /{folio}/confirmar` | Vista del solicitante |
| `/revision` | `GET /cola`, `POST /{id}/correccion` | Revisión de clasificaciones |
| `/asignaciones` | `GET /{id}`, `GET /{id}/propuesta`, `POST /{id}` | Propuesta y asignación |
| `/bandeja` | `GET` | Bandeja del técnico o del equipo |
| `/sla` | `GET /agreements`, `POST`, versiones, `GET /effective` | Acuerdos de servicio |
| `/notificaciones` | `GET`, `GET /contador`, `POST /{id}/leer`, `POST /leer-todas` | Avisos |
| `/indicadores` | `GET /resumen`, `GET /exportar.csv` | Indicadores |
| `/clasificador` | `GET /estado`, `PUT /umbral`, `POST /reentrenar` | Administración del modelo |
| `/auditoria` | `GET` | Consulta de la auditoría |

## 5.8 Clasificador

El clasificador está escrito en Python puro (`integrations/clasificador_client.py`) para
correr igual en Docker, en la CI y con Python 3.14.

| Componente | Descripción |
|---|---|
| `ClasificadorReglas` (`reglas-v1`) | Palabras clave por categoría y señales de urgencia e impacto; no necesita datos |
| `ClasificadorBayes` (`nb-v1`) | Naive Bayes multinomial entrenado con `ml/data/dataset_v*.csv` |
| `ClasificadorCompuesto` | Usa el modelo y, si falla o no hay datos, cae a reglas |
| Reentrenamiento | Une el dataset y las correcciones; la versión nueva solo se activa si no empeora la exactitud |

| Etiqueta | Dataset v1 (120 ejemplos) | Dataset v2 (260 ejemplos) |
|---|:-:|:-:|
| Categoría | 51.7 % | 67.7 % |
| Urgencia | 64.2 % | 68.1 % |
| Impacto | 66.7 % | 71.2 % |

<p class="leyenda">Exactitud con validación cruzada estratificada de 5 partes (#81). La revisión humana con umbral de 0.75 contiene el error restante.</p>

# 6. Despliegue y operación

La guía completa está en `DEPLOY.md`. Resumen:

1. Copiar `backend/.env.example` a `backend/.env` y definir al menos `JWT_SECRET_KEY`,
   `DATABASE_PASSWORD`, `CORS_ORIGINS` y, si hay proxy, `TRUSTED_PROXIES`.
2. Levantar los servicios: `docker compose up -d --build`.
3. Aplicar migraciones: `docker compose exec backend alembic upgrade head`.
4. Cargar el catálogo y las prioridades: `python -m app.seeds all` y `priorities` dentro
   del contenedor del servidor. `users` crea cuentas de prueba con una contraseña conocida:
   úsalo solo para demostraciones.
5. Poner un proxy inverso con HTTPS delante de los puertos 4173 y 8000.
6. Respaldar con `pg_dump` el volumen de PostgreSQL; los modelos reentrenados viven en la
   tabla `classifier_models`, así que entran en el respaldo.

| Variable | Uso |
|---|---|
| `DATABASE_*` | Conexión a PostgreSQL |
| `JWT_SECRET_KEY` | Firma de los tokens; obligatoria y larga |
| `CORS_ORIGINS` | Orígenes permitidos de la interfaz |
| `TRUSTED_PROXIES` | Proxies de confianza para tomar la IP de `X-Forwarded-For` en la auditoría |
| `SLA_MONITOR_ENABLED` | Activa el monitor del 80 % en segundo plano; está desactivado por omisión y debe ponerse en `true` en producción |

# 7. Pruebas y calidad

## 7.1 Integración continua

Cada pull request ejecuta en GitHub Actions dos trabajos que deben pasar para fusionar:

| Trabajo | Pasos |
|---|---|
| Backend | PostgreSQL 16 como servicio, `ruff check`, `alembic upgrade head`, `pytest` con cobertura mínima de 80 % |
| Frontend | `pnpm install`, ESLint, Prettier, Vitest con cobertura mínima de 80 %, `tsc` y `vite build` |

## 7.2 Resultados finales

| Proyecto | Pruebas | Sentencias | Ramas | Funciones | Líneas |
|---|:-:|:-:|:-:|:-:|:-:|
| Servidor (`backend/app`) | 983 | 97.7 % | — | — | — |
| Interfaz (`frontend/src`) | 364 en 39 archivos | 90.9 % | 83.6 % | 89.8 % | 91.6 % |

<p class="leyenda">Ejecución 258 de la CI sobre el commit 8f75944 (29 de noviembre de 2026). La meta del Kanban v3 era 60 %.</p>

## 7.3 Pruebas de aceptación

- **Por la API** (`backend/tests/aceptacion/test_flujo_completo.py`, #111): camino feliz
  con confianza de 90 %, revisión manual con confianza de 60 % y permisos (403 al
  solicitante).
- **Por la interfaz** (`SolicitudDetallePage.flujo.test.tsx`, #118): el técnico lleva la
  solicitud de «Asignada» a «Cerrada» desde el detalle.
- **Resultado:** 8 de 11 criterios del Sprint 5 con prueba completa, 2 parciales y 1 sin
  implementar. Se encontraron y corrigieron 8 defectos (Registro de aceptación, sección 6).

# 8. Gestión de riesgos

El Modelado de Negocios definió **18 riesgos** (RG generales, RT técnicos y RR de recursos),
cada uno con responsable. Se revisaron en cada sprint con una tarjeta propia (S1-14, S2-19,
S3-20, S4-20) y se registraron en los RiskLog.

## 8.1 Evolución de la prioridad

| ID | Riesgo | v1 | v2 | v3 | Situación al cierre del proyecto |
|---|---|:-:|:-:|:-:|---|
| RG-01 | Resistencia al portal frente a canales informales | Alta | Alta | Alta | Se mitiga con el registro asistido (HU-01.3); sin medición de adopción |
| RG-02 | Falta de validación del modelo de negocio | Alta | Media | Media | Validación con la docente al cierre de cada sprint |
| RG-03 | Cambios en los lineamientos de la DTIC Central | Media | Media | Media | Integraciones aisladas en `integrations/` |
| RG-04 | SLA inalcanzables con la plantilla | Media | Media | Media | SLA versionados, alerta al 80 % e indicador de cumplimiento |
| RG-05 | Percepción de vigilancia por medir tiempos | Media | Media | Media | Sin cambio |
| RG-06 | Falta de continuidad institucional | Baja | Baja | Baja | Guía de despliegue y Product Backlog v5 para continuar |
| RT-01 | Exactitud insuficiente del clasificador | Alta | Alta | Alta | Mitigado en parte: 67.7 % de exactitud en categoría, revisión humana y reentrenamiento |
| RT-02 | Fallo del directorio institucional | Alta | Alta | Media | Directorio simulado; «Por verificar» en lugar de rechazar |
| RT-03 | Vulnerabilidades que expongan datos personales | Alta | Alta | Alta | Argon2, JWT, permisos por rol, IP de proxies de confianza (#80) y auditoría |
| RT-04 | Degradación del modelo | Media | Media | Media | Pantalla del clasificador con exactitud y proporción a revisión |
| RT-05 | Lentitud al inicio de semestre | Media | Media | Media | Sin prueba de carga; solo la de desempeño de la clasificación |
| RT-06 | Inventario patrimonial inconsistente | Media | Media | Media | Fuera de la primera entrega (HU-11.3) |
| RR-01 | Poca disponibilidad del personal del Departamento | Alta | Alta | Alta | La docente sustituye al cliente en las demostraciones |
| RR-02 | Salida de un integrante con conocimiento exclusivo | Alta | Alta | Baja | Materializado en el Sprint 2; tarjetas reasignadas |
| RR-03 | Subestimación del esfuerzo de clasificación y asignación | Alta | Alta | Alta | Confirmado: S5-15 quedó sin entregar y se recortó por historia, como preveía el plan |
| RR-04 | Sin infraestructura de despliegue en la Facultad | Media | Media | Media | Guía de despliegue con Docker Compose (#92) |
| RR-05 | Desconocimiento de la operación universitaria | Media | Media | Media | Minuta de validación del Sprint 1 |
| RR-06 | Recursos insuficientes para licencias y entrenamiento | Baja | Baja | Baja | Clasificador en Python puro, sin servicios de pago |

<p class="leyenda">v1: Modelado de Negocios. v2 y v3: RiskLogs de los sprints 2 y 3. La situación al cierre resume hechos verificables en el repositorio; no asigna una prioridad nueva.</p>

> **RiskLog v4 (S4-20, #77).** El archivo `Sprint_4/RiskLog_v4_SIGPI.pdf` del repositorio
> está dañado: se subió con una conversión de texto que sustituyó 163 797 bytes por el
> carácter de reemplazo y no se puede abrir ni extraer. Por eso la tabla no tiene columna v4.
> Conviene volver a subir el PDF original desde Word.

## 8.2 Riesgos emergentes

| Riesgo | Descripción | Situación al cierre |
|---|---|---|
| Concentración de la carga | Pocas personas ejecutan la mayor parte del desarrollo | Materializado: 34.0 %, 0 %, 41.9 % y 56.0 % de las horas reasignadas en los sprints 2 a 5 |
| Pruebas que dependen de PostgreSQL | Fallas de la CI por infraestructura | Resuelto: la CI levanta PostgreSQL 16 y aplica las migraciones |
| Migraciones sin ejecución automática | Las pruebas usaban SQLite | Resuelto: `alembic upgrade head` en la CI |
| Solicitudes «Por verificar» sin flujo | No hay quien verifique al solicitante | Abierto: pasa a la entrega 2 |
| Resueltas que no se cierran | Faltaba la confirmación | Resuelto: confirmación del solicitante (#60) y cierre por el técnico (#117); el cierre automático es HU-04.5 |
| Credenciales custodiadas por SIGPI | Sin recuperación ni bloqueo de contraseña | Abierto: solo existe el contador de intentos fallidos |

# 9. Tablero Kanban

::: kanban

Estado final del tablero de cada sprint: **POR HACER** tiene las tarjetas que no se
entregaron o no dejaron evidencia, y **REALIZADO** las entregadas, marcadas cuando se
entregaron después del cierre (*a posteriori*), con observaciones o adelantadas en el sprint
anterior. Borde azul: desarrollo; borde ámbar: gestión.

## 9.1 Sprint 1 · Inicio

14 tarjetas · 83 h comprometidas · 14 realizadas (83 h).

@@tablero S1@@

## 9.2 Sprint 2 · Elaboración

21 tarjetas · 154 h comprometidas · 20 realizadas (152 h, de ellas 3 h a posteriori).

@@tablero S2@@

## 9.3 Sprint 3 · Construcción I

22 tarjetas · 97 h comprometidas · 21 realizadas (96 h).

@@tablero S3@@

## 9.4 Sprint 4 · Construcción II

22 tarjetas · 100 h comprometidas · 21 realizadas (99 h, de ellas 5 h a posteriori).

@@tablero S4@@

## 9.5 Sprint 5 · Transición

24 tarjetas · 107 h comprometidas · 23 realizadas (101 h).

@@tablero S5@@

## 9.6 Velocidad del proyecto

| Sprint | Comprometidas (h) | Entregadas al cierre (h) | Cumplimiento |
|:-:|:-:|:-:|:-:|
| 1 | 83 | 83 | 100 % |
| 2 | 154 | 144 | 93.5 % |
| 3 | 97 | 96 | 99.0 % |
| 4 | 100 | 94 | 94.0 % |
| 5 | 107 | 101 | 94.4 % |
| **Total** | **541** | **518** | **95.7 %** |

<p class="leyenda">Velocidad = horas planeadas de las tarjetas entregadas al cierre de cada sprint. Con lo entregado a posteriori (S2-19, S4-18, S4-19 y S4-22) suman 526 h (97.2 %). La Retrospectiva del proyecto reporta 523 h (96.7 %) porque cuenta el Sprint 4 con lo redactado a posteriori y el Sprint 2 al corte.</p>

:::

# 10. Deuda y trabajo futuro

## 10.1 Deuda de la primera entrega

| ID | Historia | Qué falta | Dónde empezar |
|---|---|---|---|
| D-01 | HU-03.3 AC3 (S5-15) | Avisar al Jefe cuando una P1 lleva cinco minutos sin asignar | Reutilizar el bucle de `sla_monitor_service.py` |
| D-02 | HU-03.3 AC2 | Avisar al Jefe cuando una solicitud no P1 queda en la cola general | Hoy solo se registra `asignacion_en_cola_general` en el log |
| D-03 | HU-04.6 AC2 (S5-02) | Paginar `GET /bandeja` y la tabla «Mi bandeja» | Mismo patrón que `GET /solicitudes` (#78) |

## 10.2 Entregas 2 y 3

El Product Backlog v5 ordena las 23 historias restantes: primero la deuda, luego las que ya
tienen avance (HU-03.2, HU-02.4, HU-04.5, HU-09.1, HU-09.2, HU-12.1 y HU-12.2) y después
escalamiento, base de conocimiento e inventario. El modelo de datos ya tiene las tablas de
inventario, mantenimiento, conocimiento y escalamiento.

# Referencias

Boehm, B., & Turner, R. (2003). *Balancing agility and discipline: A guide for the
perplexed*. Addison-Wesley.

Equipo SIGPI. (2026a). *Historias de usuario SIGPI: Versión 3* [Documento del proyecto].
Facultad de Ingeniería, UAEM.

Equipo SIGPI. (2026b). *Tablero Kanban del Proyecto: Versiones 2 y 3* [Documento del
proyecto]. Facultad de Ingeniería, UAEM.

Equipo SIGPI. (2026c). *RiskLog v2 y v3* [Documento del proyecto]. Facultad de Ingeniería,
UAEM.

Equipo SIGPI. (2026d). *Retrospectiva del proyecto y métricas* [Documento del proyecto].
Facultad de Ingeniería, UAEM.

Kruchten, P. (2003). *The Rational Unified Process: An introduction* (3.ª ed.).
Addison-Wesley.

Schwaber, K., & Sutherland, J. (2020). *The Scrum guide*. Scrum.org.
https://scrumguides.org/scrum-guide.html
