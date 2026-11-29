---
title: "SIGPI · Manual de usuario"
subtitle: "Guía del técnico y del administrador"
date: "Sprint 5 · noviembre de 2026"
lang: es-MX
---

# Introducción

SIGPI (Sistema Inteligente para la Gestión y Priorización de Incidencias) recibe las
solicitudes de soporte técnico de la comunidad universitaria, las clasifica
automáticamente, calcula su prioridad y las asigna al técnico más adecuado. Este manual
explica cómo usar el sistema en el día a día y está dividido en dos guías:

- **Guía del técnico** (rol *Agente de soporte*): consultar las solicitudes, usar
  *Mi bandeja*, atenderlas desde el inicio hasta el cierre, ponerlas en espera y
  reanudarlas, revisar clasificaciones y leer los avisos.
- **Guía del administrador** (rol *Administrador*): asignar técnicos, consultar los
  indicadores y exportarlos a CSV, administrar el clasificador, mantener el catálogo de
  categorías y consultar la auditoría.

Las capturas de pantalla corresponden a la versión actual de la rama principal del
repositorio y se tomaron con datos de ejemplo; los nombres, folios y cifras son
ficticios.

## Roles y menús

El menú lateral solo muestra las opciones que corresponden a tus roles. Si una opción
descrita aquí no aparece, tu cuenta no tiene ese permiso: pídeselo al administrador.

| Opción del menú     | Técnico | Administrador | Para qué sirve                                         |
|---------------------|:-------:|:-------------:|--------------------------------------------------------|
| Resumen             | ✔       | ✔             | Pantalla de inicio con el estado general               |
| Solicitudes         | ✔       | ✔             | Lista de todas las solicitudes, con búsqueda y filtros |
| Registro Asistido   | ✔       | ✔             | Registrar una solicitud recibida por teléfono o en persona |
| Mi bandeja          | ✔       | ✔             | Solicitudes asignadas, de la más urgente a la menos urgente |
| Revisión            | ✔       | ✔             | Revisar clasificaciones con baja confianza             |
| Catálogo            | ✔ (consulta) | ✔        | Áreas, categorías, especialidades, turnos y técnicos   |
| Tickets             | ✔       | ✔             | Acuerdos de nivel de servicio (SLA)                    |
| Usuarios            |         | ✔             | Alta y edición de cuentas                              |
| Clasificador        |         | ✔             | Estado, umbral y reentrenamiento del modelo            |
| Indicadores         |         | ✔             | Reportes del periodo y exportación CSV                 |
| Auditoría           |         | ✔             | Registro de los cambios administrativos                |

El rol *Jefe de servicio* ve, además de lo del técnico, la opción **Indicadores** y el
interruptor *Ver todo el equipo* en *Mi bandeja*.

El rol *Auditor* es de solo consulta: ve **Auditoría** y las pantallas de consulta
(**Resumen**, la lista de **Solicitudes**, **Catálogo** y **Tickets**), pero no abre el
detalle de atención ni puede atender, asignar o modificar nada.

## Iniciar y cerrar sesión

1. Abre SIGPI en el navegador. Si no has iniciado sesión, verás la pantalla
   **Iniciar sesión**.
2. Escribe tu correo institucional y tu contraseña, y pulsa **Iniciar sesión**.
3. Para salir, pulsa el icono de salida que está junto a tu nombre, en la esquina
   inferior del menú lateral.

![Pantalla de inicio de sesión.](img/manual/01-login.png)

Si tu sesión caduca mientras trabajas, el sistema te lo indicará con el mensaje
*«Tu sesión ha expirado. Inicia sesión nuevamente.»*

## Estados de una solicitud

