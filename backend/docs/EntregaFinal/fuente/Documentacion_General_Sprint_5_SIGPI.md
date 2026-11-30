---
title: "Documentación general del Sprint 5"
subtitle: "Lo que se abordó en el último sprint · Fase RUP: Transición"
ver: "24 tarjetas · 107 h comprometidas · 101 h entregadas · Pull requests #78 a #121 · Datos de main en dbb1c1a"
date: "30 de noviembre de 2026"
toc: "2"
saltos: "no"
---

# 1. Resumen del sprint

El Sprint 5 corresponde a la fase de **Transición** de RUP: cerrar la primera entrega de
SIGPI, entrenar el clasificador, llevar las pruebas al umbral de cierre, documentar el
despliegue y el uso, y hacer las pruebas de aceptación y la demostración final.

<div class="kpis">
<div class="kpi"><div class="v">23 / 24</div><div class="k">tarjetas entregadas</div></div>
<div class="kpi"><div class="v">101 h</div><div class="k">de 107 h comprometidas (94.4 %)</div></div>
<div class="kpi"><div class="v">5</div><div class="k">historias «Debe» cerradas, 2 con deuda</div></div>
<div class="kpi"><div class="v">31</div><div class="k">pull requests fusionados (#78 a #121)</div></div>
<div class="kpi"><div class="v">97.7 %</div><div class="k">cobertura del servidor (983 pruebas)</div></div>
<div class="kpi"><div class="v">90.9 %</div><div class="k">cobertura de la interfaz (364 pruebas)</div></div>
<div class="kpi"><div class="v">67.7 %</div><div class="k">exactitud de categoría (antes 51.7 %)</div></div>
<div class="kpi"><div class="v">8 / 11</div><div class="k">criterios de aceptación con prueba completa</div></div>
</div>

**Resultado.** Las 18 historias «Debe» de la primera entrega están en `main`. Del Sprint 5
quedan tres criterios como deuda (D-01 a D-03), todos de tamaño pequeño, y la tarjeta S5-15
(temporizador de cinco minutos para P1) es la única tarjeta de desarrollo sin entregar en todo
el proyecto. Además se entregaron funciones que no estaban en el tablero: indicadores con
exportación a CSV, administración del clasificador, pantalla de auditoría y los botones de
atención en el detalle de la solicitud.

# 2. Objetivo y alcance

**Objetivo del sprint (Tablero Kanban v3).** Cerrar la primera entrega: bandeja del técnico
(HU-04.6), cola de revisión (HU-02.5), asignación automática del técnico idóneo (HU-03.1) y
regla de solicitudes críticas (HU-03.3); entrenar y evaluar el clasificador (HU-02.1);
ampliar la cobertura de pruebas; producir la guía de despliegue y el manual de usuario; y
hacer las pruebas de aceptación y la demostración final ante la docente.

| Historia | Título | Actor | Tarjetas |
|---|---|---|---|
| HU-04.6 | Consultar la bandeja de solicitudes asignadas | ACT-02, ACT-03 | S5-01 a S5-03 |
| HU-02.5 | Consultar la cola de revisión de clasificaciones | ACT-02 | S5-04 a S5-06 |
| HU-02.1 | Proponer categoría, urgencia e impacto | ACT-02 | S5-07, S5-08 |
| HU-03.1 | Proponer al técnico idóneo | ACT-04 | S5-09 a S5-13 |
| HU-03.3 | Garantizar la asignación de solicitudes críticas | ACT-04 | S5-14 a S5-16 |
| Cierre | Cobertura, despliegue, manual, aceptación, presentación, retrospectiva y backlog | Equipo | S5-17 a S5-24 |

**Capacidad.** 107 h (97 h de desarrollo y 10 h de gestión), alrededor de 13.4 h por
integrante por semana. S5-04 a S5-06 y S5-08 ya estaban en `main` al empezar el sprint
(adelantadas en el Sprint 4), así que sus horas quedaron como reserva.

**Ajuste por la retrospectiva del Sprint 4.** Cada tarjeta se trabajó como issue o pull
request propio, con su ejecutor visible, y los documentos de gestión se entregaron como un
pull request más.

# 3. Planeación y organización del trabajo

## 3.1 Reparto por integrante

| Integrante | Tarjetas | Desarrollo (h) | Gestión (h) | Total (h) |
|---|:-:|:-:|:-:|:-:|
| Haide Sánchez | 5 | 24 | 3 | 27 |
| Laura Rodríguez | 6 | 25 | 1 | 26 |
| Jesús Iniesta | 6 | 24 | 3 | 27 |
| Emmanuel Bernal | 7 | 24 | 3 | 27 |
| **Total** | **24** | **97** | **10** | **107** |

## 3.2 Secuencia por olas

| Ola | Tarjetas | Condición de inicio |
|---|---|---|
| 1 · Servicios | S5-01, S5-07, S5-09, S5-10, S5-11, S5-14 | Inician con el sprint; S5-10 y S5-11 tras S5-09; S5-14 tras S5-10 |
| 2 · Interfaz y pruebas | S5-02, S5-03, S5-12, S5-13, S5-15, S5-16 | Tras los servicios de los que dependen |
| 3 · Cierre | S5-17, S5-18, S5-19, S5-21 | Cuando las historias del sprint estén en `main` |
| Gestión | S5-20, S5-22, S5-23, S5-24 | S5-20 al inicio; S5-22 a S5-24 al cierre |

**Numeración.** En el repositorio, los issues y pull requests del sprint usan un correlativo
propio (por ejemplo, el PR #82 se titula «[S5-03] Asignación de técnicos»), distinto de la
numeración del tablero. Este documento usa la del tablero y cita el número de pull request.

# 4. Lo que se construyó

## 4.1 Bandeja del técnico (HU-04.6)

`GET /bandeja` devuelve las solicitudes abiertas asignadas al técnico (*Asignada*, *En
proceso*, *En espera* y *Escalada*), ordenadas por prioridad y, a igual prioridad, por la
fecha compromiso más cercana, con el porcentaje de tiempo consumido. La pantalla **Mi
bandeja** muestra esa lista con filtros por estatus y prioridad, marca **En riesgo** desde el
80 % y, para el Jefe y el administrador, el interruptor **Ver todo el equipo**.

![«Mi bandeja» del técnico (S5-01, S5-02; #79, #87).](img/tec-02-bandeja.png){.medio}

**Pendiente:** la paginación de la bandeja (D-03). El listado general `GET /solicitudes` sí
pagina (#78).

## 4.2 Cola de revisión (HU-02.5)

La cola (`GET /revision/cola`) y su vista se adelantaron en el Sprint 4 (#59, #43): lista
las solicitudes con baja confianza de la más antigua a la más reciente e informa cuando no
hay nada por revisar.

## 4.3 Entrenamiento y evaluación del clasificador (HU-02.1)

- **Dataset v2 (#81):** de 120 a 260 ejemplos redactados por el equipo con el vocabulario
  del Departamento, balanceados por categoría.
- **Evaluación:** validación cruzada estratificada de 5 partes. La exactitud de la categoría
  subió de 51.7 % a 67.7 %; la de urgencia, de 64.2 % a 68.1 %; la de impacto, de 66.7 % a
  71.2 %.
- **Reentrenamiento (#84, #86):** el modelo se reentrena desde la pantalla **Clasificador**
  con el dataset y las correcciones de la revisión; la versión nueva solo se activa si no
  empeora la exactitud.
- **Desempeño (S5-08, #61):** 50 clasificaciones en menos de 5 segundos.

![Pantalla «Clasificador» con el estado del modelo, el umbral y el reentrenamiento (#86).](img/adm-02-clasificador.png){.medio}

## 4.4 Asignación del técnico idóneo (HU-03.1)

- **Puntaje (S5-09, `domain/asignacion.py`):** especialidad de la categoría +100, turno
  vigente +20 y carga de 0 a 10 puntos (10 menos las solicitudes activas).
- **Servicio (S5-10, S5-11, #82):** propone a los candidatos ordenados por puntaje y asigna;
  la solicitud pasa a *Asignada*, se escribe la bitácora y se avisa al técnico y al
  solicitante, todo en una transacción.
- **Interfaz (#85, #91):** **Proponer técnico** muestra los candidatos con su desglose y el
  panel **Técnico asignado** explica por qué se eligió.
- **Pruebas (S5-13, #90):** asignación por carga y por especialidad.

![Candidatos propuestos con el desglose del puntaje (#85).](img/jef-02-asignar.png){.medio}

## 4.5 Solicitudes críticas (HU-03.3)

- **Carga máxima (S5-14, #94):** cada técnico tiene una carga máxima configurable. En la
  asignación automática se descartan los técnicos en su tope, salvo en **P1**, que se asigna
  al mejor puntaje aunque todos estén al tope.
- **Asignación al registrar:** una solicitud que queda en P1 se asigna sola en cuanto se
  confirma el alta; si no hay candidatos, los jefes reciben el aviso importante
  `p1_unassigned`.
- **Pruebas (S5-16, #94):** los tres escenarios de carga (P1 al tope, no P1 al tope y cola
  general).
- **Pendiente:** el temporizador de cinco minutos (S5-15, D-01) y el aviso al Jefe cuando una
  no P1 queda en la cola general (D-02).

## 4.6 Trabajo fuera del tablero

Funciones entregadas en el sprint que no estaban planeadas y no suman a la velocidad.

| Función | Historia | Pull request |
|---|---|---|
| Indicadores del servicio con exportación a CSV | HU-09.1, HU-09.2 (entrega 2) | #83, #88 |
| Administración del clasificador: umbral, exactitud y reentrenamiento | HU-12.1, HU-12.2 (entrega 3) | #84, #86 |
| Avisos con enlace a la solicitud | HU-07.1 | #89 |
| Panel **Atención**: iniciar, diagnosticar, resolver, reanudar y cerrar desde el detalle | HU-04.1, HU-04.2 | #107, #113 a #117 |
| Pantalla de consulta de la auditoría | HU-10.3 | #108 |
| Correcciones de seguridad: permiso en `GET /usuarios` e IP de proxies de confianza | RT-03 | #80 |

![Pantalla «Indicadores» (#83, #88).](img/jef-03-indicadores.png){.medio}

![Panel «Atención» en el detalle de la solicitud (#107, #113 a #117).](img/tec-04b-atencion.png){.medio}

![Pantalla «Auditoría» (#108).](img/adm-05-auditoria.png){.medio}

## 4.7 Endpoints nuevos o ampliados

| Endpoint | Función |
|---|---|
| `GET /bandeja` | Bandeja del técnico o del equipo |
| `GET /asignaciones/{id}/propuesta` | Candidatos con su puntaje |
| `POST /asignaciones/{id}`, `GET /asignaciones/{id}` | Asignar y consultar la asignación vigente |
| `GET /indicadores/resumen`, `GET /indicadores/exportar.csv` | Indicadores y exportación |
| `GET /clasificador/estado`, `PUT /clasificador/umbral`, `POST /clasificador/reentrenar` | Administración del modelo |
| `GET /auditoria` | Consulta de la auditoría con filtros |
| `POST /solicitudes/{id}/iniciar`, `/diagnostico`, `/resolver`, `/confirmar` | Atención desde el detalle |

# 5. Pull requests del sprint

| PR | Fecha | Contenido | Tarjeta del tablero |
|---|---|---|---|
| #78 | 16 nov | Listado de solicitudes con búsqueda, filtros y paginación; correcciones de pantallas | Apoyo a S5-02 |
| #79 | 25 nov | Bandeja de solicitudes asignadas (servidor) y pruebas | S5-01, S5-03 |
| #80 | 25 nov | Correcciones de seguridad y formato | Fuera del tablero |
| #81 | 25 nov | Dataset v2 del clasificador | S5-07 |
| #82 | 25 nov | Asignación de técnicos: propuesta, asignación y avisos | S5-09 a S5-11 |
| #83, #88 | 25 nov | Indicadores y exportación a CSV | Fuera del tablero |
| #84, #86 | 25 nov | Administración del clasificador | S5-07 y fuera del tablero |
| #85 | 25 nov | Pantalla para asignar técnico | S5-12 |
| #87 | 25 nov | Pantalla «Mi bandeja» | S5-02 |
| #89 | 25 nov | Avisos con enlace a la solicitud | Fuera del tablero |
| #90 | 25 nov | Pruebas de asignación por carga y especialidad | S5-13 |
| #91 | 25 nov | Desglose del puntaje del técnico asignado | S5-12 |
| #92 | 27 nov | Guía de despliegue (`DEPLOY.md`) | S5-18 |
| #93, #119 | 27 y 28 nov | Manual de usuario del técnico y del administrador | S5-19 |
| #94 | 27 nov | Carga máxima y excepción de P1 | S5-14, S5-16 |
| #107, #113 a #117 | 27 y 28 nov | Panel y botones de atención | Fuera del tablero |
| #108 | 27 nov | Pantalla de auditoría | Fuera del tablero |
| #109, #112 | 27 y 28 nov | Pruebas de los módulos débiles y cobertura en la CI (80 %) | S5-17 |
| #111, #118 | 27 y 28 nov | Pruebas de aceptación por la API y por la interfaz | S5-21 |
| #120 | 28 nov | El alta por el portal deja su entrada en la bitácora (defecto #110) | S5-21 |
| #121 | 29 nov | Documentos de cierre de los sprints 4 y 5 | S5-20, S5-22 a S5-24 |

<p class="leyenda">Los issues #95 a #106 describen el trabajo de la interfaz de atención, auditoría, cobertura y aceptación que se entregó en los PR #107 a #120.</p>

# 6. Pruebas, cobertura y aceptación

## 6.1 Cobertura

| Fecha | Commit | Servidor | Interfaz | Hito |
|---|---|:-:|:-:|---|
| 28 nov | `7b139e9` | 92 % | 86 % | Primera medición |
| 28 nov | `5d2dbbd` | 97.2 % (938 pruebas) | 89.7 % (216 pruebas) | Cobertura en la CI y pruebas de los módulos débiles (#109, #112) |
| 29 nov | `8f75944` | 97.7 % (983 pruebas) | 90.9 % (364 pruebas) | Botones de atención, auditoría y aceptación |

La meta del Tablero Kanban v3 era 60 %; la CI exige desde el 28 de noviembre un mínimo de
80 % y falla por debajo.

## 6.2 Criterios de aceptación del sprint

| ID | Historia y criterio | Estado |
|---|---|---|
| AC-01 | HU-02.1 AC1 · Clasificada en menos de 5 s con confianza suficiente | Cubierto |
| AC-02 | HU-02.1 AC2 · Muestra categoría, confianza y versión | Cubierto |
| AC-03 | HU-02.5 AC1 · Cola de la más antigua a la más reciente | Cubierto |
| AC-04 | HU-02.5 AC2 · Mensaje sin pendientes | Cubierto |
| AC-05 | HU-03.1 AC1 · Mayor puntaje, «Asignada» y aviso | Cubierto |
| AC-06 | HU-03.1 AC2 · Desglose del puntaje visible | Cubierto |
| AC-07 | HU-03.3 AC1 · P1 ignora la carga máxima | Cubierto |
| AC-08 | HU-03.3 AC2 · No P1 al tope va a la cola general y se avisa al Jefe | Parcial (sin aviso) |
| AC-09 | HU-03.3 AC3 · Aviso al Jefe a los cinco minutos de una P1 sin asignar | No implementado |
| AC-10 | HU-04.6 AC1 · Orden por prioridad y compromiso | Cubierto |
| AC-11 | HU-04.6 AC2 · Filtros y paginación sin perder el orden | Parcial (sin paginación) |

## 6.3 Pruebas de punta a punta

- **Por la API (#111):** camino feliz con confianza de 90 % (alta, clasificación,
  asignación, bandeja, atención con una espera que no cuenta para el SLA, resolución,
  confirmación y avisos), revisión manual con confianza de 60 % y permisos.
- **Por la interfaz (#118):** el técnico lleva la solicitud de *Asignada* a *Cerrada* desde
  el detalle, y una transición inválida muestra el error sin cambiar el estatus.
- **Defecto encontrado:** el alta por el portal no dejaba entrada en la bitácora (#110);
  corregido en #120.

# 7. Entregables de cierre

| Tarjeta | Entregable | Ubicación |
|---|---|---|
| S5-17 | Cobertura de pruebas al 80 % en la CI | `.github/workflows/ci.yml`, `docs/pruebas/cobertura.md` |
| S5-18 | Guía de despliegue | `DEPLOY.md` |
| S5-19 | Manual de usuario | `docs/ManualUsuario.md` y `EntregaFinal/Manual_de_Usuario_SIGPI.pdf` |
| S5-20 | Sprint Backlog 5 | `backend/docs/Sprint_5/Sprint_Backlog_5_SIGPI` |
| S5-21 | Registro de aceptación | `backend/docs/Sprint_5/Registro_de_Aceptacion_SIGPI` |
| S5-22 | Presentación final y guion de la demostración | `backend/docs/Sprint_5/Presentacion_Final_y_Guion_Demo_SIGPI` |
| S5-23 | Retrospectiva del proyecto y métricas | `backend/docs/Sprint_5/Retrospectiva_Proyecto_y_Metricas_SIGPI` |
| S5-24 | Product Backlog v5 | `backend/docs/Sprint_5/Product_Backlog_v5_SIGPI` |
| — | Manual técnico y esta documentación | `backend/docs/EntregaFinal/` |

# 8. Ejecución y velocidad

## 8.1 Detalle por tarjeta

En **negritas**, el ejecutor cuando difiere de quien tenía asignada la tarjeta.

| Tarjeta | Asignada a | Ejecutó | Horas | Estado | Evidencia |
|---|---|---|:-:|---|---|
| S5-01 Consulta de la bandeja | Laura R. | **Emmanuel B.** | 6 | Entregada | #79 |
| S5-02 Tabla de bandeja | Haide S. | **Emmanuel B.** | 6 | Sin paginación | #87 |
| S5-03 Pruebas de la bandeja | Emmanuel B. | Emmanuel B. | 4 | Sin paginación | #79 |
| S5-04 Consulta de la cola | Jesús I. | Jesús I. | 6 | Adelantada | #59 |
| S5-05 Vista de la cola | Emmanuel B. | **Laura R.** | 6 | Adelantada | #43 |
| S5-06 Pruebas de la cola | Jesús I. | Jesús I. | 4 | Adelantada | #59 |
| S5-07 Entrenamiento y evaluación | Haide S. | **Emmanuel B.** | 8 | Entregada | #81, #84 |
| S5-08 Pruebas de desempeño | Haide S. | **Jesús I.** | 4 | Adelantada | #61 |
| S5-09 Fórmula del puntaje | Jesús I. | **Emmanuel B.** | 4 | Entregada | #82 |
| S5-10 Servicio de asignación | Emmanuel B. | Emmanuel B. | 6 | Entregada | #82 |
| S5-11 Cambio de estatus y aviso | Laura R. | **Emmanuel B.** | 5 | Entregada | #82 |
| S5-12 Desglose del puntaje | Laura R. | Laura R. | 6 | Entregada | #91 |
| S5-13 Pruebas de asignación | Laura R. | Laura R. | 4 | Entregada | #90 |
| S5-14 Carga máxima y P1 | Haide S. | Haide S. | 6 | Entregada | #94 |
| S5-15 Temporizador de P1 | Jesús I. | — | 6 | No entregada | Deuda D-01 |
| S5-16 Pruebas de escenarios de carga | Laura R. | **Haide S.** | 4 | Entregada | #94 |
| S5-17 Cobertura de pruebas | Emmanuel B. | **Jesús I.** | 4 | Entregada | #109, #112 |
| S5-18 Guía de despliegue | Emmanuel B. | Emmanuel B. | 4 | Entregada | #92 |
| S5-19 Manual de usuario | Jesús I. | **Emmanuel B.** | 4 | Entregada | #93, #119 |
| S5-20 a S5-24 Gestión | Varios | Varios | 10 | Entregadas | #111, #118, #121 |

## 8.2 Velocidad

| Indicador | Valor |
|---|---|
| Horas comprometidas | 107 h (97 de desarrollo, 10 de gestión) |
| Horas de desarrollo entregadas | 91 h de 97 h (S5-15 sin entregar) |
| Horas entregadas en total | 101 h (94.4 %) |
| Horas ejecutadas por alguien distinto al asignado | 56.0 % del desarrollo |
| Desarrollo por integrante | Emmanuel B. 47 h · Jesús I. 18 h · Laura R. 16 h · Haide S. 10 h |

# 9. Riesgos del sprint

| Riesgo | Previsto en la planeación | Qué pasó |
|---|---|---|
| RT-01 Exactitud del clasificador | Ampliar el dataset y mantener la revisión humana | La exactitud de categoría subió a 67.7 %; la revisión con umbral de 0.75 contiene el resto |
| RR-03 Esfuerzo subestimado | Recortar por historias completas, empezando por HU-03.3 (S5-15) | Se materializó como estaba previsto: S5-15 quedó como deuda D-01 |
| Concentración de la carga | Una tarjeta por issue o PR con su ejecutor visible | El ejecutor quedó visible, pero el 56 % del desarrollo lo hizo otra persona |
| Pruebas que dependen de PostgreSQL | La CI levanta PostgreSQL 16 | Resuelto: la CI corre las migraciones y todas las pruebas en verde |

# 10. Pendientes y siguientes pasos

| ID | Qué falta | Prioridad | Tamaño |
|---|---|---|:-:|
| D-01 | Aviso al Jefe cuando una P1 lleva cinco minutos sin asignar (S5-15) | Debe | S |
| D-02 | Aviso al Jefe cuando una no P1 queda en la cola general | Debe | S |
| D-03 | Paginación de `GET /bandeja` y de «Mi bandeja» | Debe | S |

Además quedan por hacer la firma del Registro de aceptación y el ensayo de la demostración
con datos de semilla (lista de verificación del Sprint Backlog 5). La entrega 2 empieza por
esta deuda y sigue con las historias que ya tienen avance, según el Product Backlog v5.

# 11. Lecciones del sprint

- **Lo que funcionó.** Issues detallados por olas, la prueba de aceptación ejecutable (que
  encontró el defecto #110) y la CI como puerta de calidad con cobertura mínima.
- **Lo que no.** La carga siguió concentrada y la gestión se escribió al cierre. En el
  repositorio se usó una numeración de issues distinta de la del tablero.
- **Para la siguiente entrega.** Asignar por disponibilidad real, medir horas reales en el
  issue y usar una sola numeración.

# Referencias

Equipo SIGPI. (2026a). *Sprint Backlog 5* [Documento del proyecto]. Facultad de Ingeniería,
UAEM.

Equipo SIGPI. (2026b). *Registro de aceptación del equipo* [Documento del proyecto].
Facultad de Ingeniería, UAEM.

Equipo SIGPI. (2026c). *Retrospectiva del proyecto y métricas* [Documento del proyecto].
Facultad de Ingeniería, UAEM.

Equipo SIGPI. (2026d). *Tablero Kanban del Proyecto: Versión 3* [Documento del proyecto].
Facultad de Ingeniería, UAEM.
