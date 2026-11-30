---
title: "Guía de la IA para programadores"
subtitle: "Cómo funciona, dónde se usa y cómo se modifica el clasificador automático de solicitudes · Entrega final"
ver: "Versión 1.0 · Código de la rama main en b58289e · Python puro, sin bibliotecas de aprendizaje automático"
date: "30 de noviembre de 2026"
toc: "2"
saltos: "no"
---

# 1. Qué es la IA en SIGPI

La única pieza de inteligencia artificial de SIGPI es el **clasificador automático de
solicitudes** (HU-02.1 y HU-02.2). Cuando alguien registra una solicitud, el clasificador
lee el título y la descripción y propone tres etiquetas:

- **Categoría**: Hardware, Software, Redes o Cuentas y accesos.
- **Urgencia**: 1, 2 o 3.
- **Impacto**: 1, 2 o 3.

Junto con la propuesta entrega una **confianza** entre 0 y 1. Si la confianza alcanza el
umbral (0.75 por omisión), la propuesta se aplica sola; si no, una persona la revisa. Lo que
esa persona corrige se guarda y sirve para reentrenar el modelo desde la pantalla del
administrador.

Conviene tener claro desde el principio lo que **no** hace la IA:

| Decisión | Quién la toma | Dónde está |
|---|---|---|
| Categoría, urgencia e impacto | **Clasificador** (modelo o reglas) o la persona revisora | `integrations/clasificador_client.py`, `services/revision_service.py` |
| Prioridad P1 a P4 | Matriz fija urgencia × impacto (RN-05) | `domain/priority.py`, `services/prioridad_service.py` |
| Técnico asignado | Reglas de puntaje: especialidad, turno y carga | `domain/asignacion.py`, `services/asignacion_service.py` |
| Plazos y alertas del SLA | Versión vigente del acuerdo y monitor | `services/sla_service.py`, `services/sla_monitor.py` |

El clasificador **no usa modelos de lenguaje ni servicios externos**: no hay llamadas a APIs
de terceros, no se envía el texto de las solicitudes fuera del servidor y no hay costo por
uso. Está escrito en Python puro, sin scikit-learn ni otras bibliotecas, para que funcione
igual en Docker, en la CI y con Python 3.14 (riesgo RR-06). El entrenamiento con 260
ejemplos tarda unos 5 ms y cada predicción, menos de 0.1 ms.

# 2. Mapa del código

| Archivo | Qué hace |
|---|---|
| `backend/app/integrations/clasificador_client.py` | El clasificador: normalización y tokenización, reglas (`reglas-v1`), Naive Bayes (`nb-v1`), compuesto con caída a reglas, validación cruzada y serialización |
| `backend/app/domain/clasificacion.py` | Regla pura RN-06: `requiere_revision(confianza, umbral)` |
| `backend/app/services/clasificacion_service.py` | Elige el modelo vigente, clasifica una solicitud, guarda el resultado y lee el umbral vigente |
| `backend/app/services/solicitud_service.py` | Llama al clasificador en el alta (`_clasificar`) y decide el estatus |
| `backend/app/services/revision_service.py` | Cola «Por revisar» y corrección de una clasificación |
| `backend/app/services/clasificador_admin_service.py` | Estado del modelo, cambio de umbral y reentrenamiento (S5-06) |
| `backend/app/api/routers/clasificador.py` | `GET /clasificador/estado`, `PUT /clasificador/umbral`, `POST /clasificador/reentrenar` |
| `backend/app/api/routers/revision.py` | `GET /revision/cola`, `POST /revision/{result_id}/correccion` |
| `backend/app/models/classification.py` | Tablas `model_versions`, `classification_results`, `classification_corrections` y `classifier_models` |
| `backend/app/repositories/correccion_repository.py` | Correcciones y ejemplos para reentrenar |
| `backend/app/repositories/clasificador_admin_repository.py` | Ajustes (`app_settings`), modelos guardados e indicadores |
| `ml/etl/ejemplos_equipo.py` y `ml/etl/build_dataset.py` | Ejemplos escritos por el equipo y generador de `dataset_v1.csv` |
| `ml/etl/exportar_correcciones.py` | Exporta las correcciones de la base a un CSV con las columnas del dataset |
| `ml/data/dataset_v1.csv`, `ml/data/dataset_v2.csv` | Conjuntos de datos etiquetados (120 y 260 ejemplos) |
| `frontend/src/features/clasificacion/` | Pantalla «Revisión» (cola y corrección) |
| `frontend/src/features/clasificador/` | Pantalla «Clasificador» del administrador |