| Estado                | Significado                                                       |
|-----------------------|-------------------------------------------------------------------|
| Registrada            | Se recibió y espera clasificación                                  |
| Por verificar         | No se localizó al solicitante; hay que verificar sus datos        |
| Clasificada           | Tiene categoría y prioridad, pero aún no tiene técnico            |
| En revisión           | La clasificación tuvo baja confianza y espera a una persona revisora |
| Asignada              | Tiene técnico asignado                                            |
| En proceso            | El técnico ya está atendiéndola                                   |
| En espera             | Detenida por un motivo externo; el reloj del SLA se pausa         |
| Escalada              | Se turnó a un nivel de soporte superior                           |
| Resuelta              | El técnico la resolvió; espera la confirmación del solicitante    |
| Cerrada               | El solicitante confirmó la solución                               |
| Cerrada sin verificar | Se cerró sin que el solicitante confirmara                        |

La **prioridad** va de **P1** (crítica) a **P4** (baja). El sistema la calcula a partir
de la urgencia y el impacto de la solicitud.

<div class="salto"></div>

# Guía del técnico

## Pantalla de inicio (Resumen)

Al entrar llegas a **Resumen**. Desde ahí puedes ir a cualquier sección con el menú
lateral. En el encabezado, a la derecha, están la **campana de avisos** y tus iniciales.

![Pantalla Resumen.](img/manual/02-resumen.png)

## Mi bandeja

*Mi bandeja* es tu lista de trabajo: muestra solo las solicitudes abiertas que tienes
asignadas (estados *Asignada*, *En proceso*, *En espera* y *Escalada*).

![Mi bandeja con una solicitud en riesgo.](img/manual/03-bandeja.png)

**Cómo leerla**

- **Orden.** Las solicitudes aparecen de la más urgente a la menos urgente: primero por
  prioridad (P1 antes que P4) y, a igual prioridad, por la fecha compromiso más cercana.
- **Compromiso.** Es la fecha y hora límite que fija el acuerdo de servicio (SLA).
- **Tiempo consumido.** La barra indica qué porcentaje del tiempo comprometido ya se
  usó. Si la solicitud no tiene SLA, se muestra *Sin SLA*.
- **En riesgo.** Cuando una solicitud consume el 80 % de su tiempo o más, la fila se
  pinta de rojo claro, la barra cambia a rojo y aparece la etiqueta **En riesgo**.
  Atiende esas solicitudes primero.

**Filtrar.** Usa las listas *Todos los estatus* y *Todas las prioridades* para acotar la
lista. Los filtros se aplican de inmediato.

**Abrir una solicitud.** Pulsa su folio (por ejemplo `SPT-2026-0187`) para ver el
detalle.

Si no tienes nada asignado, verás el mensaje *«No tienes solicitudes asignadas»*.

## Lista de solicitudes

La opción **Solicitudes** muestra todas las solicitudes del sistema, no solo las tuyas.

![Lista de solicitudes con el botón «Marcar en espera».](img/manual/04-solicitudes.png)

- **Buscar.** Escribe en *Buscar por folio, título o solicitante…*; la búsqueda se lanza
  sola cuando dejas de escribir.
- **Filtrar.** Por estatus y por prioridad.
- **Paginar.** Se muestran 10 solicitudes por página; usa **Anterior** y **Siguiente**.
- **Abrir el detalle.** Pulsa el título de la solicitud.
- **Nueva solicitud.** El botón **Nueva solicitud** abre el formulario de registro.

## Detalle de una solicitud

El detalle reúne toda la información de una solicitud:

- **Encabezado:** folio, título, prioridad y estado actual.
- **Datos de la solicitud:** descripción, solicitante, canal, ubicación, urgencia,
  impacto y fechas clave (registro, primera respuesta, resolución, cierre) junto con el
  *tiempo efectivo de resolución*, que no cuenta el tiempo en espera.
- **Clasificación automática:** la categoría que propuso el modelo, su confianza y la
  versión del modelo.
