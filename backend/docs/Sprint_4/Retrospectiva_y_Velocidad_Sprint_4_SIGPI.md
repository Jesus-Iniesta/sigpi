---
title: "Retrospectiva y registro de velocidad"
subtitle: "Sprint 4 · RUP: Construcción II · Tarjeta S4-22"
date: "100 horas comprometidas · 94 horas entregadas al cierre · Redactado a posteriori el 29 de noviembre de 2026"
lang: es-MX
---

# 1. Propósito y criterio de medición

Este registro compara lo comprometido en el Sprint Backlog 4 con lo entregado y deja la
base para ajustar el Sprint 5 (tarjeta S4-22). Sigue el mismo criterio que el Registro de
velocidad del Sprint 2:

- **Velocidad = horas planeadas de las tarjetas entregadas.** El tablero solo tiene horas
  planeadas; las horas reales no se registraron.
- **Una tarjeta está entregada** cuando su producto está en la rama `main` del repositorio.
  Cada afirmación se respalda con un commit o un pull request.
- **Corte de los datos.** Cierre del sprint: último pull request del Sprint 4 fusionado el
  9 de noviembre de 2026 (#77, RiskLog v4). Las tarjetas de gestión que se entregan a
  posteriori se cuentan aparte.

# 2. Resumen del Sprint 4

Se entregaron las 17 tarjetas de desarrollo (93 h). De las 5 tarjetas de gestión, solo
S4-20 (RiskLog v4) se entregó durante el sprint.

| Indicador | Valor |
|---|---|
| Horas comprometidas (22 tarjetas) | 100 h |
| Horas de desarrollo comprometidas (17 tarjetas) | 93 h |
| Horas de desarrollo entregadas | 93 h (100 %) |
| Horas de gestión comprometidas (5 tarjetas) | 7 h |
| Horas de gestión entregadas al cierre | 1 h (S4-20) |
| **Horas entregadas del total comprometido, al cierre** | **94 h (94.0 %)** |
| Horas de gestión entregadas a posteriori (S4-18, S4-19, S4-22) | 5 h |
| Horas entregadas incluyendo lo redactado a posteriori | 99 h (99.0 %) |
| Horas ejecutadas por una persona distinta a la asignada | 39 h (41.9 % del desarrollo) |
| Pull requests fusionados del sprint | 22 (#42 a #45, #58 a #62, #64 a #74, #76 y #77) |

# 3. Detalle por tarjeta

En **negritas**, el ejecutor cuando difiere de quien tenía asignada la tarjeta.

| Tarjeta | Actividad | Asignada a | Ejecutó | Horas | Estado | Evidencia |
|---|---|---|---|:-:|---|---|
| S4-01 | Consulta por folio y confirmación | Jesús I. | Jesús I. | 6 | Entregada | #60 |
| S4-02 | Vista de estatus para el usuario | Jesús I. | Jesús I. | 6 | Entregada | #65 |
| S4-03 | Pruebas de consulta y cierre por confirmación | Haide S. | Haide S. | 4 | Entregada | #70; Jesús agregó #66 |
| S4-04 | Catálogo de eventos y plantillas | Emmanuel B. | **Jesús I.** | 4 | Entregada | #58 |
| S4-05 | Servicio de notificaciones | Laura R. | Laura R. | 6 | Entregada | #42 |
| S4-06 | Centro de notificaciones (campana) | Haide S. | Haide S. | 6 | Entregada | #45 |
| S4-07 | Pruebas de emisión de avisos | Emmanuel B. | **Jesús I.** | 4 | Entregada | #74 |
| S4-08 | Monitor del 80 % | Jesús I. | Jesús I. | 6 | Entregada | #62 |
| S4-09 | Alertas de riesgo al técnico y al Jefe | Jesús I. | Jesús I. | 6 | Entregada | #67 |
| S4-10 | Pruebas del umbral de alerta | Emmanuel B. | **Jesús I.** | 4 | Entregada | #72 |
| S4-11 | Conjunto de datos etiquetado | Haide S. | Haide S. | 8 | Entregada | #44 |
| S4-12 | Servicio de clasificación | Emmanuel B. | **Jesús I.** | 6 | Entregada | #61, #64 |
| S4-13 | Integración de la clasificación en el alta | Emmanuel B. | **Jesús I.** | 5 | Entregada | #69, #71 |
| S4-14 | Umbral de confianza y cola de revisión | Haide S. | **Jesús I.** | 6 | Entregada | #59; Haide agregó la validación en #73 |
| S4-15 | Pantalla de revisión | Laura R. | Laura R. | 6 | Entregada | #43 |
| S4-16 | Registro de correcciones | Laura R. | **Jesús I.** | 6 | Entregada | #68 |
| S4-17 | Pruebas de revisión y corrección | Laura R. | **Jesús I.** | 4 | Entregada | #76 |
| S4-18 | Planeación del Sprint 4 | Emmanuel B. | Emmanuel B. | 1 | A posteriori | Sprint Backlog 4 (este pull request) |
| S4-19 | Matriz de trazabilidad | Laura R. | **Emmanuel B.** | 3 | A posteriori | Matriz de trazabilidad (este pull request) |
| S4-20 | Revisión de riesgos | Haide S. | Haide S. | 1 | Entregada | #77, RiskLog v4 |
| S4-21 | Demostración del incremento | Jesús I. | — | 1 | Sin evidencia | No hay notas de retroalimentación en el repositorio |
| S4-22 | Retrospectiva 4 y velocidad | Emmanuel B. | Emmanuel B. | 1 | A posteriori | Este documento |

Además, Laura Rodríguez entregó el 16 de noviembre, ya en el Sprint 5, correcciones de las
pantallas de resumen y catálogos y el listado de solicitudes con filtros y paginación (#78).

# 4. Velocidad por integrante

| Integrante | Asignadas (h) | Ejecutadas (h) | Diferencia | Detalle |
|---|:-:|:-:|:-:|---|
| Jesús Iniesta | 24 | 63 | +39 | Asumió S4-04, S4-07, S4-10, S4-12, S4-13, S4-14, S4-16 y S4-17 |
| Haide Sánchez | 24 | 18 | −6 | Ejecutó S4-03, S4-06 y S4-11; S4-14 pasó a Jesús |
| Laura Rodríguez | 22 | 12 | −10 | Ejecutó S4-05 y S4-15 |
| Emmanuel Bernal | 23 | 0 | −23 | Sus cinco tarjetas de desarrollo las ejecutó Jesús |
| **Total** | **93** | **93** | **0** | |

El Sprint 3 había cerrado con cada tarjeta ejecutada por su responsable. En el Sprint 4
la concentración volvió: una persona ejecutó dos tercios del desarrollo (63 de 93 h).

# 5. Velocidad por tipo de actividad

| Tipo | Tarjetas | Comprometidas (h) | Entregadas (h) | Cumplimiento |
|---|:-:|:-:|:-:|:-:|
| Diseño | 1 | 4 | 4 | 100 % |
| Datos y modelo | 1 | 8 | 8 | 100 % |
| Servidor | 7 | 42 | 42 | 100 % |
| Integración | 1 | 5 | 5 | 100 % |
| Interfaz | 3 | 18 | 18 | 100 % |
| Pruebas | 4 | 16 | 16 | 100 % |
| **Desarrollo** | **17** | **93** | **93** | **100 %** |
| Gestión | 5 | 7 | 1 (5 a posteriori) | 14 % al cierre |

# 6. Retrospectiva

## Qué funcionó

- **Issues por olas.** Escribir cada tarjeta como issue con criterios, archivos y
  dependencias, y agruparlas en olas (`ola-1` a `ola-3`), permitió fusionar 22 pull
  requests en cuatro días sin romper `main`.
- **Todas las historias cumplidas.** Los diez criterios de aceptación tienen prueba
  automática (ver la matriz de trazabilidad).
- **Se adelantó trabajo del Sprint 5.** La cola de revisión (HU-02.5) y la prueba de
  desempeño de la clasificación (S5-08) quedaron hechas en este sprint.
- **La revisión encontró defectos antes de la demostración.** Ejemplos: `ml/` no estaba
  montado en Docker y el técnico no veía la revisión (#64), y el umbral aceptaba valores
  fuera de 0 a 1 (#73).

## Qué no funcionó

- **Concentración de la carga.** El 41.9 % del desarrollo lo ejecutó alguien distinto al
  asignado, por encima del 34.0 % del Sprint 2.
- **Gestión al final.** Planeación, trazabilidad y retrospectiva no se escribieron durante el
  sprint; la demostración (S4-21) no dejó notas en el repositorio.
- **Horas reales sin medir.** Se acordó registrarlas desde el Sprint 3 y no se hizo, así que
  la velocidad sigue siendo de horas planeadas.
- **Commits con etiqueta equivocada.** `11ea994` dice S4-04 y es de S4-03.

## Acciones para el Sprint 5

1. Asignar las tarjetas del Sprint 5 según quién tiene disponibilidad real y no por reparto
   uniforme, y registrar el ejecutor en el issue.
2. Escribir los documentos de gestión dentro del sprint, como un pull request más.
3. Revisar el título de cada pull request contra la tarjeta antes de fusionar.
4. Mantener las olas de issues: funcionaron.

# Referencias

Equipo SIGPI. (2026a). *Registro de velocidad del Sprint 2* [Documento del proyecto].
Facultad de Ingeniería, UAEM.

Equipo SIGPI. (2026b). *Sprint Backlog 4* [Documento del proyecto]. Facultad de
Ingeniería, UAEM.

Schwaber, K., & Sutherland, J. (2020). *The Scrum guide*. Scrum.org.
https://scrumguides.org/scrum-guide.html
