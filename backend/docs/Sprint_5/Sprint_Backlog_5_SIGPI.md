---
title: "Sprint Backlog 5"
subtitle: "Planeación del Sprint 5 y lista de verificación de entrega · RUP: Transición · Tarjeta S5-20"
date: "24 tarjetas · 107 horas · 4 integrantes · Redactado a posteriori el 29 de noviembre de 2026"
lang: es-MX
---

# 1. Objetivo y alcance del sprint

Este documento es el resultado de la Planeación del Sprint 5 (tarjeta S5-20) y fija el
compromiso del equipo para la fase de Transición de RUP: 24 tarjetas y 107 horas tomadas
del Tablero Kanban v3. Incluye la lista de verificación de entrega que pide la misma
tarjeta (sección 6).

**Nota de redacción.** Se redacta a posteriori, al cierre del sprint, con el plan del
Tablero Kanban v3. Lo ejecutado se registra en la Retrospectiva del proyecto y métricas
(S5-23).

**Numeración.** Este documento usa la numeración del Tablero Kanban v3 (S5-01 a S5-24).
En el repositorio, los issues y pull requests del sprint usan un correlativo propio
(por ejemplo, el issue #95 se titula «[S5-15] Cliente y panel de acciones de atención» y
no corresponde a la tarjeta S5-15 del tablero). La sección 3 relaciona ambas numeraciones.

**Objetivo del sprint.** Cerrar la primera entrega: bandeja del técnico (HU-04.6), cola de
revisión (HU-02.5), asignación automática del técnico idóneo (HU-03.1) y regla de
solicitudes críticas (HU-03.3); entrenar y evaluar el clasificador (HU-02.1); llevar la
cobertura de pruebas al umbral de cierre; producir la guía de despliegue y el manual de
usuario; y hacer las pruebas de aceptación y la demostración final ante la docente.

**Historias seleccionadas.** HU-02.1, HU-02.5, HU-03.1, HU-03.3 y HU-04.6.

**Capacidad.** 107 h en total (97 h de desarrollo y 10 h de gestión), alrededor de 13.4 h
por integrante por semana.

**Ajuste por la retrospectiva del Sprint 4.** La retrospectiva registró que una persona
ejecutó dos tercios del desarrollo. Para este sprint se acuerda que cada tarjeta se
trabaje como issue o pull request propio, con su ejecutor visible, y que los documentos de
gestión se entreguen como un pull request más.

# 2. Capacidad y reparto por integrante

| Integrante | Tarjetas | Desarrollo (h) | Gestión (h) | Total (h) |
|---|:-:|:-:|:-:|:-:|
| Haide Sánchez | 5 | 24 | 3 | 27 |
| Laura Rodríguez | 6 | 25 | 1 | 26 |
| Jesús Iniesta | 6 | 24 | 3 | 27 |
| Emmanuel Bernal | 7 | 24 | 3 | 27 |
| **Total** | **24** | **97** | **10** | **107** |

# 3. Sprint Backlog

| Tarjeta | Actividad y entregable | Responsable | Horas | Historia | Pull requests en el repositorio |
|---|---|---|:-:|---|---|
| S5-01 | Consulta de la bandeja del técnico → `api/routers/bandeja.py` | Laura Rodríguez | 6 | HU-04.6 | #79; listado general con filtros y paginación en #78 |
| S5-02 | Tabla de bandeja con filtros y paginación → `BandejaPage.tsx` | Haide Sánchez | 6 | HU-04.6 | #87 |
| S5-03 | Pruebas de orden, filtros y paginación → `tests/api/test_bandeja.py` | Emmanuel Bernal | 4 | HU-04.6 | #79 |
| S5-04 | Consulta de la cola de revisión → `GET /revision/cola` | Jesús Iniesta | 6 | HU-02.5 | #59 (adelantada en el Sprint 4) |
| S5-05 | Vista de la cola de revisión → `RevisionPage.tsx` | Emmanuel Bernal | 6 | HU-02.5 | #43 (adelantada en el Sprint 4) |
| S5-06 | Pruebas de orden y estado vacío | Jesús Iniesta | 4 | HU-02.5 | #59, #43 |
| S5-07 | Entrenamiento y evaluación del clasificador | Haide Sánchez | 8 | HU-02.1 | #81 (dataset v2), #84 (reentrenamiento) |
| S5-08 | Pruebas de desempeño de la clasificación (menos de 5 s) | Haide Sánchez | 4 | HU-02.1 | #61 (adelantada en el Sprint 4) |
| S5-09 | Fórmula del puntaje de idoneidad → `domain/asignacion.py` | Jesús Iniesta | 4 | HU-03.1 | #82 |
| S5-10 | Servicio de asignación automática → `asignacion_service.py` | Emmanuel Bernal | 6 | HU-03.1 | #82 |
| S5-11 | Cambio de estatus y aviso al técnico | Laura Rodríguez | 5 | HU-03.1 | #82 |
| S5-12 | Desglose del puntaje en la interfaz → `PuntajeDesglose.tsx` | Laura Rodríguez | 6 | HU-03.1 | #91 |
| S5-13 | Pruebas de asignación por carga y especialidad | Laura Rodríguez | 4 | HU-03.1 | #90 |
| S5-14 | Regla de carga máxima y prioridad P1 | Haide Sánchez | 6 | HU-03.3 | #94 |
| S5-15 | Temporizador de cinco minutos para P1 y alerta al Jefe | Jesús Iniesta | 6 | HU-03.3 | Sin pull request |
| S5-16 | Pruebas de los tres escenarios de carga | Laura Rodríguez | 4 | HU-03.3 | #94 |
| S5-17 | Ampliar la cobertura de pruebas al 60 % → Informe de cobertura | Emmanuel Bernal | 4 | — | #109, #112 |
| S5-18 | Documentación de despliegue → `DEPLOY.md` | Emmanuel Bernal | 4 | — | #92 |
| S5-19 | Manual de usuario → `ManualUsuario.pdf` | Jesús Iniesta | 4 | — | #93, #119 |
| S5-20 | Planeación del Sprint 5 y lista de verificación → Sprint Backlog 5 | Emmanuel Bernal | 1 | — | Este documento |
| S5-21 | Pruebas de aceptación del equipo → Registro de aceptación | Jesús Iniesta | 3 | — | #111, #118, #120 y Registro de aceptación |
| S5-22 | Presentación final y demostración en vivo | Haide Sánchez | 3 | — | Presentación final y guion de demo |
| S5-23 | Retrospectiva del proyecto y métricas → Informe de cierre | Emmanuel Bernal | 2 | — | Retrospectiva del proyecto |
| S5-24 | Actualizar el estado del backlog posterior → Product Backlog v5 | Laura Rodríguez | 1 | — | Product Backlog v5 |

