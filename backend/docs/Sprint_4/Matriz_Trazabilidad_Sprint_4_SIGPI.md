---
title: "Matriz de trazabilidad historia → código → prueba"
subtitle: "Sprint 4 · RUP: Construcción II · Tarjeta S4-19"
date: "Elaborada a posteriori · 29 de noviembre de 2026 · Datos de main en 8f75944"
lang: es-MX
---

# 1. Propósito

En el Proceso Unificado (RUP), cada requisito debe poder seguirse desde el caso de uso
que lo origina hasta el código que lo implementa y la prueba que lo verifica
(Kruchten, 2003). Esta matriz es ese hilo para las cinco historias del Sprint 4: une
cada criterio de aceptación con su caso de uso y regla de negocio (disciplina de
**Requisitos**), con las decisiones de diseño (**Análisis y diseño**), con los módulos que
lo implementan (**Implementación**) y con las pruebas automáticas que lo comprueban
(**Pruebas**). Scrum aporta la cadencia; la matriz aporta la disciplina de artefactos que
justifica el uso de RUP como modelo de proceso.

**Alcance.** Historias HU-02.1, HU-02.2, HU-04.3, HU-07.1 y HU-07.2, comprometidas en el
Sprint 4 del Tablero Kanban v3, y las tarjetas S4-01 a S4-17. Se agrega HU-02.5 porque
sus tres tarjetas (S5-04 a S5-06) quedaron resueltas en el mismo sprint.

**Cómo se lee.** Las rutas de código son relativas a `backend/app/` (servidor) o a
`frontend/src/` (interfaz). Las pruebas del servidor están en `backend/tests/` y las de la
interfaz junto a su componente (`*.test.tsx`). Los números con `#` son pull requests del
repositorio `Jesus-Iniesta/sigpi`.

**Formatos.** La misma matriz está en hoja de cálculo, como pedía la tarjeta, en
`Trazabilidad_Sprint_4_SIGPI.xlsx` (una fila por criterio, con filtros).

**Estado de la verificación.** Todas las pruebas citadas pasan en la integración continua
de `main` (ejecución 258, commit `8f75944`, 29 de noviembre de 2026: 983 pruebas del
servidor y 364 de la interfaz).

# 2. Resumen por historia

| Historia | Caso de uso · reglas | Tarjetas | Criterios | Con prueba | Estado |
|---|---|---|:-:|:-:|---|
| HU-02.1 Proponer categoría, urgencia e impacto | SCU-02 · RN-05, RN-06 | S4-11, S4-12, S4-13 | 2 | 2 | Cumplida |
| HU-02.2 Revisar y corregir clasificaciones | SCU-02 · RN-06, RN-07 | S4-14, S4-15, S4-16, S4-17 | 2 | 2 | Cumplida |
| HU-04.3 Consultar el estatus y confirmar | SCU-04 · RN-15 | S4-01, S4-02, S4-03 | 2 | 2 | Cumplida |
| HU-07.1 Recibir avisos del ciclo de vida | SCU-07 · RN-09 | S4-04, S4-05, S4-06, S4-07 | 1 | 1 | Cumplida (avisos en la aplicación) |
| HU-07.2 Alertar el riesgo de incumplimiento | SCU-07 · RN-13 | S4-08, S4-09, S4-10 | 1 | 1 | Cumplida (sin correo, por adaptación) |
| HU-02.5 Consultar la cola de revisión | SCU-02 · RN-06 | S5-04, S5-05, S5-06 | 2 | 2 | Cumplida (adelantada) |
| **Total** | | **20 tarjetas** | **10** | **10** | |

Los diez criterios de aceptación tienen al menos una prueba automática en `main`. Las dos
adaptaciones (avisos dentro de la aplicación en lugar de correo) vienen del Tablero
Kanban v3, que sustituyó el correo institucional por avisos internos por tratarse de un
proyecto escolar.

# 3. Matriz detallada

