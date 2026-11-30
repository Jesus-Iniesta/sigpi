---
title: "Product Backlog v5"
subtitle: "Estado del backlog al cierre de la primera entrega · Tarjeta S5-24"
date: "29 de noviembre de 2026 · Datos de main en 8f75944"
lang: es-MX
---

# 1. Propósito

Esta versión del Product Backlog cierra la primera entrega de SIGPI y deja ordenado lo que
sigue. Responde a la tarjeta S5-24 del Tablero Kanban v3: documentar qué historias de las
entregas 2 y 3 quedan pendientes y con qué prioridad.

Cambios respecto del backlog del Tablero Kanban v3 (sección 9):

1. Las 18 historias «Debe» de la primera entrega quedan entregadas; tres criterios pasan
   como **deuda** con prioridad alta (sección 3).
2. Siete historias del backlog posterior ya tienen **avance** porque el equipo adelantó
   trabajo durante el Sprint 5 (indicadores, administración del clasificador y
   reasignación manual) o porque el modelo de datos ya las contempla.
3. Se propone un **orden de entrega** para la entrega 2 basado en el valor, el avance y las
   dependencias (sección 5).

Prioridad con el método MoSCoW, como en las Historias de usuario v3: **Debe**, **Debería**,
**Podría**.

# 2. Primera entrega: historias «Debe»

