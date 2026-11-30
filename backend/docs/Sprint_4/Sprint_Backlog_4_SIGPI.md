---
title: "Sprint Backlog 4"
subtitle: "Planeación del Sprint 4 · RUP: Construcción II · Tarjeta S4-18"
date: "22 tarjetas · 100 horas · 4 integrantes · Redactado a posteriori el 29 de noviembre de 2026"
lang: es-MX
---

# 1. Objetivo y alcance del sprint

El Sprint Backlog reúne el objetivo del sprint, los elementos del Product Backlog
seleccionados para él y el plan para entregarlos (Schwaber y Sutherland, 2020). Este
documento es el resultado de la Planeación del Sprint 4 (tarjeta S4-18) y fija el
compromiso del equipo para la fase de Construcción II de RUP: 22 tarjetas y 100 horas
tomadas del Tablero Kanban v3.

**Nota de redacción.** La planeación se acordó al inicio del sprint, pero el documento no
se escribió entonces. Se redacta a posteriori con el plan del Tablero Kanban v3, sin
reescribir el compromiso con lo que ocurrió después. Lo ejecutado se registra en el
Registro de velocidad y retrospectiva del Sprint 4 (S4-22).

**Objetivo del sprint.** Entregar el segundo incremento: que la persona solicitante
consulte el estatus de su solicitud y confirme la solución (HU-04.3), que reciba avisos
del ciclo de vida dentro de la aplicación (HU-07.1) y que el técnico y el Jefe reciban
una alerta al 80 % del tiempo comprometido (HU-07.2). Además, clasificar las solicitudes
automáticamente (HU-02.1) con revisión humana de las predicciones inciertas (HU-02.2).

**Historias seleccionadas.** HU-02.1, HU-02.2, HU-04.3, HU-07.1 y HU-07.2.

**Capacidad.** 100 h en total (93 h de desarrollo y 7 h de gestión), alrededor de 12.5 h
por integrante por semana durante las dos semanas del sprint.

**Reserva para imprevistos.** Igual que en el Sprint 3, se reserva el 20 % del tiempo
(20 h, unas 5 h por integrante) dentro de las 100 h, para retrabajo, fallos de la
integración continua o dependencias entre tarjetas.