# 3. Recorrido de una solicitud

![Clasificación durante el alta de una solicitud](img/diag-ia-alta.png){.largo}

El alta, por el portal (`create_request`) o asistida por un técnico
(`create_assisted_request`), sigue estos pasos dentro de `SolicitudService`:

1. **Se registra la solicitud** con estatus «Registrada».
2. **`_clasificar`** abre un punto de guardado (`begin_nested`) y llama a
   `ClasificacionService.clasificar(request, confirmar=False)`.
3. **Se elige el clasificador vigente** (`clasificador_vigente`): el modelo activo de
   `classifier_models` si el administrador ya reentrenó alguno; si no, el modelo base
   `nb-v1`, que se entrena una vez por proceso al primer uso (`obtener_clasificador`, con
   `lru_cache`).
4. **Se predice** sobre `texto_de(request)`, que es `"{título}. {descripción}"`.
5. **Se guarda** una fila en `classification_results` con la categoría, la urgencia, el
   impacto, la confianza (4 decimales), la fuente (`model` o `rules`) y la versión del
   modelo en `model_versions`.
6. **Se decide el estatus** con `decidir_estatus(resultado, umbral_vigente)`:
   - Confianza **mayor o igual** que el umbral: «Clasificada». Se aplican la categoría, la
     urgencia y el impacto, se recalcula la prioridad con la matriz y se asigna la versión
     vigente del SLA.
   - Confianza **menor** que el umbral: «Por revisar». Solo se guarda la confianza; la
     categoría y los niveles propuestos no se aplican a la solicitud.
7. **Se anota en la bitácora** la acción «Clasificación automática» con una nota como
   «Confianza 93%, modelo nb-v2: se aplicó la clasificación propuesta».
8. **Se confirma todo junto** (`_confirmar_alta`): la solicitud, su clasificación y el aviso
   de alta.
9. Si quedó **P1**, se intenta la asignación automática (S5-03).

Dos detalles importantes:

- **El alta nunca falla por el clasificador.** Si algo falla dentro del punto de guardado,
  se deshace solo la clasificación, la solicitud queda «Registrada» y se escribe el evento
  `clasificacion_fallida` en el log.
- **En el registro asistido** (`conservar_niveles=True`) se respetan la urgencia y el impacto
  que capturó el técnico; el clasificador solo completa los que falten. La categoría sí se
  toma del clasificador.

El resultado se muestra después en el detalle de la solicitud
(`GET /solicitudes/{id}`, campo `classification_confidence`) y en la cola de revisión.

# 4. Cómo funciona el modelo

## 4.1 Preparación del texto

Antes de entrenar o predecir, el texto pasa por `tokenizar`:

1. Minúsculas y sin acentos (`normalizar`): «Contraseña» se vuelve «contrasena».
2. Se separa en palabras de letras y números (`[a-z0-9]+`).
3. Se descartan las palabras de una letra y las palabras vacías del español
   (`PALABRAS_VACIAS`: «de», «la», «que», «para»…).

```text
«No puedo entrar al Moodle, la contraseña ya no sirve desde hoy»
→ ['no', 'puedo', 'entrar', 'moodle', 'contrasena', 'no', 'sirve', 'hoy']
```

«no» se conserva a propósito porque distingue frases como «no enciende». No hay
lematización: «impresora» e «impresoras» son palabras distintas para el modelo.

## 4.2 Naive Bayes multinomial (nb-v1)

`_NaiveBayes` es un clasificador de bolsa de palabras con suavizado de Laplace. Para cada
clase *c* calcula, en logaritmos para no perder precisión:

```text
puntaje(c) = log P(c) + Σ log P(palabra | c)     (solo palabras del vocabulario)

P(c)            = ejemplos de la clase c / total de ejemplos
P(palabra | c)  = (veces que aparece en c + 1) / (palabras en c + tamaño del vocabulario)
```

Los puntajes se convierten en probabilidades con *softmax* (`posteriores`) y gana la clase
con la probabilidad más alta. Las palabras que nunca aparecieron en el entrenamiento se
ignoran.