| Historia | Título | Sprint | Estado |
|---|---|:-:|---|
| HU-01.1 | Registrar una solicitud desde el portal | 1 a 3 | Entregada |
| HU-01.3 | Registrar una solicitud por teléfono o en persona | 3 | Entregada |
| HU-02.1 | Proponer categoría, urgencia e impacto | 4 y 5 | Entregada |
| HU-02.2 | Revisar y corregir clasificaciones de baja confianza | 4 | Entregada |
| HU-02.3 | Calcular la prioridad con la matriz urgencia-impacto | 1 y 3 | Entregada |
| HU-02.5 | Consultar la cola de revisión | 4 | Entregada |
| HU-03.1 | Proponer al técnico idóneo | 5 | Entregada |
| HU-03.3 | Garantizar la asignación de solicitudes críticas | 5 | Entregada con deuda (D-01, D-02) |
| HU-04.1 | Registrar el avance en una bitácora única | 2, 3 y 5 | Entregada |
| HU-04.2 | Suspender el reloj del SLA por causas ajenas | 3 y 5 | Entregada |
| HU-04.3 | Consultar el estatus y confirmar la solución | 4 | Entregada |
| HU-04.6 | Consultar la bandeja de solicitudes asignadas | 5 | Entregada con deuda (D-03) |
| HU-07.1 | Recibir avisos del ciclo de vida | 4 | Entregada (avisos en la aplicación) |
| HU-07.2 | Alertar el riesgo de incumplimiento | 4 | Entregada (avisos en la aplicación) |
| HU-08.1 | Definir y versionar los acuerdos de nivel de servicio | 1 y 2 | Entregada |
| HU-10.1 | Administrar cuentas y roles | 1 y 2 | Entregada |
| HU-10.3 | Auditar las acciones de administración | 2 y 5 | Entregada (pantalla de consulta en #108) |
| HU-11.1 | Mantener el catálogo de técnicos y áreas | 1 y 2 | Entregada |

El detalle de la verificación está en el Registro de aceptación (S5-21) y en la Matriz de
trazabilidad del Sprint 4 (S4-19).

# 3. Deuda de la primera entrega

| ID | Historia y criterio | Qué falta | Prioridad | Tamaño |
|---|---|---|---|:-:|
| D-01 | HU-03.3 AC3 (tarjeta S5-15) | Programar el aviso al Jefe cuando una P1 lleva cinco minutos sin asignar. Puede reutilizar el bucle del monitor del SLA (`sla_monitor_service.py`) | Debe | S |
| D-02 | HU-03.3 AC2 | Avisar al Jefe cuando una solicitud no P1 queda en la cola general (hoy solo se registra en el log) y agregar su evento al catálogo | Debe | S |
| D-03 | HU-04.6 AC2 (tarjeta S5-02) | Paginar `GET /bandeja` (límite y página) y la tabla «Mi bandeja», conservando el orden | Debe | S |

# 4. Backlog posterior (entregas 2 y 3)

Las 23 historias «Debería» y «Podría» del Tablero Kanban v3. La columna «Avance» indica lo
que ya existe en `main`; «Servicio externo» señala las que dependen de algo fuera del
alcance del equipo.

| Historia | Título | Prioridad | Entrega | Actividades | Avance en `main` | Servicio externo |
|---|---|---|:-:|:-:|---|---|
| HU-01.2 | Indicar el equipo afectado y adjuntar evidencia | Debería | 2 | 4 | Tabla de inventario en el modelo de datos; sin servicio ni interfaz | — |
| HU-01.4 | Evitar solicitudes duplicadas | Debería | 2 | 4 | Pendiente | — |
| HU-01.5 | Registrar una solicitud correctiva durante un mantenimiento | Debería | 2 | 4 | Tablas de mantenimiento en el modelo; sin servicio | — |
| HU-02.4 | Continuar el servicio si el motor no responde | Debería | 2 | 3 | **Parcial.** Si el modelo falla se usan las reglas, y si todo falla el alta se guarda «Registrada». Falta el estado «pendiente de clasificación manual» y el aviso al administrador | — |
| HU-03.2 | Sustituir manualmente al técnico propuesto | Debería | 2 | 3 | **Parcial.** La asignación manual existe (`POST /asignaciones/{id}`, #82 y #85) y queda en la bitácora. Falta la justificación obligatoria y el aviso al técnico anterior | — |
| HU-04.4 | Reabrir una solicitud dentro del plazo | Debería | 2 | 3 | Pendiente | — |
| HU-04.5 | Cerrar automáticamente las solicitudes sin respuesta | Debería | 2 | 2 | **Base.** El estado «Cerrada sin verificar» existe; falta la tarea que cierre a los tres días hábiles. El técnico ya puede cerrar en nombre del solicitante (#117) | — |
| HU-05.1 | Solicitar un escalamiento con evidencia | Debería | 2 | 4 | Pendiente | — |
| HU-05.2 | Autorizar o rechazar el escalamiento | Debería | 2 | 4 | Pendiente | Registro ante la DTIC Central o el proveedor (1 actividad) |
| HU-05.4 | Recibir la solicitud escalada con su historial | Debería | 2 | 2 | Pendiente | — |
| HU-06.1 | Buscar soluciones antes de diagnosticar | Debería | 2 | 4 | Tabla de conocimiento en el modelo; sin servicio | — |
| HU-06.2 | Documentar una solución nueva | Debería | 2 | 4 | Tabla de conocimiento en el modelo; sin servicio | — |
| HU-07.3 | No perder avisos si falla el correo | Debería | 2 | 2 | No aplica mientras no haya correo: todos los avisos ya son internos | Servicio de correo (2 actividades) |
| HU-09.1 | Ver los indicadores del servicio | Debería | 2 | 4 | **Parcial.** Pantalla con volumen, cumplimiento del SLA, tiempos medios y serie diaria por periodo (#83, #88). Falta la exactitud del clasificador y la meta de cumplimiento en la serie | — |
| HU-09.2 | Exportar los indicadores | Debería | 2 | 3 | **Parcial.** Exportación a CSV (#83). Falta el PDF con la identidad gráfica institucional | — |
| HU-10.2 | Proteger la continuidad de la administración | Debería | 2 | 3 | Pendiente | — |
| HU-11.2 | Evitar categorías sin cobertura | Debería | 2 | 2 | Pendiente | — |
| HU-11.3 | Mantener el inventario de activos y el calendario de mantenimiento | Debería | 2 | 5 | Tablas en el modelo; sin servicio | Repositorio patrimonial (1 actividad) |
| HU-11.4 | Actualizar la ficha del activo y emitir el acta | Debería | 2 | 4 | Pendiente | — |
| HU-05.3 | Escalar automáticamente solicitudes críticas sin respuesta | Podría | 3 | 2 | Pendiente | — |
| HU-06.3 | Consultar artículos de autoayuda | Podría | 3 | 3 | Pendiente | — |
| HU-12.1 | Supervisar la exactitud del clasificador | Podría | 3 | 3 | **Parcial.** La pantalla del clasificador muestra la exactitud global de la versión vigente, las correcciones pendientes y la proporción por revisar (#84, #86). Falta la exactitud por categoría y la evolución por versión | — |
| HU-12.2 | Reentrenar el modelo con las solicitudes verificadas | Podría | 3 | 4 | **Parcial.** Reentrena con las correcciones y conserva la versión vigente si la nueva no mejora (AC1 y AC2, #84). Falta impedirlo cuando una categoría no tiene el mínimo de ejemplos (AC3) | — |

Totales: 23 historias (19 «Debería» y 4 «Podría»), 76 actividades. Seis tienen avance
parcial (HU-02.4, HU-03.2, HU-09.1, HU-09.2, HU-12.1 y HU-12.2) y una tiene la base en el
modelo (HU-04.5).

# 5. Orden propuesto para la entrega 2

El orden prioriza la deuda, luego lo que está a medias (menos esfuerzo para cerrar una
historia completa), y después las historias que más reducen el trabajo manual del
Departamento.

| Orden | Elementos | Motivo |
|:-:|---|---|
| 1 | D-01, D-02, D-03 | Cierran criterios «Debe» ya comprometidos |
| 2 | HU-03.2, HU-02.4, HU-04.5 | Están a medias y completan el ciclo de vida de la solicitud |
| 3 | HU-09.1, HU-09.2 | El Jefe ya usa los indicadores; falta la meta, la exactitud y el PDF |
| 4 | HU-04.4, HU-01.4, HU-10.2, HU-11.2 | Reglas pequeñas que evitan errores de operación |
| 5 | HU-05.1, HU-05.2, HU-05.4 | Escalamiento completo; HU-05.2 depende de un registro externo que puede simularse |
| 6 | HU-06.1, HU-06.2 | Base de conocimiento; habilita HU-06.3 en la entrega 3 |
| 7 | HU-11.3, HU-11.4, HU-01.2, HU-01.5 | Inventario y mantenimiento; dependen del repositorio patrimonial |
| — | HU-07.3 | Solo si se integra el correo institucional |

Entrega 3 («Podría»): HU-12.1 y HU-12.2 (casi listas), HU-05.3 y HU-06.3.

# Referencias

Equipo SIGPI. (2026a). *Historias de usuario SIGPI: Versión 3* [Documento del proyecto].
Facultad de Ingeniería, UAEM.

Equipo SIGPI. (2026b). *Tablero Kanban del Proyecto: Versión 3* [Documento del proyecto].
Facultad de Ingeniería, UAEM.