- **Técnico asignado** y **Asignar técnico:** quién atiende la solicitud y por qué se le
  eligió (ver la [guía del administrador](#asignar-un-técnico)).
- **Diagnóstico y solución:** lo que se registró al atender la solicitud.
- **Atención:** los botones para atender la solicitud (ver
  [Atender una solicitud](#atender-una-solicitud)).
- **Bitácora:** el historial completo de acciones, con fecha, autor y cambio de estado.
  Tus propias acciones aparecen como *Tú*.

![Detalle de una solicitud.](img/manual/06-detalle.png)

Si la solicitud está **Por verificar**, un aviso amarillo indica que el solicitante aún
no se ha localizado; consulta la bitácora para ver el motivo.

## Atender una solicitud

Las acciones de atención están en el panel **Atención** del detalle de la solicitud.
Cada botón aparece solo cuando el estatus de la solicitud lo permite, así que en cada
momento ves únicamente lo que puedes hacer. Todas las acciones quedan en la
**Bitácora** con la fecha y tu nombre.

![Panel «Atención» en el detalle de una solicitud en proceso.](img/manual/18-atencion.png)

Sigue estos pasos en orden:

1. **Iniciar atención.** Aparece cuando la solicitud está *Asignada*. Púlsalo al empezar
   a trabajar en ella. La solicitud pasa a *En proceso*, se guarda la hora de la
   *primera respuesta* y la bitácora anota *Atención iniciada*. El reloj del SLA sigue
   corriendo.
2. **Registrar diagnóstico.** Aparece en *Asignada*, *En proceso* y *En espera*. Pulsa
   el botón, escribe qué encontraste y pulsa **Guardar diagnóstico**. El estatus no
   cambia y el reloj del SLA tampoco. La bitácora anota *Diagnóstico registrado*. Si ya
   hay un diagnóstico, el botón dice **Editar diagnóstico**: al guardarlo, la bitácora
   anota *Diagnóstico actualizado* y conserva la versión anterior.
3. **Marcar en espera y Reanudar** (opcional). Si no puedes avanzar por una causa
   ajena, pon la solicitud en espera y reanúdala cuando se resuelva la causa. Lo
   explica la [sección siguiente](#poner-una-solicitud-en-espera).
4. **Resolver.** Aparece en *Asignada* y *En proceso*. Se abre el cuadro *Resolver
   solicitud*:
   - Escribe la **Solución aplicada** (es obligatoria).
   - Si aún no registraste el diagnóstico, el cuadro también te lo pide.
   - Pulsa **Resolver solicitud**.

   La solicitud pasa a *Resuelta*, **el reloj del SLA se detiene** y se calcula el
   *tiempo efectivo de resolución* (sin contar el tiempo en espera). La bitácora anota
   *Solicitud resuelta* con la solución y el tiempo, y verás el mensaje *«Solicitud
   resuelta. Se pidió al solicitante confirmar la solución.»*
5. **Cerrar solicitud.** Aparece cuando la solicitud está *Resuelta*. Úsalo solo cuando
   el solicitante ya confirmó la solución por otro medio (por teléfono o en persona).
   En el cuadro *Cerrar solicitud* puedes escribir **Notas** (opcional, hasta 500
   caracteres) y pulsa **Confirmar cierre**. La solicitud pasa a *Cerrada*, se guarda
   la fecha de cierre y la bitácora anota *Solicitud confirmada* con tus notas. El
   reloj del SLA ya estaba detenido desde que la resolviste.

Si el servidor rechaza una acción (por ejemplo, porque otra persona cambió el estatus
mientras tanto), verás un mensaje de error junto al botón o dentro del cuadro. Recarga
el detalle y revisa el estatus actual.

## Poner una solicitud en espera

Cuando no puedes avanzar por una causa ajena (falta un repuesto, esperas información del
solicitante), pon la solicitud en espera. Mientras está en espera, **el reloj del SLA se
detiene**.

1. Ve a **Solicitudes** y localiza la solicitud. Solo las solicitudes *Asignada* o
   *En proceso* muestran el botón **Marcar en espera** en la columna *Acciones*.
2. Pulsa **Marcar en espera**. Se abre el cuadro *Motivo de espera*.
3. Elige el motivo:
   - *Esperando insumo externo*
   - *Esperando información del solicitante*
   - *Otro (especificar)*: en este caso es obligatorio describir el motivo.
4. Pulsa **Guardar espera**. La solicitud cambia a *En espera* y la bitácora anota
   *Reloj del SLA suspendido* con el motivo.

![Cuadro «Motivo de espera».](img/manual/05-espera.png)

Mientras la solicitud está en espera puedes seguir registrando o editando el
diagnóstico, pero no puedes resolverla.

**Reanudar la atención.** El botón **Reanudar** aparece en dos lugares cuando la
solicitud está *En espera*: en la columna *Acciones* de **Solicitudes** y en el panel
**Atención** del detalle.

1. Pulsa **Reanudar**. Se abre el cuadro *Reanudar atención*.
2. Pulsa **Sí, reanudar** (o **Cancelar** para dejarla en espera).
3. La solicitud vuelve a *En proceso*, **el reloj del SLA vuelve a correr** y la
   bitácora anota *Reloj del SLA reanudado*. El tiempo que estuvo en espera no cuenta
   para el SLA.

## Registro asistido

Usa **Registro Asistido** cuando alguien reporta una falla por teléfono o en persona.

1. En **Buscar solicitante**, escribe su nombre, matrícula o correo y selecciónalo.
2. Elige el canal (*Teléfono* o *Presencial*).
3. Escribe el **Título**, la **Descripción** y la **Ubicación física** del problema.
4. Indica la **Categoría**, la **Urgencia** y el **Impacto**.
5. Pulsa **Registrar solicitud** (o **Limpiar** para empezar de nuevo). Al terminar
   puedes pulsar **Registrar otra solicitud** para capturar la siguiente.

## Revisión de clasificaciones

Cuando el modelo clasifica una solicitud con una confianza menor al umbral, la solicitud
pasa a **Revisión** y necesita que una persona la confirme o la corrija antes de
continuar.

![Pantalla «Revisión de clasificaciones».](img/manual/08-revision.png)

1. Abre **Revisión**. Cada tarjeta muestra la solicitud, la confianza del modelo, la
   categoría propuesta, la urgencia, el impacto y la prioridad actual.
2. Si la propuesta es correcta, déjala como está. Si no, corrige la **Categoría**, la
   **Urgencia** o el **Impacto**.
3. Escribe la **Justificación** (es obligatoria, tanto si corriges como si confirmas).
4. Pulsa **Guardar revisión**. La prioridad se recalcula al guardar.

Tus correcciones se guardan y sirven para reentrenar el clasificador más adelante.

## Avisos

La campana del encabezado te informa de lo que pasa con tus solicitudes. El número rojo
indica cuántos avisos tienes sin leer (a partir de 100 se muestra *99+*).

![Lista de avisos abierta.](img/manual/07-avisos.png)

**Qué avisos recibe un técnico**

| Aviso                                   | Cuándo llega                                       | Importancia |
|-----------------------------------------|----------------------------------------------------|-------------|
| *Solicitud … asignada*                  | Cuando te asignan una solicitud                     | Normal      |
| *Riesgo de incumplir …*                 | Cuando una solicitud tuya consume el 80 % de su tiempo | **Importante** |
| *Solicitud … cerrada*                   | Cuando se cierra una solicitud que atendiste        | Normal      |

**Cómo usarlos**

- Pulsa la campana para abrir la lista. Los avisos sin leer se ven resaltados y los
  importantes llevan la etiqueta **IMPORTANTE** sobre fondo amarillo.
- Pulsa el asunto de un aviso para ir directamente al detalle de la solicitud; el aviso
  se marca como leído.
- **Marcar como leído** marca un aviso sin abrirlo; **Marcar todos como leídos** limpia
  la lista completa.
- Para cerrar la lista, pulsa fuera de ella o presiona *Esc*.

Los avisos se muestran dentro de SIGPI; el sistema no envía correo electrónico.

<div class="salto"></div>

# Guía del administrador

El administrador tiene todas las opciones del técnico más las que se describen aquí.

## Asignar un técnico

SIGPI propone al técnico más adecuado para cada solicitud con un **puntaje** que combina
tres criterios:

- **Especialidad:** si el técnico tiene una especialidad de la categoría de la solicitud.
- **Turno:** si está en turno en ese momento.
- **Carga:** cuántas solicitudes abiertas atiende ya; menos carga, más puntos.

**Pasos**

1. Abre el detalle de la solicitud (desde **Solicitudes** o **Mi bandeja**). El panel
   **Asignar técnico** solo aparece si la solicitud sigue abierta; una solicitud
   *Resuelta* o *Cerrada* ya no se asigna.
2. Pulsa **Proponer técnico**. Aparece la lista de candidatos ordenada por puntaje; el
   primero lleva la etiqueta **Sugerido**.
3. Revisa el desglose de cada candidato: los puntos que aportó cada criterio y su carga
   actual.
4. Pulsa **Asignar** en el candidato elegido y luego **Confirmar** (o **Cancelar** si
   cambias de opinión).
5. Verás el mensaje *«Solicitud asignada a …»*. El técnico recibe un aviso.

![Panel «Asignar técnico» con la confirmación abierta.](img/manual/09-asignar.png)

Si no hay técnicos que puedan atender la categoría, se muestra *«No hay técnicos
disponibles para esta categoría»*. En ese caso revisa en **Catálogo** que algún técnico
tenga la especialidad y el turno correctos.

**Consultar por qué se asignó a alguien.** El panel **Técnico asignado** muestra quién
atiende la solicitud, si la asignación fue automática o manual, la fecha y el desglose de
su puntaje.

![Panel «Técnico asignado» con el desglose del puntaje.](img/manual/10-tecnico-asignado.png)

**Ver la bandeja de todo el equipo.** En **Mi bandeja**, activa el interruptor **Ver todo
el equipo** para ver las solicitudes asignadas a cualquier técnico, no solo a ti.

## Indicadores y exportación CSV

**Indicadores** resume el desempeño del servicio en un periodo.

![Pantalla «Indicadores».](img/manual/11-indicadores.png)

**Elegir el periodo**

- Por omisión se muestran los **últimos 30 días**, hoy incluido.
- Cambia las fechas **Desde** y **Hasta**, o usa los atajos **7 días** y **30 días**.
- Si *Desde* es posterior a *Hasta* o falta alguna fecha, el sistema lo indica y no
  calcula nada hasta que el rango sea válido.

**Qué muestra**

| Indicador                           | Significado                                                        |
|-------------------------------------|--------------------------------------------------------------------|
| Total de solicitudes                | Solicitudes registradas en el periodo                              |
| Cumplimiento del SLA                | Porcentaje de solicitudes resueltas con SLA que se resolvieron a tiempo |
| Tiempo medio de primera respuesta   | Promedio desde el registro hasta la primera respuesta              |
| Tiempo medio de resolución          | Promedio del tiempo efectivo de resolución (sin esperas)           |
| Abiertas vencidas                   | Solicitudes abiertas que ya pasaron su fecha compromiso            |

Debajo aparecen gráficas **por estatus**, **por prioridad** y **por categoría**, y la
serie de **solicitudes por día**. Si el periodo no tiene solicitudes, se muestra
*«No hay solicitudes registradas en este rango»*.

**Exportar a CSV**

1. Elige el periodo.
2. Pulsa **Exportar CSV**. El archivo se descarga con el nombre
   `indicadores_AAAA-MM-DD_AAAA-MM-DD.csv` y aparece el mensaje *«Se descargó …»*.
3. Ábrelo en Excel u otra hoja de cálculo; los acentos se leen correctamente.

El CSV tiene una fila por solicitud del periodo con estas columnas: *Folio*, *Título*,
*Categoría*, *Prioridad*, *Estatus*, *Fecha de alta*, *Primera respuesta*, *Resuelta*,
*Cerrada*, *Minutos de resolución* y *Cumplió SLA*.

## Administración del clasificador

La opción **Clasificador** permite vigilar y ajustar el modelo que clasifica las
solicitudes.

![Pantalla «Clasificador».](img/manual/12-clasificador.png)

**Estado del modelo.** Muestra la versión activa, el número de ejemplos con que se
entrenó, su exactitud, la fecha de entrenamiento, las **correcciones pendientes** (las
revisiones humanas que aún no se usan para entrenar) y qué proporción de solicitudes se
envió a revisión en los últimos días.

**Ajustar el umbral de confianza.**

- El umbral decide cuándo una clasificación necesita revisión humana: si la confianza
  del modelo queda por debajo, la solicitud va a **Revisión**.
- Un umbral **más alto** envía más solicitudes a revisión; uno **más bajo** acepta más
  clasificaciones automáticas.
- Muévelo con el deslizador o escribe el valor (entre **0.50** y **0.95**, en pasos de
  0.05) y pulsa **Guardar umbral**. Verás *«Umbral actualizado de … a …»*.

**Reentrenar el modelo.**

1. Pulsa **Reentrenar modelo** y confirma con **Sí, reentrenar**. Puede tardar unos
   segundos.
2. El sistema entrena una versión nueva con el conjunto de datos y las correcciones
   pendientes.
3. La versión nueva **solo se activa si su exactitud no empeora**. El resultado indica
   si se activó, la exactitud nueva frente a la anterior, los ejemplos usados y las
   correcciones incorporadas.

![Confirmación del reentrenamiento.](img/manual/13-reentrenar.png)

Conviene reentrenar cuando se han acumulado correcciones pendientes o cuando la
proporción de solicitudes enviadas a revisión crece.

## Catálogo: áreas, categorías, especialidades y turnos

El **Catálogo** define cómo se organiza el servicio. Las categorías son la base de la
clasificación y de la asignación: el modelo asigna una categoría a cada solicitud y el
puntaje busca técnicos con una especialidad de esa categoría.

La jerarquía es: **Área de servicio → Categoría → Especialidad**. Los **turnos** se
definen aparte y se asignan a cada técnico.

![Pestaña «Áreas y especialidades».](img/manual/14-catalogo.png)

**Agregar un elemento**

1. Abre **Catálogo** y la pestaña **Áreas y especialidades**.
2. Pulsa el botón **+** del grupo que quieras ampliar (*Áreas de servicio*,
   *Categorías*, *Especialidades* o *Turnos*). El botón **Nuevo elemento** abre
   directamente el alta de un área.
3. Completa el formulario:
   - **Área:** elige la unidad organizacional, el nombre y, si quieres, una descripción.
   - **Categoría:** elige el área de servicio a la que pertenece, el nombre y una
     descripción opcional (hasta 300 caracteres).
   - **Especialidad:** elige primero la categoría y luego el nombre.
   - **Turno:** elige el turno; su horario es fijo y se muestra solo como referencia.
4. Pulsa **Guardar**.

![Alta de una categoría.](img/manual/15-nueva-categoria.png)

Los nombres se eligen de una lista predefinida. Los que ya existen aparecen
deshabilitados con la marca *(ya registrada)*, así no se duplican. En esta versión el
catálogo permite agregar elementos, pero no editarlos ni eliminarlos desde la pantalla.

## Catálogo: configurar técnicos

La pestaña **Técnicos** lista a los usuarios con perfil técnico, con su nivel, turno y
especialidades, y muestra cuántos técnicos activos, especialidades y turnos hay.

![Pestaña «Técnicos».](img/manual/16-tecnicos.png)

Para cambiar el perfil operativo de un técnico:

1. Busca al técnico y pulsa **Configurar**.
2. Ajusta el **Nivel de soporte** (Nivel 1 o Nivel 2), el **Turno**, la **Carga máxima**
   y las **Especialidades habilitadas**.
3. Pulsa **Guardar cambios**.

![Configurar técnico.](img/manual/17-configurar-tecnico.png)

Estos datos alimentan directamente el puntaje de asignación: un técnico sin
especialidades ni turno difícilmente aparecerá como sugerido.

## Consultar la auditoría

La opción **Auditoría** muestra el registro de los cambios administrativos: altas,
ediciones y desactivaciones de usuarios, altas en el catálogo, cambios en la
configuración de los técnicos, acuerdos de SLA nuevos, ajustes del umbral,
reentrenamientos del clasificador y correcciones de clasificación. Es de solo lectura:
nadie puede editar ni borrar un registro. La ven el administrador y el rol *Auditor*.

![Pantalla «Auditoría» con un registro desplegado.](img/manual/19-auditoria.png)

**Cómo leerla**

- Cada fila muestra la **Fecha**, la **Acción**, la **Entidad** (el tipo de dato que
  cambió, por ejemplo `user` o `app_setting`), su **Identificador**, el **Usuario** que
  hizo el cambio y su **IP**. Si el cambio lo hizo el propio sistema, el usuario aparece
  como *Sistema*.
- Los registros se listan del más antiguo al más reciente.
- Pulsa la flecha al inicio de una fila para ver los **Valores anteriores** y los
  **Valores nuevos** del cambio. Vuelve a pulsarla para ocultarlos.

**Filtrar**

1. Escribe el **Tipo de entidad** (la lista sugiere los tipos que ya aparecen) o el
   **Identificador** de un elemento concreto.
2. Pulsa **Buscar**.
3. Pulsa **Limpiar filtros** para volver a ver todos los registros.

Si ningún registro coincide, verás *«No hay registros de auditoría con estos
filtros.»*

Las acciones de atención de una solicitud (iniciar, diagnosticar, resolver, cerrar)
no van aquí: se consultan en la **Bitácora** del detalle de la solicitud.

<div class="salto"></div>

# Preguntas frecuentes

**No veo una opción del menú.**
El menú depende de tus roles. Pide al administrador que revise tu cuenta en **Usuarios**.

**Una solicitud no aparece en *Mi bandeja*.**
La bandeja solo muestra solicitudes abiertas que tienes asignadas. Las *Resueltas*,
*Cerradas* o sin técnico no aparecen; búscalas en **Solicitudes**.

**¿Por qué no aparece el botón *Marcar en espera*?**
Solo se ofrece para solicitudes *Asignada* o *En proceso*.

**¿Por qué no aparece el botón *Resolver*?**
La solicitud está *En espera*. Primero pulsa **Reanudar** (en **Solicitudes** o en el
detalle) y después **Resolver**. Tampoco aparece si la solicitud ya está *Resuelta* o
*Cerrada*.

**El solicitante confirmó la solución por teléfono. ¿Cómo cierro la solicitud?**
Abre el detalle de la solicitud *Resuelta* y pulsa **Cerrar solicitud**. Anota en
*Notas* cómo confirmó y pulsa **Confirmar cierre**.

**«Proponer técnico» no devuelve candidatos.**
Ningún técnico activo cumple los criterios para la categoría. Revisa en **Catálogo →
Técnicos** que alguno tenga la especialidad y el turno adecuados.

**El reentrenamiento terminó pero dice «no activada».**
La versión nueva salió con menor exactitud que la vigente, así que el sistema conservó la
anterior. Puedes seguir acumulando correcciones y volver a intentarlo.

**¿Quién recibe el aviso de una P1 sin asignar?**
Los usuarios con rol *Jefe de servicio*, cuando una solicitud P1 lleva cinco minutos sin
técnico. El mismo rol recibe también los avisos de riesgo de SLA.
