---
title: "Presentación final y guion de la demostración"
subtitle: "SIGPI · Sprint 5 · RUP: Transición · Tarjeta S5-22"
date: "29 de noviembre de 2026 · Duración prevista: 20 minutos (12 de presentación y 8 de demostración)"
lang: es-MX
---

# 1. Resumen de la sesión

| Bloque | Minutos | Quién | Contenido |
|---|:-:|---|---|
| Presentación | 12 | Las cuatro personas del equipo | Diapositivas 1 a 10 (sección 2) |
| Demostración en vivo | 8 | Quien maneja el equipo y quien narra | Guion de la sección 3 |
| Preguntas | Lo que quede | Todo el equipo | Respuestas preparadas en la sección 6 |

Equipo: Haide Sánchez Gutiérrez, Laura Valeria Rodríguez Morales, Jesús Iniesta Valverde
y Emmanuel Bernal Espejel. Docente: Silvia Edith Albarrán Trujillo.

# 2. Presentación (diapositiva por diapositiva)

Cada diapositiva lleva su contenido y la nota de lo que se dice.

## Diapositiva 1 · Portada

**Contenido.** SIGPI: Sistema Inteligente para la Gestión y Priorización de Incidencias de
Soporte Técnico. Facultad de Ingeniería, UAEM. Equipo y docente. Noviembre de 2026.

**Nota.** Presentar al equipo y el objetivo en una frase: que ninguna solicitud de soporte
del Departamento se pierda, se atienda por orden objetivo y tenga un compromiso de tiempo.

## Diapositiva 2 · El problema

**Contenido.**

- Solicitudes por teléfono, correo y en persona, sin registro único.
- Prioridad según quién insiste, no según el impacto.
- Sin compromiso de tiempo ni evidencia del avance.

**Nota.** Viene del Modelado de Negocios (procesos P-01 a P-04). Mencionar a los actores:
solicitante, técnico de Nivel 1 y 2, Jefe del Departamento y administrador.

## Diapositiva 3 · La solución en una imagen

**Contenido.** Flujo: Registro → Clasificación automática → Prioridad (matriz urgencia ×
impacto) → Asignación al técnico idóneo → Atención con bitácora y reloj del SLA → Cierre
por confirmación. Avisos dentro de la aplicación en cada paso.

**Nota.** Es el mismo recorrido que se va a ver en la demostración.

## Diapositiva 4 · Metodología: RUP con seguimiento Scrum

**Contenido.**

| Sprint | Fase RUP | Entregable principal |
|:-:|---|---|
| 1 | Inicio | Modelado de negocio, historias, Product Backlog v1 |
| 2 | Elaboración | Arquitectura en capas, modelo de datos, CI, catálogos, SLA, auditoría |
| 3 | Construcción I | Inicio de sesión, alta y registro asistido, bitácora, reloj del SLA |
| 4 | Construcción II | Clasificación con revisión humana, avisos, alertas de riesgo |
| 5 | Transición | Asignación automática, bandeja, aceptación, manual y despliegue |

**Nota.** RUP aporta los artefactos y la trazabilidad; Scrum la cadencia de dos semanas.
Mostrar la matriz de trazabilidad del Sprint 4 como ejemplo: cada criterio de aceptación
va al caso de uso, al módulo y a su prueba.

## Diapositiva 5 · Arquitectura

**Contenido.** Interfaz React + TypeScript → API FastAPI → capas `domain` (reglas puras),
`services`, `repositories` e `integrations` → PostgreSQL 16. Clasificador Naive Bayes con
reglas de respaldo. Docker Compose para desplegar.

**Nota.** La capa `integrations` permitió simular el directorio institucional y sustituir
el correo por avisos internos sin tocar las reglas.

## Diapositiva 6 · Mapa de cobertura de historias

**Contenido.** El mapa de la sección 4: 18 de 18 historias «Debe» entregadas, 2 con
observaciones; 7 de las 23 historias posteriores con avance.

**Nota.** Ser transparentes: dos historias tienen criterios pendientes (temporizador de P1
y paginación de la bandeja) y están en el Product Backlog v5 como deuda.

## Diapositiva 7 · Calidad

**Contenido.**

- 983 pruebas del servidor y 364 de la interfaz, todas en verde.
- Cobertura: 97.7 % del servidor y 90.9 % de la interfaz (meta del proyecto: 60 %; la CI
  exige 80 %).
- Prueba de aceptación del flujo completo por la API y por la interfaz.
- 8 defectos registrados y corregidos.

