---
title: "Retrospectiva del proyecto y métricas"
subtitle: "Informe de cierre · RUP: Transición · Tarjeta S5-23"
date: "29 de noviembre de 2026 · Datos de main en 8f75944"
lang: es-MX
---

# 1. Propósito y fuentes

Este informe consolida las métricas de los cinco sprints de SIGPI y las lecciones del
equipo (tarjeta S5-23). Usa el mismo criterio de medición que el Registro de velocidad del
Sprint 2: **velocidad = horas planeadas de las tarjetas entregadas**, porque el tablero
solo tiene horas planeadas y las reales no se registraron.

| Dato | Fuente |
|---|---|
| Compromiso de cada sprint | Tablero Kanban v3 (tabla 10) y Sprint Backlogs 2 a 5 |
| Sprint 2 | Registro de velocidad del Sprint 2 (corte al 4 de octubre de 2026) |
| Sprint 3 | Sprint Backlog 3 y commits del sprint (14 al 20 de octubre) |
| Sprint 4 | Retrospectiva y velocidad del Sprint 4 (S4-22) |
| Sprint 5 | Sprint Backlog 5 (S5-20) y pull requests #78 a #120 |
| Pruebas y cobertura | Integración continua de `main`, ejecución 258 (29 de noviembre, commit `8f75944`) |

# 2. Velocidad por sprint

| Sprint | Fase RUP | Tarjetas | Comprometidas (h) | Desarrollo entregado (h) | Total entregado (h) | Cumplimiento |
|:-:|---|:-:|:-:|:-:|:-:|:-:|
| 1 | Inicio | 14 | 83 | — | 83 | 100 % (completado según el Kanban v3; sin registro de velocidad) |
| 2 | Elaboración | 21 | 154 | 144 de 144 | 144 | 93.5 % (al corte; gestión abierta) |
| 3 | Construcción I | 22 | 97 | 91 de 91 | 96 | 99.0 % (S3-22 sin evidencia) |
| 4 | Construcción II | 22 | 100 | 93 de 93 | 94 al cierre; 99 con lo redactado a posteriori | 94.0 % / 99.0 % |
| 5 | Transición | 24 | 107 | 91 de 97 | 101 | 94.4 % (S5-15 sin entregar) |
| **Proyecto** | | **103** | **541** | | **523** | **96.7 %** |

Lectura:

- **El desarrollo se entregó casi completo en todos los sprints.** La única tarjeta de
  desarrollo sin entregar en todo el proyecto es S5-15 (temporizador de P1, 6 h).
- **La gestión fue lo que se retrasó.** En los sprints 2 y 4 las tarjetas de planeación,
  trazabilidad y retrospectiva quedaron para después del cierre.
- **El compromiso bajó tras el Sprint 2.** De 154 h se pasó a 97 a 107 h por sprint con el
  Kanban v3, y el cumplimiento subió.

## Sprint 3 por tarjeta

