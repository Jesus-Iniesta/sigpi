---
title: "Registro de aceptación del equipo"
subtitle: "Sprint 5 · RUP: Transición · Tarjeta S5-21"
date: "Versión 2 · 29 de noviembre de 2026 · Datos de main en 8f75944"
lang: es-MX
---

# 1. Objetivo y alcance

El equipo SIGPI verifica que el sistema cumple los criterios de aceptación de las
historias de la primera entrega antes de la demostración final a la docente Silvia Edith
Albarrán Trujillo. Al ser un proyecto escolar, las pruebas de aceptación las ejecuta el
equipo y no el cliente institucional (Tablero Kanban v3, tarjeta S5-21).

- **Historias del Sprint 5:** HU-02.1, HU-02.5, HU-03.1, HU-03.3 y HU-04.6.
- **Historias de los sprints 3 y 4 que recorre el flujo de punta a punta:** HU-01.1,
  HU-02.2, HU-04.1, HU-04.2 y HU-04.3.
- **Criterio de aceptación:** cada criterio AC de la historia (Historias de usuario v3)
  tiene al menos una prueba automática que lo ejercita en `main`, y el flujo completo pasa
  por la API HTTP real.
- **Equipo:** Haide Sánchez Gutiérrez, Laura Valeria Rodríguez Morales, Jesús Iniesta
  Valverde y Emmanuel Bernal Espejel.