**Nota.** La prueba de aceptación encontró un defecto real: el alta no dejaba su primera
entrada en la bitácora (#110).

## Diapositiva 8 · El clasificador

**Contenido.** Exactitud de la categoría: 51.7 % con 120 ejemplos → 67.7 % con 260.
Umbral de confianza de 0.75: por debajo, revisión humana obligatoria. Las correcciones
alimentan el reentrenamiento, que solo activa la versión nueva si no empeora.

**Nota.** No prometer más de lo que hay: la revisión humana es parte del diseño, no un
parche.

## Diapositiva 9 · Métricas del proyecto

**Contenido.**

| Sprint | Comprometidas (h) | Entregadas (h) |
|:-:|:-:|:-:|
| 1 | 83 | 83 |
| 2 | 154 | 144 |
| 3 | 97 | 96 |
| 4 | 100 | 99 |
| 5 | 107 | 101 |
| **Total** | **541** | **523 (96.7 %)** |

**Nota.** Datos de la Retrospectiva del proyecto (S5-23). Velocidad medida en horas
planeadas de tarjetas entregadas.

## Diapositiva 10 · Lecciones aprendidas y siguiente entrega

**Contenido.**

- Funcionó: RUP + Scrum, arquitectura en capas, issues por olas, CI como puerta, prueba
  de aceptación ejecutable.
- Mejorar: reparto real de la carga, medir horas reales, gestión dentro del sprint, una
  sola numeración.
- Entrega 2: deuda D-01 a D-03, reasignación con justificación, indicadores en PDF,
  escalamiento y base de conocimiento.

**Nota.** Cerrar con la propuesta de dictamen del Registro de aceptación: aceptar con
observaciones.

# 3. Guion de la demostración en vivo

## 3.1 Preparación (antes de la clase)

1. Levantar el sistema según `DEPLOY.md`:
   `docker compose --env-file backend/.env up -d --build`.
2. Cargar datos: `python -m app.seeds all`, `python -m app.seeds priorities` y
   `python -m app.seeds users` (cuentas de prueba con contraseña `ClaveSegura#2026`).
3. Con la cuenta de administrador, en **Catálogo → Técnicos**, configurar a Carlos
   Rodríguez con la especialidad de *Redes*, un turno que cubra la hora de la clase y carga
   máxima 5. Así el puntaje lo propone primero.
4. Dejar abiertas tres ventanas (o perfiles del navegador) con sesión iniciada:

| Ventana | Cuenta | Rol en la demostración |
|---|---|---|
| A | `egarcia@uaemex.mx` (Elena García) | Solicitante |
| B | `crodriguez@uaemex.mx` (Carlos Rodríguez) | Técnico |
| C | `amartinez@uaemex.mx` (Ana Martínez) | Administradora; hace el papel de la Jefa del Departamento |

5. Plan B: si falla la red o Docker, mostrar el video del ensayo y correr la prueba de
   aceptación: `cd backend && pytest tests/aceptacion -v`.

## 3.2 Recorrido

| Paso | Min | Ventana | Acción | Qué señalar | Historia |
|:-:|:-:|:-:|---|---|---|
| 1 | 1 | A | **Nueva solicitud**: «No hay internet en el laboratorio de cómputo del edificio B, ninguna de las 30 computadoras conecta a la red», ubicación «Edificio B, laboratorio 2» | Folio y acuse al instante | HU-01.1 |
| 2 | 1 | C | Abrir la solicitud en **Solicitudes** | Categoría propuesta, confianza, versión del modelo, prioridad calculada por la matriz | HU-02.1, HU-02.3 |
| 3 | 1 | C | **Proponer técnico** y **Asignar** a Carlos | Desglose del puntaje: especialidad, turno y carga | HU-03.1 |
| 4 | 1 | B | **Mi bandeja**; abrir la solicitud; **Iniciar atención** y registrar el diagnóstico | Orden por prioridad y compromiso; aviso en la campana | HU-04.6, HU-07.1 |
| 5 | 1 | B | **Poner en espera** («falta un switch») y **Reanudar** | El reloj del SLA no cuenta la espera | HU-04.2 |
| 6 | 1 | B | **Resolver** con la solución aplicada | Bitácora con autor, hora y cambio de estatus | HU-04.1 |
| 7 | 1 | A | Campana de avisos → abrir el folio → **Confirmar solución** | Estatus «Cerrada» | HU-04.3 |
| 8 | 1 | B | **Revisión**: corregir una clasificación de baja confianza con justificación (registrar antes una solicitud ambigua, como «no sirve») | Justificación obligatoria; sale de la cola | HU-02.2, HU-02.5 |
| — | Extra | C | **Indicadores** (exportar CSV), **Clasificador** y **Auditoría** | Solo si sobra tiempo | HU-09.1, HU-12.2, HU-10.3 |

Si la confianza del paso 1 queda por debajo del umbral, la solicitud aparece en
**Revisión**: aprovecharlo para mostrar el paso 8 en ese momento y seguir.

## 3.3 Qué no mostrar

- El temporizador de cinco minutos para P1 (no está implementado).
- La paginación de **Mi bandeja** (no existe).

Si preguntan, responder con la sección 6.

# 4. Mapa de cobertura de historias

Leyenda: **✔** entregada · **◐** entregada con observaciones o con avance parcial ·
**○** pendiente. Entre paréntesis, el sprint en que se entregó o la entrega en que se
planea.

| Épica | Historias |
|---|---|
| EP-01 Registrar la solicitud | ✔ HU-01.1 (S1–S3) · ○ HU-01.2 (E2) · ✔ HU-01.3 (S3) · ○ HU-01.4 (E2) · ○ HU-01.5 (E2) |
| EP-02 Clasificar y priorizar | ✔ HU-02.1 (S4–S5) · ✔ HU-02.2 (S4) · ✔ HU-02.3 (S1, S3) · ◐ HU-02.4 (E2) · ✔ HU-02.5 (S4) |
| EP-03 Asignar el técnico idóneo | ✔ HU-03.1 (S5) · ◐ HU-03.2 (E2) · ◐ HU-03.3 (S5, deuda D-01 y D-02) |
| EP-04 Seguimiento del ciclo de vida | ✔ HU-04.1 (S2–S5) · ✔ HU-04.2 (S3) · ✔ HU-04.3 (S4) · ○ HU-04.4 (E2) · ◐ HU-04.5 (E2) · ◐ HU-04.6 (S5, deuda D-03) |
| EP-05 Escalar la solicitud | ○ HU-05.1 (E2) · ○ HU-05.2 (E2) · ○ HU-05.3 (E3) · ○ HU-05.4 (E2) |
| EP-06 Base de conocimiento | ○ HU-06.1 (E2) · ○ HU-06.2 (E2) · ○ HU-06.3 (E3) |
| EP-07 Notificaciones | ✔ HU-07.1 (S4) · ✔ HU-07.2 (S4) · ○ HU-07.3 (E2, requiere correo) |
| EP-08 Acuerdos de servicio | ✔ HU-08.1 (S1–S2) |
| EP-09 Indicadores | ◐ HU-09.1 (S5 parcial) · ◐ HU-09.2 (S5 parcial, solo CSV) |
| EP-10 Usuarios y permisos | ✔ HU-10.1 (S1–S2) · ○ HU-10.2 (E2) · ✔ HU-10.3 (S2, S5) |
| EP-11 Catálogos y activos | ✔ HU-11.1 (S1–S2) · ○ HU-11.2 (E2) · ○ HU-11.3 (E2) · ○ HU-11.4 (E2) |
| EP-12 Desempeño del clasificador | ◐ HU-12.1 (S5 parcial) · ◐ HU-12.2 (S5 parcial) |

| Resumen | Historias |
|---|:-:|
| ✔ Entregadas completas | 16 |
| ◐ Entregadas con observaciones (HU-03.3, HU-04.6) | 2 |
| ◐ Posteriores con avance (HU-02.4, HU-03.2, HU-04.5, HU-09.1, HU-09.2, HU-12.1, HU-12.2) | 7 |
| ○ Pendientes | 16 |
| **Total** | **41** |

# 5. Lecciones aprendidas

1. **La metodología se adapta, la trazabilidad se conserva.** El tablero v2 era irreal
   (508 h); la v3 lo redujo a 304 h sin perder el vínculo historia → tarjeta → prueba.
2. **Las capas pagan.** Simular el directorio y el correo fue barato porque estaban
   aislados en `integrations`.
3. **Una prueba de aceptación ejecutable vale más que una lista de verificación.** Encontró
   el defecto #110 un día antes del cierre.
4. **El reparto en el papel no es el reparto real.** Dos personas ejecutaron el 72 % del
   desarrollo; hay que registrar el ejecutor y medir horas reales.
5. **La gestión también es entregable.** Escribir planeación y retrospectiva al final
   obliga a reconstruir; mejor un pull request por documento dentro del sprint.

# 6. Preguntas probables y respuestas

| Pregunta | Respuesta |
|---|---|
| ¿Por qué no envía correos? | El Kanban v3 sustituyó el correo institucional por avisos dentro de la aplicación, por ser un proyecto escolar. El servicio de avisos está detrás de una interfaz y el correo se puede conectar después (HU-07.3). |
| ¿Qué tan bueno es el clasificador? | 67.7 % de exactitud en categoría con 260 ejemplos. Por eso toda predicción con confianza menor a 0.75 pasa por revisión humana y cada corrección alimenta el reentrenamiento. |
| ¿Qué falta de la primera entrega? | Tres criterios: el aviso a los cinco minutos de una P1 sin asignar, el aviso al Jefe cuando una solicitud va a la cola general y la paginación de la bandeja. Están como deuda D-01 a D-03 en el Product Backlog v5. |
| ¿Cómo saben que funciona? | 1 347 pruebas automáticas en la CI y una prueba de aceptación que recorre el flujo completo por la API y por la interfaz. |
| ¿Dónde se ve RUP? | En las fases por sprint, en los artefactos (modelado de negocio, casos de uso, arquitectura, RiskLog) y en la matriz de trazabilidad del Sprint 4. |
| ¿Quién hizo qué? | Está en la retrospectiva del proyecto, sección 3, con evidencia por pull request. |