Las 17 tarjetas de desarrollo y 4 de las 5 de gestión tienen evidencia en `main`, y cada
una la ejecutó la persona asignada: S3-01 (#17), S3-02 (#14), S3-03 (#10), S3-04
(`3f6134f`), S3-05 (`bb87149`), S3-06 (#12), S3-07 (`44f3c2b`), S3-08 (#11), S3-09 (#18,
#24), S3-10 (#15), S3-11 (#22), S3-12 (#16), S3-13 (#21), S3-14 (`053459e`), S3-15 (#13),
S3-16 (`17d3de4`), S3-17 (`b8c6f99`), S3-18 (`00eff3a`), S3-19 (#19), S3-20 (#20) y
S3-21 (`b41ccdd`). No hay registro de la retrospectiva S3-22.

## Sprint 5 por tarjeta

| Tarjeta | Asignada a | Ejecutó | Horas | Estado | Evidencia |
|---|---|---|:-:|---|---|
| S5-01 Consulta de la bandeja | Laura R. | **Emmanuel B.** | 6 | Entregada | #79 |
| S5-02 Tabla de bandeja | Haide S. | **Emmanuel B.** | 6 | Entregada sin paginación | #87 |
| S5-03 Pruebas de la bandeja | Emmanuel B. | Emmanuel B. | 4 | Entregada sin paginación | #79 |
| S5-04 Consulta de la cola de revisión | Jesús I. | Jesús I. | 6 | Adelantada en el Sprint 4 | #59 |
| S5-05 Vista de la cola de revisión | Emmanuel B. | **Laura R.** | 6 | Adelantada en el Sprint 4 | #43 |
| S5-06 Pruebas de orden y estado vacío | Jesús I. | Jesús I. | 4 | Adelantada en el Sprint 4 | #59 |
| S5-07 Entrenamiento y evaluación | Haide S. | **Emmanuel B.** | 8 | Entregada | #81, #84 |
| S5-08 Pruebas de desempeño | Haide S. | **Jesús I.** | 4 | Adelantada en el Sprint 4 | #61 |
| S5-09 Fórmula del puntaje | Jesús I. | **Emmanuel B.** | 4 | Entregada | #82 |
| S5-10 Servicio de asignación | Emmanuel B. | Emmanuel B. | 6 | Entregada | #82 |
| S5-11 Cambio de estatus y aviso | Laura R. | **Emmanuel B.** | 5 | Entregada | #82 |
| S5-12 Desglose del puntaje | Laura R. | Laura R. | 6 | Entregada | #91 |
| S5-13 Pruebas de asignación | Laura R. | Laura R. | 4 | Entregada | #90 |
| S5-14 Carga máxima y P1 | Haide S. | Haide S. | 6 | Entregada | #94 |
| S5-15 Temporizador de P1 | Jesús I. | — | 6 | No entregada | — |
| S5-16 Pruebas de los escenarios de carga | Laura R. | **Haide S.** | 4 | Entregada | #94 |
| S5-17 Cobertura de pruebas | Emmanuel B. | **Jesús I.** | 4 | Entregada (80 %) | #109, #112 |
| S5-18 Documentación de despliegue | Emmanuel B. | Emmanuel B. | 4 | Entregada | #92 |
| S5-19 Manual de usuario | Jesús I. | **Emmanuel B.** | 4 | Entregada; Jesús lo actualizó | #93, #119 |
| S5-20 a S5-24 (gestión) | Varios | Varios | 10 | Entregadas | #111, #118, #120 y los documentos de este pull request |

**Trabajo fuera del tablero.** En el Sprint 5 se entregaron además funciones que no
estaban planeadas y que no suman a la velocidad: indicadores con exportación a CSV
(HU-09.1 y HU-09.2, #83 y #88), administración del clasificador con reentrenamiento
(HU-12.1 y HU-12.2, #84 y #86), pantalla de asignación de técnico (#85), avisos con
enlace a la solicitud (#89), botones de atención en el detalle (#107, #113 a #117),
pantalla de auditoría (#108), correcciones de seguridad (#80) y dos pruebas de
aceptación (#111, #118).

# 3. Velocidad por integrante

Horas de desarrollo ejecutadas, según el autor del commit o pull request.

| Integrante | Sprint 2 | Sprint 3 | Sprint 4 | Sprint 5 | Total | Asignadas |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Jesús Iniesta | 77 | 24 | 63 | 18 | 182 | 117 |
| Emmanuel Bernal | 51 | 22 | 0 | 47 | 120 | 103 |
| Haide Sánchez | 16 | 23 | 18 | 10 | 67 | 104 |
| Laura Rodríguez | 0 | 22 | 12 | 16 | 50 | 101 |
| **Total** | **144** | **91** | **93** | **91** | **419** | **425** |
| Ejecutado por otra persona | 34.0 % | 0 % | 41.9 % | 56.0 % | | |

El reparto del tablero fue uniforme (diferencia de 1 a 3 h entre integrantes por sprint),
pero la ejecución no: dos integrantes hicieron el 72 % del desarrollo. El Sprint 3, el
único con reparto real equilibrado, fue también el de mayor cumplimiento.

# 4. Calidad: pruebas y cobertura

## Cobertura final

| Proyecto | Pruebas | Sentencias | Ramas | Funciones | Líneas |
|---|:-:|:-:|:-:|:-:|:-:|
| Servidor (`backend/app`) | 983 | **97.7 %** (4 331 sentencias) | — | — | — |
| Interfaz (`frontend/src`) | 364 en 39 archivos | **90.9 %** | 83.6 % | 89.8 % | 91.6 % |

La meta del Tablero Kanban v3 era 60 % al cierre del proyecto. La CI exige 80 % desde el
28 de noviembre (#112) y falla si la cobertura baja de ese valor.

## Evolución en el Sprint 5

| Fecha | Commit | Servidor | Interfaz | Hito |
|---|---|:-:|:-:|---|
| 28 nov | `7b139e9` | 92 % | 86 % | Primera medición (no había `pytest-cov` ni `coverage-v8`) |
| 28 nov | `5d2dbbd` | 97.2 % (938 pruebas) | 89.7 % (216 pruebas) | Cobertura en la CI y pruebas de los módulos débiles (#109, #112) |
| 29 nov | `8f75944` | 97.7 % (983 pruebas) | 90.9 % (364 pruebas) | Botones de atención, auditoría y aceptación (#113 a #120) |

Módulos que siguen por debajo del 70 %: `backend/app/models/audit.py` (0 %, reexportación
sin uso), `frontend/src/features/dashboard/dashboard-page.tsx` (0 %),
`frontend/src/features/auth/api.ts` (66.7 %) y `frontend/src/features/users/users-page.tsx`
(66.7 %).

## Clasificador

| Etiqueta | Dataset v1 (120 ejemplos) | Dataset v2 (260 ejemplos) |
|---|:-:|:-:|
| Categoría | 51.7 % | 67.7 % |
| Urgencia | 64.2 % | 68.1 % |
| Impacto | 66.7 % | 71.2 % |

Exactitud con validación cruzada estratificada de 5 partes (#81). La revisión humana con
umbral de 0.75 contiene el error restante.

## Defectos

Ocho defectos registrados con su corrección en `main` (Registro de aceptación, sección 6):
uno detectado por la prueba de aceptación (#110) y siete por revisión del equipo y
observaciones de la docente.

# 5. Cobertura de historias

| Grupo | Historias | Entregadas | Con observaciones | Pendientes |
|---|:-:|:-:|:-:|:-:|
| «Debe» (primera entrega) | 18 | 18 | 2 (HU-03.3, HU-04.6) | 0 |
| «Debería» y «Podría» (entregas 2 y 3) | 23 | 0 completas | 7 con avance | 16 sin iniciar |
| **Total** | **41** | **18** | | |

Criterios de aceptación del Sprint 5: 8 de 11 con prueba completa, 2 parciales y 1 sin
implementar. El mapa visual está en la Presentación final (S5-22) y el detalle del
pendiente en el Product Backlog v5 (S5-24).

# 6. Lecciones aprendidas

## Qué funcionó

1. **RUP + Scrum.** RUP dio la estructura por fases y los artefactos (modelado de negocio,
   historias, arquitectura en capas, matriz de trazabilidad), y Scrum la cadencia de dos
   semanas. Cuando el tablero v2 resultó irreal, la fase de Construcción se replanificó
   sin perder la trazabilidad.
2. **Arquitectura en capas.** Separar `domain`, `services`, `repositories` y
   `integrations` permitió sustituir el directorio institucional y el correo por versiones
   simuladas sin tocar las reglas de negocio, como preveía el riesgo RG-03.
3. **Issues detallados y por olas.** Escribir cada tarjeta como issue con criterios,
   archivos y dependencias, y agruparlas en olas, permitió trabajar en paralelo y fusionar
   muchos pull requests sin romper `main`.
4. **Integración continua como puerta.** Ruff, ESLint, Prettier, pruebas y cobertura
   mínima en cada pull request evitaron regresiones; `main` terminó en verde.
5. **Prueba de aceptación ejecutable.** El flujo completo escrito como prueba encontró un
   defecto real (#110) que las pruebas unitarias no veían.

## Qué no funcionó

1. **Reparto de la carga.** El tablero repartía por igual y la ejecución se concentró en
   dos personas. La reasignación nunca se registró en el tablero, solo en los commits.
2. **Horas reales sin medir.** Se acordó medirlas desde el Sprint 3 y no se hizo; la
   velocidad es de horas planeadas.
3. **Gestión al final.** Planeación, trazabilidad y retrospectiva se escribieron después
   de cerrar los sprints 2 y 4.
4. **Dos numeraciones.** En el Sprint 5, el repositorio usó un correlativo de issues
   distinto del tablero, lo que obliga a una tabla de equivalencias.
5. **Plan irreal al inicio.** El tablero v2 comprometía 508 h para los sprints 3 a 5;
   hubo que reducirlo a 304 h en la v3.

## Recomendaciones para un siguiente ciclo

1. Asignar según disponibilidad real y registrar el ejecutor en el issue en el momento.
2. Medir horas reales con un campo en el issue al cerrarlo.
3. Hacer de cada documento de gestión un pull request dentro del sprint.
4. Usar una sola numeración: la del tablero en el título del issue y del pull request.
5. Empezar la entrega 2 por la deuda D-01 a D-03 del Product Backlog v5.

# Referencias

Equipo SIGPI. (2026a). *Registro de velocidad del Sprint 2* [Documento del proyecto].
Facultad de Ingeniería, UAEM.

Equipo SIGPI. (2026b). *Sprint Backlog 3* [Documento del proyecto]. Facultad de
Ingeniería, UAEM.

Equipo SIGPI. (2026c). *Tablero Kanban del Proyecto: Versión 3* [Documento del proyecto].
Facultad de Ingeniería, UAEM.

Schwaber, K., & Sutherland, J. (2020). *The Scrum guide*. Scrum.org.
https://scrumguides.org/scrum-guide.html