**Cambios respecto de la versión 1 (28 de noviembre).** Se actualizan las cifras de pruebas
y cobertura con la integración continua del 29 de noviembre; se agrega la prueba de
aceptación de la interfaz (#118); y se precisa el criterio AC-08: el código no emite
ningún aviso al Jefe cuando una solicitud no P1 queda en la cola general, solo lo
registra en el log (`asignacion_en_cola_general`).

# 2. Ambiente de prueba

| Elemento | Detalle |
|---|---|
| Servidor | Python 3.14, FastAPI, SQLAlchemy asíncrono. La CI usa PostgreSQL 16; la prueba de aceptación usa SQLite en memoria |
| Interfaz | React, TypeScript, Vitest y Testing Library |
| Datos | Catálogo de áreas y categorías, acuerdo de servicio con tiempos P1 a P4 y una persona por rol |
| Roles probados | Solicitante, técnico de soporte (dos), Jefa del Departamento |
| Sustituciones | Solo el clasificador (confianza fija de 90 % o 60 %), el reloj de los servicios y la autenticación; el resto corre por la API HTTP real |
| Pruebas totales | 983 del servidor y 364 de la interfaz (39 archivos), todas en verde (CI de `main`, ejecución 258) |
| Cobertura | 97.7 % de sentencias del servidor y 90.9 % de la interfaz, sobre el 60 % que fija el Kanban v3 y el 80 % que exige la CI |
| Avisos | Solo dentro de la aplicación; no hay servicio de correo (adaptación escolar del Kanban v3) |

# 3. Resumen por historia

| Historia | Escenario de aceptación | Resultado | Defectos corregidos |
|---|---|---|---|
| HU-01.1 Registrar una solicitud | Escenario A, paso 1: alta con folio y acuse | Aceptada | Alta sin entrada en la bitácora (#110, #120); correo institucional (#34) |
| HU-02.1 Clasificación automática | Escenario A, paso 2: confianza 90 %, «Clasificada» en menos de 5 s | Aceptada | `ml/` sin montar en Docker (#64); umbral fuera de 0 a 1 (`835b8c7`) |
| HU-02.2 Revisión de baja confianza | Escenario B, pasos 1 y 2: «Por revisar», corrección con justificación | Aceptada | — |
| HU-02.5 Cola de revisión | Escenario B, paso 1: aparece en la cola; vista vacía | Aceptada | Técnico sin acceso a la revisión (#64) |
| HU-03.1 Técnico idóneo | Escenario A, paso 2: asignación automática con desglose | Aceptada | — |
| HU-03.3 Asignación de críticas | Pruebas de carga máxima (P1 y no P1) | Aceptada con observaciones (AC2 parcial, AC3 sin implementar) | — |
| HU-04.1 Bitácora única | Escenario A, pasos 4 a 9; escenario B, paso 3; prueba de la interfaz | Aceptada | Alta sin entrada en la bitácora (#110, #120) |
| HU-04.2 Reloj del SLA en espera | Escenario A, paso 6: una hora en espera no cuenta | Aceptada | — |
| HU-04.3 Consultar y confirmar | Escenario A, paso 8: la persona confirma y se cierra | Aceptada | — |
| HU-04.6 Bandeja del técnico | Escenario A, paso 3; pruebas de la bandeja | Aceptada con observaciones (sin paginación) | — |
| Matriz de permisos | Escenario C: la persona solicitante recibe 403 | Aceptada | — |

# 4. Criterios del Sprint 5

De 11 criterios de las cinco historias del Sprint 5, 8 tienen prueba automática completa,
2 están cubiertos en parte (AC-08 y AC-11) y 1 no está implementado (AC-09).

| ID | Historia y criterio | Qué se verifica | Evidencia | Estado |
|---|---|---|---|---|
| AC-01 | HU-02.1 AC1 | Con confianza igual o mayor al umbral, queda clasificada en menos de 5 s | `test_cincuenta_predicciones_tardan_menos_de_cinco_segundos` (`services/test_clasificacion.py`); escenario A, paso 2 | Cubierto |
| AC-02 | HU-02.1 AC2 | La solicitud muestra categoría, confianza y versión del modelo | `test_resultado_guarda_confianza_y_version_y_confirma`; `test_el_detalle_incluye_categoria_propuesta_confianza_y_version` | Cubierto |
| AC-03 | HU-02.5 AC1 | La cola lista las solicitudes por revisar, de la más antigua a la más reciente | `test_cola_devuelve_solo_por_revisar_de_la_mas_antigua_a_la_mas_reciente` (`api/test_revision_cola.py`); escenario B, paso 1 | Cubierto |
| AC-04 | HU-02.5 AC2 | Sin pendientes, la vista informa que no hay nada por revisar | «muestra un mensaje cuando no hay nada por revisar» (`RevisionPage.test.tsx`) | Cubierto |
| AC-05 | HU-03.1 AC1 | Se asigna al candidato de mayor puntaje, pasa a «Asignada» y se avisa | `test_propuesta_ordena_por_especialidad_y_carga_con_desglose`, `test_asignar_cierra_la_anterior_escribe_bitacora_y_avisa` (`api/test_asignaciones.py`); escenario A, paso 2 | Cubierto |
| AC-06 | HU-03.1 AC2 | El técnico asignado ve el desglose de los factores del puntaje | `test_la_asignacion_vigente_trae_el_tecnico_y_el_desglose_de_su_puntaje`; `TecnicoAsignadoDesglose.test.tsx` | Cubierto |
| AC-07 | HU-03.3 AC1 | En P1 se ignora la carga máxima y se asigna al mejor puntaje | `test_p1_con_todos_al_tope_se_asigna_igual` (`services/test_carga_maxima_service.py`) | Cubierto |
| AC-08 | HU-03.3 AC2 | Si no es P1 y todos están al tope, queda en la cola general y se avisa al Jefe | `test_no_p1_con_todos_al_tope_queda_en_la_cola_general`. El aviso no está implementado: solo se registra en el log | Parcial |
| AC-09 | HU-03.3 AC3 | A los cinco minutos sin asignar una P1, se avisa al Jefe | No hay temporizador (tarjeta S5-15 sin entregar). El aviso `p1_unassigned` se emite al momento, cuando no hay candidatos | No implementado |
| AC-10 | HU-04.6 AC1 | La bandeja ordena por prioridad y compromiso más cercano | `test_el_tecnico_ve_solo_sus_asignadas_abiertas_por_prioridad_y_compromiso`, `test_misma_prioridad_ordena_por_fecha_compromiso_mas_cercana` | Cubierto |
| AC-11 | HU-04.6 AC2 | Filtra por estatus y prioridad y pagina sin perder el orden | `test_filtra_por_estatus`; «los filtros envían estatus y prioridad al endpoint» (`BandejaPage.test.tsx`). `GET /bandeja` no recibe límite ni página | Parcial |

# 5. Escenarios de punta a punta

## 5.1 Por la API (`backend/tests/aceptacion/test_flujo_completo.py`, #111)

| Escenario | Qué recorre | Historias | Resultado |
|---|---|---|---|
| A. Camino feliz (confianza de 90 %) | Alta con folio, clasificación y asignación automáticas, bandeja, inicio, diagnóstico, espera de una hora que no cuenta contra el SLA (40 min efectivos de 100 transcurridos), resolución, cierre por confirmación, bitácora en orden y avisos de alta, resolución y cierre | HU-01.1, HU-02.1, HU-03.1, HU-04.1, HU-04.2, HU-04.3, HU-04.6 | Pasa |
| B. Revisión manual (confianza de 60 %) | Queda «Por revisar», la Jefa corrige con justificación, sale de la cola, la asigna al técnico, que la resuelve y la cierra por la persona solicitante | HU-02.2, HU-02.5, HU-04.1 | Pasa |
| C. Permisos | La persona solicitante recibe 403 al iniciar, resolver o asignar su propia solicitud, y nada cambia | Matriz de permisos | Pasa |

## 5.2 Por la interfaz (`SolicitudDetallePage.flujo.test.tsx`, #118)

| Prueba | Qué recorre | Resultado |
|---|---|---|
| El técnico lleva la solicitud de «Asignada» a «Cerrada» desde el detalle | Iniciar atención, diagnóstico, espera, reanudar, resolver y cerrar, con un backend simulado que aplica las reglas de `domain/estados.py` | Pasa |
| El backend simulado responde 409 a una transición inválida | La pantalla muestra el error y no cambia el estatus | Pasa |
| A un solicitante no se le muestra el panel «Atención» | Permisos en la interfaz | Pasa |

## 5.3 Pruebas manuales

La corrida manual se hace en el ensayo de la demostración, con Docker Compose y las
semillas de `python -m app.seeds all`, `priorities` y `users`, siguiendo el guion de la
Presentación final (S5-22). Se registra aquí.

| # | Paso del guion | Rol | Resultado esperado | Resultado observado | Fecha |
|:-:|---|---|---|---|---|
| 1 | Registrar una solicitud desde el portal | Solicitante | Folio y acuse; aviso en la campana | | |
| 2 | Ver la clasificación y la asignación | Administrador | Categoría, confianza y versión; técnico con desglose | | |
| 3 | Atender desde «Mi bandeja» hasta resolver, con una espera | Técnico | Bitácora completa; la espera no cuenta | | |
| 4 | Confirmar la solución por folio | Solicitante | Estatus «Cerrada» | | |
| 5 | Corregir una clasificación de baja confianza | Técnico | Exige justificación; sale de la cola | | |
| 6 | Consultar indicadores, exportar CSV y ver la auditoría | Administrador | Archivo descargado; cambios registrados | | |

# 6. Defectos encontrados y correcciones

La prueba de aceptación detectó un defecto en el flujo completo, y otros siete se
corrigieron durante los sprints 2 a 5 por revisión del equipo y observaciones de la
docente. Todos tienen su commit en `main`.

| Fecha | Defecto | Corrección | Commit |
|---|---|---|---|
| 28 nov | El alta por el portal no dejaba entrada en la bitácora (HU-04.1), y la aceptación la exige como primera | `POST /solicitudes` escribe «Solicitud registrada en el portal» antes de clasificar; se ajustaron cuatro pruebas | `8f75944` (#110, #120) |
| 8 nov | En Docker el clasificador caía a reglas porque `ml/` no estaba montado, y el técnico de soporte no veía la pantalla de revisión | Se monta `./ml` en los dos `docker-compose` y se agrega el rol a las rutas de revisión | `693cfe1` (#64) |
| 8 nov | El umbral de confianza aceptaba valores fuera de 0 a 1 | Validación en la configuración | `835b8c7` (#73) |
| 4 nov | El registro no validaba el correo institucional y rechazaba `@alumno.uaemex.mx` | Valida el dominio exacto y acepta ambos dominios institucionales | `32dbba7` (#34) |
| 4 nov | El frontend no interpretaba de forma uniforme los errores del backend | Errores con código y mensajes en español en el frontend | `f58970d` (#38) |
| 4 nov | Los acuerdos de servicio tenían nombres libres y el apartado se llamaba SLA | Nombres predefinidos y apartado «Tickets», como sugirió la docente | `6aac731` (#36) |
| 4 nov | El catálogo (áreas, categorías, especialidades y turnos) aceptaba nombres libres | Lista cerrada de opciones; fuera de ella responde 422 | `7b4c6fc` (#37) |
| 4 nov | La tabla de auditoría (S2-09) podía vaciarse con TRUNCATE y faltaban pruebas de inalterabilidad | Disparador contra TRUNCATE y pruebas de inalterabilidad | `498b76b` (#35) |

# 7. Limitaciones conocidas

Tres criterios no quedan aceptados por completo y se declaran como limitación; ninguno
bloquea el flujo principal. Pasan al Product Backlog v5 como deuda de la primera entrega.

1. **Temporizador de cinco minutos para P1 (tarjeta S5-15, HU-03.3 AC3).** El aviso
   `p1_unassigned` se emite en el momento en que no hay candidatos, no a los cinco
   minutos. El texto del aviso ya dice «lleva cinco minutos», así que conviene programar el
   plazo con el mismo mecanismo del monitor del SLA o corregir el texto.
2. **Aviso al Jefe cuando una solicitud no P1 va a la cola general (HU-03.3 AC2).** La cola
   funciona y está probada; el aviso no existe.
3. **Paginación de la bandeja (tarjeta S5-02, HU-04.6 AC2).** `GET /bandeja` filtra por
   estatus y prioridad, pero no recibe límite ni página, y la tabla no se pagina. El
   listado general `GET /solicitudes` sí pagina (#78).

Otras salvedades:

- El directorio institucional y el correo quedan fuera del alcance escolar (Kanban v3): se
  usan datos de prueba y avisos dentro de la aplicación.
- Las semillas no crean una cuenta con el rol de Jefe del Departamento; en la demostración
  ese papel lo toma la cuenta de administrador.

# 8. Conclusión y firma del equipo

Se propone **aceptar el sistema con observaciones**: 8 de los 11 criterios del Sprint 5
tienen prueba automática completa, el flujo de punta a punta pasa por la API y por la
interfaz en `main`, y las tres limitaciones quedan declaradas. El dictamen final lo
decide el equipo tras la demostración.

- [ ] Aceptado
- [ ] Aceptado con observaciones
- [ ] No aceptado

| Integrante | Fecha | Firma |
|---|---|---|
| Haide Sánchez Gutiérrez | | |
| Laura Valeria Rodríguez Morales | | |
| Jesús Iniesta Valverde | | |
| Emmanuel Bernal Espejel | | |