## HU-02.1 · Proponer categoría, urgencia e impacto automáticamente

Actor: técnico de Nivel 1 (ACT-02). Origen: SCU-02, proceso P-01.

| Criterio | Diseño | Implementación | Pruebas | Tarjetas · PR |
|---|---|---|---|---|
| **AC1.** Con confianza igual o mayor al umbral, asigna categoría, urgencia e impacto, calcula la prioridad y pasa a «Clasificada» en menos de 5 s | Clasificador compuesto: Naive Bayes entrenado con `ml/data/` y reglas explícitas como respaldo (`domain/clasificacion.py`) | `integrations/clasificador_client.py`, `services/clasificacion_service.py`, paso de clasificación en `services/solicitud_service.py`, prioridad con `services/prioridad_service.py` | `api/test_alta_clasificada.py::test_un_alta_con_texto_claro_queda_clasificada_con_prioridad_en_menos_de_5s`, `services/test_clasificacion.py::test_cincuenta_predicciones_tardan_menos_de_cinco_segundos`, `test_el_umbral_exacto_clasifica_y_uno_menor_manda_a_revision` | S4-11 (#44), S4-12 (#61, #64), S4-13 (#69, #71) |
| **AC2.** La solicitud muestra la categoría propuesta, su confianza y la versión del modelo | Resultado de clasificación con `confidence` y `model_version` (`models/classification.py`) | `repositories/clasificacion_repository.py`, detalle en `api/routers/seguimiento.py` | `services/test_clasificacion.py::test_resultado_guarda_confianza_y_version_y_confirma`, `api/test_alta_clasificada.py::test_el_detalle_incluye_categoria_propuesta_confianza_y_version` | S4-12 (#61), S4-13 (#69) |

Datos de entrenamiento: `ml/data/dataset_v1.csv` (120 ejemplos, S4-11) verificado por
`tests/test_dataset_clasificador.py` (16 pruebas de balance, niveles y unicidad).
Respaldo ante fallas del motor: `test_si_el_modelo_falla_al_predecir_usa_reglas` y
`test_si_el_clasificador_falla_el_alta_responde_201_y_queda_registrada`.

## HU-02.2 · Revisar y corregir clasificaciones de baja confianza

Actor: técnico de Nivel 1 (ACT-02). Origen: SCU-02, proceso P-01.

| Criterio | Diseño | Implementación | Pruebas | Tarjetas · PR |
|---|---|---|---|---|
| **AC1.** Con confianza menor al umbral configurado (0.75 por defecto), la solicitud se encola en revisión antes de continuar | Estado «Por revisar» en `domain/estados.py`; umbral validado entre 0 y 1 | `core/config.py` (`classification_confidence_threshold`), `services/revision_service.py`, `repositories/revision_repository.py` | `api/test_revision.py::test_confianza_0_60_queda_por_revisar_y_aparece_en_la_cola`, `test_confianza_0_90_no_aparece_en_la_cola`, `test_cambiar_umbral_cambia_la_decision`, `services/test_umbral_confianza.py` (6 pruebas) | S4-14 (#59, #73) |
| **AC2.** Al modificar categoría, urgencia o impacto se exige justificación, se recalcula la prioridad y se guarda la corrección para el reentrenamiento | La prioridad la decide siempre la matriz (RN-05), nunca el cliente | `api/routers/revision.py` (`POST /revision/{id}/correccion`), `repositories/correccion_repository.py`, `ml/etl/exportar_correcciones.py`; interfaz `features/clasificacion/pages/RevisionPage.tsx` | `api/test_revision.py::test_correccion_exige_justificacion`, `test_correccion_recalcula_prioridad_saca_de_cola_y_deja_rastro`, `test_correccion_exportada_formato_reentrenamiento`, `api/test_correccion.py` (19 pruebas), `RevisionPage.test.tsx` («exige la justificación y no envía nada sin ella») | S4-15 (#43), S4-16 (#68), S4-17 (#76) |

## HU-04.3 · Consultar el estatus y confirmar la solución

Actor: usuario solicitante (ACT-01). Origen: SCU-04, proceso P-02.

| Criterio | Diseño | Implementación | Pruebas | Tarjetas · PR |
|---|---|---|---|---|
| **AC1.** Al consultar por folio se ven estatus, prioridad, fecha compromiso y el resumen de la bitácora | La persona solo ve sus folios; un folio ajeno responde 404 idéntico al inexistente | `api/routers/mis_solicitudes.py` (`GET /mis-solicitudes/{folio}`), `schemas/mis_solicitudes.py`; interfaz `features/solicitudes/pages/MiSolicitudPage.tsx` | `api/test_mis_solicitudes.py::test_el_solicitante_consulta_su_folio_con_estatus_prioridad_fecha_compromiso_y_bitacora`, `test_el_404_del_folio_ajeno_es_identico_al_del_inexistente`, `api/test_consulta_folio.py::test_la_otra_persona_solo_ve_sus_propios_folios`, `MiSolicitudPage.test.tsx` | S4-01 (#60), S4-02 (#65) |
| **AC2.** Si la solicitud está «Resuelta» y se confirma, se cierra con estatus «Cerrada» | Transición Resuelta → Cerrada en `domain/estados.py` | `POST /mis-solicitudes/{folio}/confirmar`, `services/seguimiento_service.py` | `api/test_mis_solicitudes.py::test_confirmar_una_solicitud_resuelta_propia_la_cierra_y_lo_guarda`, `api/test_consulta_folio.py::test_ciclo_completo_alta_iniciar_resolver_consultar_y_confirmar_cierra_la_solicitud`, `test_confirmar_fuera_del_estado_resuelta_responde_422_y_no_modifica` | S4-01 (#60), S4-03 (#66, #70) |

## HU-07.1 · Recibir avisos del ciclo de vida

Actor: usuario solicitante (ACT-01). Origen: SCU-07, procesos P-01 y P-02.

| Criterio | Diseño | Implementación | Pruebas | Tarjetas · PR |
|---|---|---|---|---|
| **AC1.** Ante un evento notificable, se entrega el aviso con folio, categoría, prioridad, técnico y fecha compromiso a los destinatarios según evento y rol, en menos de un minuto, y queda en el historial | Catálogo de eventos con plantilla, importancia y regla de destinatarios (`domain/eventos.py`, `templates/avisos/plantillas.py`). El aviso se escribe en la misma transacción que el cambio de estatus | `services/notificacion_service.py`, `repositories/notificacion_repository.py`, `api/routers/notificaciones.py`; interfaz `features/notificaciones/components/CampanaAvisos.tsx` con consulta cada 30 s (`use-avisos.ts`) | `api/test_notificaciones.py::test_un_evento_guarda_un_aviso_por_destinatario_con_los_datos_de_la_historia`, `test_eventos.py::test_destinatarios_por_evento`, `api/test_avisos_ciclo_de_vida.py::test_registrar_resolver_y_confirmar_generan_sus_avisos`, `services/test_notificacion.py::test_el_aviso_y_el_cambio_de_estatus_se_confirman_juntos`, `CampanaAvisos.test.tsx` («consulta el contador de forma periódica (en menos de un minuto)») | S4-04 (#58), S4-05 (#42), S4-06 (#45), S4-07 (#74) |

Adaptación: el criterio original incluye el correo institucional. El Tablero Kanban v3 lo
sustituye por avisos dentro de la aplicación (campana con contador).

## HU-07.2 · Alertar el riesgo de incumplimiento

Actor: técnico de soporte (ACT-02 · ACT-03). Origen: SCU-07, proceso P-03.

| Criterio | Diseño | Implementación | Pruebas | Tarjetas · PR |
|---|---|---|---|---|
| **AC1.** Al llegar al 80 % del tiempo comprometido se emite una alerta de alta importancia al técnico y al Jefe con desviación máxima de un minuto | Tarea periódica cada 30 s (`sla_monitor_interval_seconds`) que descuenta el tiempo en espera; cada solicitud se alerta una sola vez | `services/sla_monitor_service.py`, arranque en `main.py` (`lifespan`), `NotificacionService.alerta_riesgo` | `services/test_sla_monitor.py::test_al_79_por_ciento_no_se_detecta`, `test_al_80_por_ciento_se_detecta`, `test_el_tiempo_en_espera_no_cuenta`, `services/test_alerta_riesgo.py::test_al_cruzar_el_80_avisa_al_tecnico_y_a_cada_jefe_activo`, `test_la_alerta_se_emite_una_sola_vez` | S4-08 (#62), S4-09 (#67), S4-10 (#72) |

Adaptación: la alerta se entrega en la aplicación, no por correo (Tablero Kanban v3).

## HU-02.5 · Consultar la cola de revisión de clasificaciones (adelantada)

| Criterio | Implementación | Pruebas | PR |
|---|---|---|---|
| **AC1.** La cola muestra las solicitudes por revisar, por antigüedad y con su categoría propuesta | `api/routers/revision.py` (`GET /revision/cola`) | `api/test_revision_cola.py::test_cola_devuelve_solo_por_revisar_de_la_mas_antigua_a_la_mas_reciente` | #59 |
| **AC2.** Sin pendientes, la vista informa que no hay nada por revisar | `features/clasificacion/pages/RevisionPage.tsx` | `RevisionPage.test.tsx` («muestra un mensaje cuando no hay nada por revisar») | #43 |

# 4. Trazabilidad inversa: del código a la historia

Sirve para saber qué historia se afecta si cambia un módulo.

| Módulo | Historias |
|---|---|
| `domain/clasificacion.py`, `integrations/clasificador_client.py`, `services/clasificacion_service.py` | HU-02.1 |
| `services/revision_service.py`, `repositories/revision_repository.py`, `repositories/correccion_repository.py`, `api/routers/revision.py` | HU-02.2, HU-02.5 |
| `services/solicitud_service.py` (paso de clasificación) | HU-01.1, HU-02.1, HU-02.2 |
| `api/routers/mis_solicitudes.py`, `features/solicitudes/` | HU-04.3 |
| `domain/eventos.py`, `templates/avisos/`, `services/notificacion_service.py`, `features/notificaciones/` | HU-07.1, HU-07.2 |
| `services/sla_monitor_service.py`, `main.py` (`lifespan`) | HU-07.2 |
| `ml/data/`, `ml/etl/` | HU-02.1, HU-02.2 (reentrenamiento) |

# 5. Huecos y riesgos detectados al trazar

1. **Etiqueta equivocada en un commit.** `11ea994` dice «S4-04» pero implementa el cierre por
   confirmación (S4-03). La matriz lo asigna a S4-03.
2. **Matriz entregada a posteriori.** La tarjeta S4-19 pedía `Trazabilidad.xlsx` durante el
   sprint. No se hizo entonces; este documento la reconstruye a partir del repositorio.
3. **Cobertura por criterio, no por línea.** La matriz garantiza que cada criterio tiene una
   prueba, pero no mide cuánto código ejercita. Ese dato está en
   `docs/pruebas/cobertura.md` y en la retrospectiva del proyecto (S5-23).

# Referencias

Equipo SIGPI. (2026a). *Historias de usuario SIGPI: Versión 3* [Documento del proyecto].
Facultad de Ingeniería, UAEM.

Equipo SIGPI. (2026b). *Tablero Kanban del Proyecto: Versión 3* [Documento del proyecto].
Facultad de Ingeniería, UAEM.

Kruchten, P. (2003). *The Rational Unified Process: An introduction* (3.ª ed.).
Addison-Wesley.