`ClasificadorBayes` entrena **tres modelos independientes** con la misma bolsa de palabras:
uno para la categoría, otro para la urgencia y otro para el impacto.

<div class="nota">

**La confianza es solo la de la categoría.** `Prediccion.confianza` es la probabilidad
posterior de la categoría elegida. Las probabilidades de la urgencia y del impacto se
calculan pero no se usan para decidir la revisión: una urgencia equivocada con una
categoría segura pasa sin revisión.

</div>

Ejemplo real con el modelo entrenado con `dataset_v2.csv`:

| Texto | Categoría (confianza) | Urgencia | Impacto |
|---|---|:-:|:-:|
| No tengo internet en el laboratorio de cómputo 3, ningún equipo navega | Redes (93 %) | 3 | 1 |
| Olvidé mi contraseña del correo institucional | Cuentas y accesos (99.7 %) | 1 | 1 |
| La impresora de la coordinación no imprime | Hardware (46 %) → «Por revisar» | 2 | 2 |

## 4.3 Clasificador de reglas (reglas-v1)

`ClasificadorReglas` no necesita datos. Cuenta cuántas frases clave de cada categoría
aparecen en el texto (`_PALABRAS_CATEGORIA`); una frase coincide si está al inicio de una
palabra, así «impresor» cubre «impresora» e «impresoras». Gana la categoría con más
coincidencias y, con empate, la primera de `CATEGORIAS`. La confianza es
`(aciertos de la ganadora + 1) / (aciertos totales + 4)`, por lo que sin coincidencias vale
0.25 y la solicitud siempre va a revisión.

La urgencia y el impacto se deciden con listas de señales, en este orden:

| Nivel | Urgencia | Impacto |
|---|---|---|
| 1 | Hay una señal baja («no es urgente», «cuando puedan», «sugerencia»…). Se revisa primero porque «no es urgente» contiene «urgente» | Ninguna señal |
| 3 | Hay una señal alta («no enciende», «examen», «hoy», «no funciona»…) | Señal alta («toda la facultad», «plataforma», «institucional»…) |
| 2 | Ninguna de las anteriores | Señal media («laboratorio», «aula», «oficina»…) |

## 4.4 Clasificador compuesto y versiones

`ClasificadorCompuesto` envuelve a los dos anteriores: usa el modelo `nb-v1` y, si el CSV no
existe o no se puede leer al arrancar, o si una predicción lanza una excepción, usa las
reglas. El resultado guarda la fuente (`model` o `rules`) y la versión que realmente
respondió.

| Versión | De dónde sale | Dónde vive |
|---|---|---|
| `reglas-v1` | Listas de frases en el código | Código |
| `nb-v1` | Se entrena al arrancar con el CSV de `CLASSIFIER_DATASET_PATH` (por omisión `dataset_v1.csv`) | Memoria del proceso |
| `nb-v2`, `nb-v3`… | Reentrenamiento desde la pantalla del administrador | Tabla `classifier_models` (parámetros en JSON) |

Los modelos reentrenados **no tienen caída a reglas**: si uno fallara al predecir, la
excepción la atrapa `_clasificar` y la solicitud queda «Registrada».

# 5. Datos de entrenamiento

## 5.1 Conjuntos de datos

No existe un histórico real de incidencias del Departamento (riesgo RT-01), así que los
ejemplos los redactó el equipo con el vocabulario del DTIC, balanceados por categoría.