# 4. Secuencia de ejecución y dependencias

| Ola | Tarjetas | Condición de inicio |
|---|---|---|
| 1 · Servicios | S5-01, S5-07, S5-09, S5-10, S5-11, S5-14 | Inician con el sprint. S5-10 y S5-11 tras S5-09; S5-14 tras S5-10. |
| 2 · Interfaz y pruebas | S5-02, S5-03, S5-12, S5-13, S5-15, S5-16 | S5-02 y S5-03 tras S5-01; S5-12 y S5-13 tras S5-10; S5-15 y S5-16 tras S5-14. |
| 3 · Cierre | S5-17, S5-18, S5-19, S5-21 | Cuando las historias del sprint estén en `main`. |
| Gestión | S5-20, S5-22, S5-23, S5-24 | S5-20 al inicio; S5-22 a S5-24 al cierre. |

S5-04 a S5-06 y S5-08 ya estaban en `main` al empezar el sprint, por lo que sus horas
quedan libres para la reserva.

# 5. Riesgos previstos para el sprint

| Riesgo | Descripción | Mitigación |
|---|---|---|
| RT-01 | Exactitud del clasificador: con 120 ejemplos, la categoría acertaba el 51.7 % en validación cruzada. | Ampliar el conjunto de datos (S5-07) y mantener la revisión humana. Si no basta, conservar las reglas y documentar el plan. |
| RR-03 | Esfuerzo subestimado en el último sprint, con la presentación al final. | Recortar por historias completas, empezando por HU-03.3 (tarjeta S5-15), como indica el Tablero Kanban v3. |
| RE-01 | Concentración de la carga. | Ver el ajuste de la sección 1. |
| RE-02 | Pruebas que dependen de PostgreSQL. | La integración continua levanta PostgreSQL 16; la aceptación usa SQLite en memoria. |

# 6. Lista de verificación de entrega

Estado al 29 de noviembre de 2026, con `main` en `8f75944`.

| # | Elemento | Estado | Evidencia |
|:-:|---|---|---|
| 1 | Historias «Debe» de la primera entrega en `main` | Cumplido con observaciones | Registro de aceptación: 8 de 11 criterios del Sprint 5 completos |
| 2 | Integración continua de `main` en verde | Cumplido | Ejecución 258 de la CI, 29 de noviembre |
| 3 | Cobertura de pruebas ≥ 60 % (meta del Kanban v3) | Cumplido | Servidor 97.7 %, interfaz 90.9 % de sentencias; la CI exige 80 % |
| 4 | Prueba de aceptación del flujo completo | Cumplido | `backend/tests/aceptacion/test_flujo_completo.py` (#111) y prueba de la interfaz (#118) |
| 5 | Guía de despliegue | Cumplido | `DEPLOY.md` (#92) |
| 6 | Manual de usuario | Cumplido | `docs/ManualUsuario.md` y `.pdf` (#93, #119) |
| 7 | Registro de aceptación firmado | Pendiente de firma | `Sprint_5/Registro_de_Aceptacion_SIGPI.md` |
| 8 | Presentación final y guion de demo | Listo | `Sprint_5/Presentacion_Final_y_Guion_Demo_SIGPI.md` |
| 9 | Retrospectiva del proyecto y métricas | Listo | `Sprint_5/Retrospectiva_Proyecto_y_Metricas_SIGPI.md` |
| 10 | Product Backlog v5 | Listo | `Sprint_5/Product_Backlog_v5_SIGPI.md` |
| 11 | Documentos del Sprint 4 (backlog, trazabilidad, retrospectiva) | Listo | `backend/docs/Sprint_4/` |
| 12 | Datos de prueba sin datos personales reales | Cumplido | Semillas en `backend/app/seeds/` y directorio simulado |
| 13 | Ensayo de la demostración con datos de semilla | Pendiente | Guion en la presentación final, sección 3 |

# Referencias

Equipo SIGPI. (2026). *Tablero Kanban del Proyecto: Versión 3* [Documento del proyecto].
Facultad de Ingeniería, UAEM.

Schwaber, K., & Sutherland, J. (2020). *The Scrum guide*. Scrum.org.
https://scrumguides.org/scrum-guide.html