**Antes de empezar.** El sprint arranca después de la ola de correcciones COR-01 a
COR-07 (issues #26 a #33, fusionadas el 4 de noviembre), que atendieron las observaciones
de la docente sobre los sprints 2 y 3.

**Criterios de calidad.** Definition of Ready y Definition of Done del acta de arranque
(S1-11) y la Guía de contribución (S3-19): una rama y un pull request por tarjeta, revisión
de un compañero y la integración continua en verde antes de fusionar.

# 2. Capacidad y reparto por integrante

| Integrante | Tarjetas | Desarrollo (h) | Gestión (h) | Total (h) | Reserva 20 % (h) |
|---|:-:|:-:|:-:|:-:|:-:|
| Haide Sánchez | 5 | 24 | 1 | 25 | 5.0 |
| Laura Rodríguez | 5 | 22 | 3 | 25 | 5.0 |
| Jesús Iniesta | 5 | 24 | 1 | 25 | 5.0 |
| Emmanuel Bernal | 7 | 23 | 2 | 25 | 5.0 |
| **Total** | **22** | **93** | **7** | **100** | **20.0** |

El reparto es uniforme: 25 h por integrante.

# 3. Sprint Backlog

Cada tarjeta indica su entregable (→) según el Tablero Kanban v3, el responsable, las
horas, la historia y la fase de ejecución propuesta en la sección 4.

| Tarjeta | Actividad y entregable | Responsable | Horas | Historia | Fase |
|---|---|---|:-:|---|---|
| S4-01 | Consulta por folio y confirmación de la solución → `api/routers/solicitudes.py` (GET /{folio}, POST /confirmar) | Jesús Iniesta | 6 | HU-04.3 | B · Servicios |
| S4-02 | Vista de estatus para el usuario → `MiSolicitudPage.tsx` | Jesús Iniesta | 6 | HU-04.3 | C · Interfaz |
| S4-03 | Pruebas de consulta y cierre por confirmación → `tests/api/test_consulta_folio.py` | Haide Sánchez | 4 | HU-04.3 | D · Pruebas |
| S4-04 | Catálogo de eventos y plantillas de aviso → `domain/eventos.py` · `templates/avisos/` | Emmanuel Bernal | 4 | HU-07.1 | A · Base |
| S4-05 | Servicio de notificaciones dentro de la aplicación → `notificacion_service.py` · `notificacion_repository.py` | Laura Rodríguez | 6 | HU-07.1 | B · Servicios |
| S4-06 | Centro de notificaciones en la interfaz → `CampanaAvisos.tsx` | Haide Sánchez | 6 | HU-07.1 | C · Interfaz |
| S4-07 | Pruebas de emisión de avisos → `tests/services/test_notificacion.py` | Emmanuel Bernal | 4 | HU-07.1 | D · Pruebas |
| S4-08 | Monitor del 80 % del tiempo comprometido → `sla_monitor_service.py` · tarea programada | Jesús Iniesta | 6 | HU-07.2 | B · Servicios |
| S4-09 | Alertas de riesgo al técnico y al Jefe → `notificacion_service.py` (alerta_riesgo) | Jesús Iniesta | 6 | HU-07.2 | B · Servicios |
| S4-10 | Pruebas del umbral de alerta → `tests/services/test_sla_monitor.py` | Emmanuel Bernal | 4 | HU-07.2 | D · Pruebas |
| S4-11 | Conjunto de datos etiquetado → `ml/etl/build_dataset.py` · `ml/data/dataset_v1.csv` | Haide Sánchez | 8 | HU-02.1 | A · Base |
| S4-12 | Servicio de clasificación (reglas y modelo) → `clasificacion_service.py` · `clasificador_client.py` | Emmanuel Bernal | 6 | HU-02.1 | B · Servicios |
| S4-13 | Integración de la clasificación en el alta → `solicitud_service.py` | Emmanuel Bernal | 5 | HU-02.1 | B · Servicios |
| S4-14 | Umbral de confianza y cola de revisión → `core/config.py` · `revision_service.py` | Haide Sánchez | 6 | HU-02.2 | B · Servicios |
| S4-15 | Pantalla de revisión de clasificaciones → `RevisionPage.tsx` | Laura Rodríguez | 6 | HU-02.2 | C · Interfaz |
| S4-16 | Registro de correcciones como ejemplos → `correccion_repository.py` | Laura Rodríguez | 6 | HU-02.2 | B · Servicios |
| S4-17 | Pruebas de revisión y corrección → `tests/api/test_revision.py` | Laura Rodríguez | 4 | HU-02.2 | D · Pruebas |
| S4-18 | Planeación del Sprint 4 → Sprint Backlog 4 | Emmanuel Bernal | 1 | — | Gestión |
| S4-19 | Matriz de trazabilidad historia → código → prueba → Trazabilidad | Laura Rodríguez | 3 | — | Gestión |
| S4-20 | Revisión de riesgos del sprint 4 → RiskLog v4 | Haide Sánchez | 1 | — | Gestión |
| S4-21 | Demostración del incremento (Sprint 4) → Notas de retroalimentación | Jesús Iniesta | 1 | — | Gestión |
| S4-22 | Retrospectiva 4 y velocidad → Registro de velocidad | Emmanuel Bernal | 1 | — | Gestión |

# 4. Secuencia de ejecución y dependencias

| Fase | Tarjetas | Horas | Condición de inicio |
|---|---|:-:|---|
| A · Base | S4-04, S4-11 | 12 | Inician con el sprint. |
| B · Servicios | S4-01, S4-05, S4-08, S4-09, S4-12, S4-13, S4-14, S4-16 | 47 | S4-05 tras S4-04; S4-09 tras S4-05 y S4-08; S4-12 tras S4-11; S4-13 tras S4-12; S4-14 tras S4-12; S4-16 tras S4-14. |
| C · Interfaz | S4-02, S4-06, S4-15 | 18 | S4-02 tras S4-01; S4-06 tras S4-05; S4-15 tras S4-14. |
| D · Pruebas | S4-03, S4-07, S4-10, S4-17 | 16 | Cada una tras el servicio de su historia. |
| Gestión | S4-18 a S4-22 | 7 | S4-18 al inicio; S4-19 y S4-20 durante el sprint; S4-21 y S4-22 al cierre. |

Puntos de coordinación:

1. **Dos cadenas largas.** La clasificación (S4-11 → S4-12 → S4-13 → S4-14 → S4-16) y los
   avisos (S4-04 → S4-05 → S4-09) concentran la mayoría de las dependencias. Conviene
   iniciar S4-04 y S4-11 el primer día.
2. **Módulos compartidos.** S4-05 y S4-09 modifican `notificacion_service.py`, y S4-13 y
   S4-14 tocan `solicitud_service.py`. Se acuerda fusionar en el orden de la cadena y
   actualizar la rama antes de abrir el pull request.
3. **Trabajo por olas.** Los issues del sprint (#46 a #57 y #75) se agrupan en tres olas
   con las etiquetas `ola-1`, `ola-2` y `ola-3`, para que cada ola dependa solo de la
   anterior.

# 5. Riesgos previstos para el sprint

| Riesgo | Descripción | Mitigación en el sprint |
|---|---|---|
| RT-01 | Exactitud insuficiente del clasificador por falta de datos reales. | Arrancar con reglas explícitas como respaldo y construir un conjunto etiquetado por el equipo (S4-11). La revisión humana (HU-02.2) contiene el error. |
| RR-03 | Esfuerzo subestimado. | Reserva del 20 % y recorte por historias completas, empezando por HU-07.2. |
| RE-01 | Concentración de la carga en pocos integrantes, observada en el Sprint 2. | Reparto uniforme (25 h) y comparación de horas asignadas y ejecutadas en la retrospectiva. |
| RE-02 | Pruebas que dependen de PostgreSQL y rompen la integración continua. | Pruebas con SQLite en memoria y reloj controlado para el monitor. |

El RiskLog v4 (S4-20) registra el estado de estos riesgos al cierre del sprint.

# 6. Seguimiento del sprint

| Ceremonia | Tarjeta | Responsable | Entregable | Momento |
|---|---|---|---|---|
| Planeación del sprint | S4-18 | Emmanuel Bernal | Sprint Backlog 4 | Al inicio |
| Trazabilidad | S4-19 | Laura Rodríguez | Matriz de trazabilidad | Durante el sprint |
| Revisión de riesgos | S4-20 | Haide Sánchez | RiskLog v4 | Durante el sprint |
| Demostración del incremento | S4-21 | Jesús Iniesta | Notas de retroalimentación | Al cierre |
| Retrospectiva | S4-22 | Emmanuel Bernal | Registro de velocidad | Al cierre |

# Referencias

Equipo SIGPI. (2026a). *RiskLog SIGPI: Versión 3* [Documento del proyecto]. Facultad de
Ingeniería, UAEM.

Equipo SIGPI. (2026b). *Tablero Kanban del Proyecto: Versión 3* [Documento del proyecto].
Facultad de Ingeniería, UAEM.

Schwaber, K., & Sutherland, J. (2020). *The Scrum guide*. Scrum.org.
https://scrumguides.org/scrum-guide.html