| Archivo | Ejemplos | Por categoría | Cómo se genera |
|---|:-:|:-:|---|
| `ml/data/dataset_v1.csv` | 120 | 30 | `python -m ml.etl.build_dataset` a partir de `ml/etl/ejemplos_equipo.py` (S4-11) |
| `ml/data/dataset_v2.csv` | 260 | 65 | Las 120 filas de v1 sin cambios más 140 escritas directamente en el CSV (S5-07, #81) |

Columnas: `id`, `text`, `category`, `urgency`, `impact`, `source`. La prioridad no se
etiqueta: se calcula con la matriz. El criterio para etiquetar urgencia e impacto está en
`ml/README.md`:

| Nivel | Urgencia | Impacto |
|:-:|---|---|
| 3 | No se puede trabajar o dar clase ahora, o hay un plazo de horas | Muchas personas o un servicio general (edificio, facultad, plataforma) |
| 2 | El trabajo sigue degradado o con una solución provisional; plazo de días | Un grupo u oficina (laboratorio, aula, área) |
| 1 | Molestia o mejora sin plazo | Una sola persona |

Las pruebas `tests/test_dataset_clasificador.py` y `tests/test_dataset_v2.py` fallan si el
CSV de v1 no coincide con los ejemplos, si hay filas vacías o repetidas, si las categorías
no están balanceadas o si v2 no contiene íntegro a v1.

## 5.2 Qué dataset usa cada modelo

Este es el punto que más confunde:

- El **modelo base `nb-v1`** se entrena con el CSV de `CLASSIFIER_DATASET_PATH`, que por
  omisión sigue siendo **`dataset_v1.csv`**.
- El **reentrenamiento** usa siempre el `dataset_vN.csv` de N más alta que haya en `ml/data`
  (`ruta_dataset_mas_reciente`), hoy `dataset_v2.csv`, **más** las correcciones de la base.

Por eso, en una instalación nueva, el modelo vigente es el de 120 ejemplos hasta que el
administrador pulse «Reentrenar» por primera vez; ese primer reentrenamiento crea `nb-v2`
con los 260 ejemplos y lo activa porque mejora la exactitud.

# 6. Cómo se mide

## 6.1 Validación cruzada

`validacion_cruzada(ejemplos, k=5)` divide los ejemplos en 5 partes **estratificadas por
categoría y deterministas** (`particiones`: el i-ésimo ejemplo de cada categoría va a la
parte `i % 5`), entrena con 4 partes, prueba con la quinta y repite. No usa azar, así que el
mismo dataset siempre da la misma exactitud. La que se guarda y se compara es la de la
**categoría**.

| Etiqueta | Dataset v1 (120) | Dataset v2 (260) |
|---|:-:|:-:|
| Categoría | 51.7 % | 67.7 % |
| Urgencia | 64.2 % | 68.1 % |
| Impacto | 66.7 % | 71.2 % |

## 6.2 Dónde se equivoca

Matriz de confusión de la categoría con `dataset_v2.csv` (validación cruzada, filas = real,
columnas = predicha):

| Real / predicha | Hardware | Software | Redes | Cuentas |
|---|:-:|:-:|:-:|:-:|
| Hardware | **32** | 7 | 17 | 9 |
| Software | 7 | **35** | 6 | 17 |
| Redes | 5 | 5 | **52** | 3 |
| Cuentas y accesos | 1 | 5 | 2 | **57** |

Redes y Cuentas y accesos se reconocen bien. Hardware se confunde sobre todo con Redes, y
Software con Cuentas y accesos: comparten vocabulario como «laboratorio», «computadora» o
«sistema» (esta última aparece en 11 ejemplos de Software y 14 de Cuentas y accesos). Más
ejemplos de esas fronteras son lo que más mejoraría el modelo.

## 6.3 Efecto del umbral

Con las mismas predicciones de la validación cruzada, este es el efecto de cada umbral:

| Umbral | v1: va a revisión | v1: exactitud de lo aceptado | v2: va a revisión | v2: exactitud de lo aceptado |
|:-:|:-:|:-:|:-:|:-:|
| 0.50 | 38.3 % | 62.2 % | 24.2 % | 75.6 % |
| 0.60 | 59.2 % | 73.5 % | 39.6 % | 79.6 % |
| 0.75 | 78.3 % | 80.8 % | 58.1 % | 84.4 % |
| 0.90 | 94.2 % | 85.7 % | 82.3 % | 95.7 % |

Subir el umbral hace más confiable lo que se acepta solo, a cambio de mandar más trabajo a
la cola de revisión. Con el modelo base de v1 y el umbral de 0.75, casi 4 de cada 5
solicitudes pasan por una persona; con v2, poco más de la mitad.

# 7. Umbral y revisión humana

## 7.1 El umbral (RN-06)

`requiere_revision(confianza, umbral)` devuelve `True` solo si la confianza es
**estrictamente menor** que el umbral; con la confianza igual al umbral se acepta.

El umbral vigente se lee en cada alta (`umbral_vigente`), en este orden:

1. La fila `classification_confidence_threshold` de `app_settings`, que escribe el
   administrador con `PUT /clasificador/umbral` (entre 0.50 y 0.95).
2. Si no hay fila, `CLASSIFICATION_CONFIDENCE_THRESHOLD` del entorno (por omisión 0.75,
   entre 0 y 1).

Cambiarlo no requiere reiniciar y queda en la auditoría como
`clasificador.umbral_actualizado` con el valor anterior y el nuevo.

## 7.2 La cola de revisión

Las solicitudes «Por revisar» aparecen en la pantalla **Revisión**
(`/clasificacion/revision`) para administrador, gestor de servicios, clasificador y agente
de soporte (permiso `classification.review`). Cada tarjeta muestra la propuesta, su
confianza y la versión del modelo.

![Pantalla de revisión de clasificaciones](img/tec-09-revision.png){.medio}

Al corregir (`POST /revision/{result_id}/correccion`) la persona elige categoría, urgencia e
impacto y escribe una justificación de al menos 10 caracteres. En una sola transacción:

- se aplican las etiquetas y se recalcula la prioridad;
- la solicitud pasa a «Clasificada» y toma la versión vigente del SLA;
- se guarda una fila en `classification_corrections`, que después alimenta el
  reentrenamiento;
- se anota «Clasificación corregida» en la bitácora y `clasificacion.corregida` en la
  auditoría.

Un resultado solo se corrige una vez; un segundo intento responde 409.

# 8. Reentrenamiento y versiones

![Ciclo de aprendizaje del clasificador](img/diag-ia-ciclo.png){.alto}

`ClasificadorAdminService.reentrenar` hace lo siguiente:

1. Carga el `dataset_vN.csv` más reciente.
2. Le suma las correcciones (`ejemplos_para_reentrenamiento`): texto «título. descripción»
   con las etiquetas corregidas. Si una solicitud tiene varias correcciones, cuenta la más
   reciente; las que no traen urgencia o impacto se omiten.
3. Calcula el nombre de la versión: `nb-v` más uno sobre el número más alto guardado en
   `classifier_models` (el primero es `nb-v2`).
4. Entrena y mide la exactitud con validación cruzada en un hilo aparte
   (`asyncio.to_thread`) para no bloquear el servidor.
5. **Activa la versión nueva solo si su exactitud es mayor o igual que la vigente.** Si
   empeora, la guarda sin activarla y lo dice en el mensaje de respuesta.
6. Guarda los parámetros de los tres modelos en `classifier_models.parameters` (JSON de unos
   140 KB con 260 ejemplos), registra `clasificador.reentrenado` en la auditoría y confirma.

Las altas siguientes leen el modelo activo de la base y lo deserializan una sola vez por
proceso (`_MODELOS_CARGADOS`, por id), así que la versión nueva entra en vigor **sin
reiniciar** y funciona con varios procesos del servidor.

Hay dos tablas de versiones y conviene no confundirlas:

| Tabla | Qué guarda | Quién la escribe |
|---|---|---|
| `model_versions` | Un registro por versión que haya producido un resultado (incluye `reglas-v1` y `nb-v1`); `classification_results` apunta aquí | `ClasificacionService._version_para`, la primera vez que aparece una versión |
| `classifier_models` | Los parámetros entrenados de cada reentrenamiento y cuál está activo | `ClasificadorAdminService.reentrenar` |

**Volver a una versión anterior.** No hay botón ni endpoint para hacerlo. Si hace falta, se
puede cambiar `is_active` en `classifier_models` directamente en la base (dejar una sola fila
activa, o ninguna para volver al modelo base). Ese cambio no queda en la auditoría, así que
hay que documentarlo aparte.

# 9. Administración desde la interfaz y la API

La pantalla **Clasificador** (`/clasificador`) es solo para el administrador (permiso
`classification.manage`).

| Endpoint | Para qué | Respuesta |
|---|---|---|
| `GET /clasificador/estado` | Ver el modelo vigente | `version`, `umbral`, `ejemplos`, `exactitud`, `correcciones_pendientes` (desde el último entrenamiento), `proporcion_por_revisar` (últimos 30 días), `entrenado_en` |
| `PUT /clasificador/umbral` | Cambiar el umbral (`{"umbral": 0.8}`) | `umbral_anterior`, `umbral` |
| `POST /clasificador/reentrenar` | Entrenar una versión nueva | `version`, `exactitud`, `ejemplos`, `correcciones_incorporadas`, `version_anterior`, `exactitud_anterior`, `activado`, `mensaje` |

::: junto
Ejemplo de respuesta de un reentrenamiento:

```json
{
  "version": "nb-v2",
  "exactitud": 0.6769,
  "ejemplos": 260,
  "correcciones_incorporadas": 0,
  "version_anterior": "nb-v1",
  "exactitud_anterior": 0.5166666666666667,
  "activado": true,
  "mensaje": "La versión nb-v2 quedó vigente (nb-v2: 67.69% frente a nb-v1: 51.67%)."
}
```
:::

`proporcion_por_revisar` sale de la bitácora: cuenta las entradas «Clasificación automática»
de los últimos 30 días y qué parte terminó en «Por revisar». Es el indicador para detectar
que el modelo se degrada (riesgo RT-04).

![Pantalla del clasificador para el administrador](img/adm-02-clasificador.png){.medio}

# 10. Configuración, despliegue y observabilidad

## 10.1 Variables de entorno

| Variable | Por omisión | Uso |
|---|---|---|
| `CLASSIFICATION_CONFIDENCE_THRESHOLD` | `0.75` | Umbral si nadie lo cambió desde la interfaz |
| `CLASSIFIER_DATASET_PATH` | `ml/data/dataset_v1.csv` | CSV del modelo base `nb-v1`, relativo a la raíz del repositorio |

## 10.2 Docker

El código busca `ml/data` en `RAIZ_REPO`, que es tres carpetas arriba de
`clasificador_client.py`. En el contenedor eso es `/`, y por eso `docker-compose.yml` monta
`./ml:/ml:ro`. Si se quita ese volumen, el modelo base no encuentra el CSV y el sistema
funciona solo con reglas (todas las solicitudes irían a revisión), y el reentrenamiento
fallaría.

## 10.3 Logs y auditoría

| Evento | Dónde | Cuándo |
|---|---|---|
| `solicitud_clasificada` | Log | Cada clasificación: folio, categoría, fuente, versión y confianza |
| `clasificacion_fallida` | Log (ERROR) | Falló la clasificación en el alta; la solicitud quedó «Registrada» |
| `clasificador.modelo_no_disponible` | Log | No se pudo entrenar `nb-v1` al arrancar; se usan reglas |
| `clasificador.prediccion_fallida` | Log | El modelo base lanzó una excepción; esa predicción la hicieron las reglas |
| `clasificador.umbral_actualizado` | Log y auditoría | Cambio de umbral |
| `clasificador.reentrenado` | Log y auditoría | Reentrenamiento, activado o no |
| `clasificacion.corregida` | Auditoría | Corrección de una persona revisora |
| «Clasificación automática», «Clasificación corregida» | Bitácora de la solicitud | Visible en el detalle de la solicitud |

# 11. Recetas para modificarlo

## 11.1 Agregar ejemplos (dataset v3)

1. Copia `ml/data/dataset_v2.csv` como `ml/data/dataset_v3.csv` y agrega filas al final con
   ids nuevos y `source` = `equipo`.
2. Mantén el balance: la misma cantidad de ejemplos por categoría. Prioriza las fronteras
   que más fallan (Hardware/Redes y Software/Cuentas, sección 6.2).
3. Redacta como lo haría quien registra la solicitud: al menos 30 caracteres y sin repetir
   textos. Etiqueta con el criterio de `ml/README.md`.
4. Agrega una prueba como `tests/test_dataset_v2.py` para v3.
5. Despliega y pulsa «Reentrenar»: el reentrenamiento toma el CSV de N más alta sin cambiar
   código.

No edites `dataset_v1.csv` a mano: sale de `ejemplos_equipo.py` y una prueba lo verifica.

## 11.2 Usar otro dataset en el modelo base

Cambiar `CLASSIFIER_DATASET_PATH` funciona, pero el modelo seguirá llamándose `nb-v1` y
reutilizará la fila `nb-v1` de `model_versions`, que conserva la exactitud y el artefacto
del dataset anterior. Si de verdad hace falta, cambia también `VERSION_BAYES`. Lo más simple
es dejar el base como está y reentrenar desde la interfaz.

## 11.3 Agregar una categoría

1. Siembra la categoría en `backend/app/seeds/data.py` (el resultado se liga a la categoría
   por nombre con `find_category_id`).
2. Agrégala a `CATEGORIAS` en `clasificador_client.py` y en `ml/etl/build_dataset.py`.
3. Agrega sus frases clave en `_PALABRAS_CATEGORIA` para las reglas.
4. Escribe ejemplos para ella en un dataset nuevo, con la misma cantidad que las demás.
5. Actualiza las pruebas de los datasets y reentrena.

## 11.4 Ajustar las reglas

Las frases van normalizadas (sin acentos y en minúsculas) y coinciden al inicio de palabra:
escribe la raíz («instal» cubre «instalar» e «instalación»). Si agregas una señal de
urgencia baja que contenga una alta, déjala en `_URGENCIA_BAJA`, que se revisa primero.

## 11.5 Cambiar el algoritmo

Cualquier clase que cumpla el protocolo `Clasificador` sirve: `version`, `fuente`,
`exactitud`, `artefacto`, `entrenado_en` y `predecir(texto) -> Prediccion`. Para que se pueda
reentrenar y guardar en la base, además necesita algo equivalente a `parametros()` y
`desde_parametros()`, y hay que ajustar `_entrenar` y `_numero_de_version` en
`clasificador_admin_service.py`. Mantén la confianza entre 0 y 1: el umbral depende de
ella y se guarda con 4 decimales.

## 11.6 Probar con un clasificador falso

`ClasificacionService` acepta un clasificador inyectado, que tiene prioridad sobre el modelo
vigente. Las pruebas de API lo usan para forzar una confianza alta o baja:

```python
def servicio(session: AsyncSession = Depends(get_session)) -> ClasificacionService:
    return ClasificacionService(session, clasificador=mi_clasificador_falso)

app.dependency_overrides[get_clasificacion_service] = servicio
```

Pruebas existentes del clasificador: `tests/services/test_clasificacion.py` (incluye 50
predicciones en menos de 5 s y la caída a reglas sin CSV),
`tests/services/test_umbral_confianza.py`, `tests/services/test_clasificador_admin_service.py`,
`tests/api/test_alta_clasificada.py`, `tests/api/test_revision.py`,
`tests/api/test_revision_cola.py`, `tests/api/test_correccion.py` y
`tests/api/test_clasificador_admin.py`.

# 12. Limitaciones y cuidados

- **Datos escritos por el equipo.** La exactitud medida es sobre ejemplos redactados, no
  sobre solicitudes reales. Las primeras semanas de uso real son las que dirán cuánto acierta.
- **Exactitud moderada.** 67.7 % en categoría con v2. La revisión humana con umbral es la
  que contiene el error; no conviene bajar el umbral sin mirar la sección 6.3.
- **La revisión solo mira la categoría.** La urgencia y el impacto (68 % y 71 %) influyen en
  la prioridad, pero no mandan a revisión.
- **Datos personales en el modelo.** Los parámetros guardados en `classifier_models` incluyen
  el vocabulario de los textos corregidos, que puede contener nombres, folios o fragmentos de
  correos. Trátalos como datos de la base, no los compartas fuera.
- **`exportar_correcciones.py`** escribe por omisión en `ml/data/correcciones.csv`, que no
  está en `.gitignore`. Ese archivo tiene textos de solicitudes reales: no lo subas al
  repositorio.
- **Sin vuelta atrás desde la interfaz.** Ver la sección 8.
- **Sin lematización ni sinónimos.** Las palabras que no están en los ejemplos no cuentan:
  por ejemplo, «Moodle» no aparece en ningún ejemplo de v2, así que el modelo la ignora.

# Referencias

- Historias HU-02.1 (clasificación automática), HU-02.2 (revisión), HU-12.1 y HU-12.2
  (administración y reentrenamiento); reglas RN-05 (matriz de prioridad) y RN-06 (umbral).
- Pull requests: #44, #61, #64, #69 y #71 (clasificador y alta clasificada, Sprint 4);
  #43, #59, #68, #73 y #76 (umbral, revisión y correcciones); #81 (dataset v2, S5-07);
  #84 (administración del clasificador, S5-06).
- `ml/README.md`: criterio de etiquetado y generación de `dataset_v1.csv`.
- Manual técnico, sección 5.8, y riesgos RT-01 y RT-04.
