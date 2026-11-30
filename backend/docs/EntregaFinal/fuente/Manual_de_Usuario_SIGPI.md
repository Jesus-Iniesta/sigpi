---
title: "Manual de usuario"
subtitle: "Guía de uso de SIGPI por perfil de usuario · Entrega final"
ver: "Versión 2.0 · Solicitante · Técnico de soporte · Jefe del Departamento · Administrador"
date: "30 de noviembre de 2026"
toc: "2"
---

# 1. Introducción

SIGPI (Sistema Inteligente para la Gestión y Priorización de Incidencias de Soporte Técnico)
recibe las solicitudes de soporte técnico de la comunidad de la Facultad de Ingeniería, las
clasifica automáticamente, calcula su prioridad con la matriz urgencia-impacto, propone al
técnico más adecuado y da seguimiento a cada solicitud hasta su cierre.

## 1.1 Cómo usar este manual

El manual está dividido por **perfil de usuario** (actor). Cada perfil tiene su propio
capítulo, que empieza con una franja de color con el nombre del perfil, el actor de las
historias de usuario al que corresponde y las opciones del menú que ve. Lee el capítulo
común (capítulo 2) y después el de tu perfil.

| Capítulo | Perfil | Actor | Rol en SIGPI | Color |
|---|---|---|---|---|
| 3 | Solicitante | ACT-01 | Solicitante | <span class="marca sol">Solicitante</span> |
| 4 | Técnico de soporte | ACT-02 (Nivel 1) y ACT-03 (Nivel 2) | Agente de soporte | <span class="marca tec">Técnico</span> |
| 5 | Jefe del Departamento | ACT-04 | Gestor de servicios | <span class="marca jef">Jefe</span> |
| 6 | Administrador | ACT-09 | Administrador | <span class="marca adm">Administrador</span> |
| 7 | Auditor y Clasificador | — | Auditor · Clasificador | <span class="marca aud">Consulta</span> |

Las capturas se tomaron de la versión final de la rama principal del repositorio con datos
de ejemplo: los nombres, folios y cifras son ficticios.

## 1.2 Qué ve cada perfil en el menú

El menú lateral solo muestra las opciones que corresponden a los roles de la cuenta. Si una
opción no aparece, la cuenta no tiene ese permiso; el administrador puede revisarla en
**Usuarios**.

| Opción del menú | Solicitante | Técnico | Jefe | Administrador | Para qué sirve |
|---|:-:|:-:|:-:|:-:|---|
| Resumen | <span class="si">✔</span> | <span class="si">✔</span> | <span class="si">✔</span> | <span class="si">✔</span> | Pantalla de inicio |
| Solicitudes | <span class="si">✔</span> | <span class="si">✔</span> | <span class="si">✔</span> | <span class="si">✔</span> | Lista de solicitudes con búsqueda, filtros y alta |
| Mis solicitudes | <span class="si">✔</span> | <span class="no">—</span> | <span class="no">—</span> | <span class="no">—</span> | Estatus de las solicitudes propias y confirmación |
| Registro Asistido | <span class="no">—</span> | <span class="si">✔</span> | <span class="si">✔</span> | <span class="si">✔</span> | Alta de solicitudes recibidas por teléfono o en persona |
| Mi bandeja | <span class="no">—</span> | <span class="si">✔</span> | <span class="si">✔</span> | <span class="si">✔</span> | Solicitudes asignadas, de la más urgente a la menos urgente |
| Revisión | <span class="no">—</span> | <span class="si">✔</span> | <span class="si">✔</span> | <span class="si">✔</span> | Clasificaciones de baja confianza |
| Catálogo | <span class="no">—</span> | <span class="si">✔</span> | <span class="si">✔</span> | <span class="si">✔</span> | Áreas, categorías, especialidades, turnos y técnicos |
| Tickets | <span class="si">✔</span> | <span class="si">✔</span> | <span class="si">✔</span> | <span class="si">✔</span> | Acuerdos de nivel de servicio (SLA) |
| Indicadores | <span class="no">—</span> | <span class="no">—</span> | <span class="si">✔</span> | <span class="si">✔</span> | Reportes del periodo y exportación CSV |
| Usuarios | <span class="no">—</span> | <span class="no">—</span> | <span class="no">—</span> | <span class="si">✔</span> | Cuentas y roles |
| Clasificador | <span class="no">—</span> | <span class="no">—</span> | <span class="no">—</span> | <span class="si">✔</span> | Estado, umbral y reentrenamiento del modelo |
| Auditoría | <span class="no">—</span> | <span class="no">—</span> | <span class="no">—</span> | <span class="si">✔</span> | Registro de cambios administrativos |

## 1.3 Estados y prioridades de una solicitud

| Estado | Significado |
|---|---|
| Registrada | Se recibió y espera la clasificación |
| Por verificar | No se localizó al solicitante en el directorio; hay que verificar sus datos |
| Clasificada | Tiene categoría y prioridad, pero aún no tiene técnico |
| En revisión | El clasificador tuvo baja confianza y una persona debe revisarla |
| Asignada | Tiene técnico asignado |
| En proceso | El técnico ya la está atendiendo |
| En espera | Detenida por una causa ajena; el reloj del SLA se pausa |
| Resuelta | El técnico la resolvió; espera la confirmación del solicitante |
| Cerrada | El solicitante confirmó la solución, o el técnico la cerró con su confirmación |

La **prioridad** va de **P1** (crítica) a **P4** (baja). SIGPI la calcula con la urgencia y
el impacto; nadie la escribe a mano.

| Urgencia \\ Impacto | Bajo | Medio | Alto |
|---|:-:|:-:|:-:|
| **Alta** | P2 | P1 | P1 |
| **Media** | P3 | P2 | P1 |
| **Baja** | P4 | P3 | P2 |

Cada prioridad tiene un tiempo de primera respuesta y uno de resolución, definidos en el
acuerdo de nivel de servicio (SLA) vigente. En los datos de ejemplo: P1 30 min y 4 h, P2
1 h y 8 h, P3 2 h y 24 h, P4 4 h y 48 h.

# 2. Funciones comunes a todos los perfiles

## 2.1 Iniciar y cerrar sesión

1. Abre SIGPI en el navegador. Verás la pantalla **Iniciar sesión**.
2. Escribe tu **Correo institucional** (`@uaemex.mx` o `@alumno.uaemex.mx`) y tu
   **Contraseña**. El icono del ojo muestra u oculta la contraseña.
3. Pulsa **Ingresar**. Entrarás a la pantalla **Resumen** de tu perfil.
4. Para salir, pulsa el icono de salida que está junto a tu nombre, en la esquina inferior
   del menú lateral.

![Pantalla «Iniciar sesión».](img/00-login.png)

Si escribes mal la contraseña verás un mensaje genérico que no indica cuál dato falló. Si tu
sesión caduca mientras trabajas, SIGPI te pedirá iniciar sesión de nuevo.

## 2.2 Menú, encabezado y avisos

- **Menú lateral (izquierda).** Muestra solo las opciones de tu perfil (sección 1.2). La
  opción activa aparece resaltada.
- **Encabezado (derecha).** Contiene la **campana de avisos** y tus iniciales.
- **Campana de avisos.** El número rojo indica cuántos avisos tienes sin leer. Pulsa la
  campana para abrir la lista; los avisos importantes llevan la etiqueta **IMPORTANTE**.
  Pulsa el asunto de un aviso para ir a la solicitud (el aviso se marca como leído), usa
  **Marcar como leído** para un aviso o **Marcar todos como leídos** para la lista
  completa. Cierra la lista pulsando fuera de ella o con *Esc*.

Los avisos se muestran dentro de SIGPI; el sistema no envía correo electrónico. Qué avisos
recibe cada perfil se explica en su capítulo.

::: sec-sol
# 3. Perfil Solicitante

<div class="perfil sol">
<p class="actor">Actor ACT-01 · Rol «Solicitante»</p>
<p class="nombre">Solicitante</p>
<p>Estudiante, docente o personal administrativo que reporta una falla de cómputo, red,
impresión, cuentas o software y da seguimiento a su solicitud.</p>
<p class="menu">Menú: <span>Resumen</span><span>Solicitudes</span><span>Mis solicitudes</span><span>Tickets</span></p>
</div>

Historias que cubre este capítulo: HU-01.1 (registrar una solicitud desde el portal), HU-04.3
(consultar el estatus y confirmar la solución) y HU-07.1 (recibir avisos del ciclo de vida).

## 3.1 Pantalla de inicio

Al entrar llegas al **Panel de solicitantes**, que te saluda por tu nombre y resume en tres
pasos cómo funciona el servicio. Desde aquí tienes dos accesos directos:
**Nueva solicitud** y **Mis solicitudes**.

![Panel de solicitantes.](img/sol-01-resumen.png)

## 3.2 Registrar una nueva solicitud

1. Pulsa **Nueva solicitud** (en el Resumen o en **Solicitudes**).
2. Llena el formulario:
   - **Título:** una frase corta, por ejemplo «El proyector del aula 210 parpadea».
   - **Descripción:** qué pasa, desde cuándo y qué ya intentaste.
   - **Ubicación física:** edificio y aula, laboratorio o cubículo.
   - **Categoría, Urgencia e Impacto** son opcionales. Si los dejas vacíos, el
     clasificador automático los propone por ti.
3. Pulsa **Enviar** (o **Cancelar** para descartar).
4. Verás el mensaje *«Solicitud registrada correctamente»* con tu **folio** (por ejemplo
   `SIG-0007`). Guárdalo: con él consultas el avance.

![Formulario «Nueva solicitud».](img/sol-02-nueva.png)

Qué pasa después, sin que hagas nada:

- SIGPI clasifica la solicitud (categoría, urgencia e impacto) y calcula su prioridad.
- Si el clasificador no está seguro, la solicitud pasa a **En revisión** y una persona del
  Departamento la confirma.
- Si la prioridad es **P1**, SIGPI asigna de inmediato al técnico más adecuado; en las
  demás, el Jefe del Departamento o un técnico la asigna.

## 3.3 Consultar mis solicitudes

La opción **Mis solicitudes** lista todas las solicitudes que has registrado, de la más
reciente a la más antigua, con su folio, título, fecha, prioridad y estatus.

- Para ir directo a una, escribe su folio en **Buscar por folio** (por ejemplo `SIG-0007`)
  y pulsa **Buscar**. Si el folio no existe o no es tuyo, verás *«No encontramos esa
  solicitud. Revisa que el folio sea correcto.»*
- Pulsa el título de una solicitud para ver su detalle.

![«Mis solicitudes» con el buscador por folio.](img/sol-03-mis.png)

## 3.4 Ver el estatus y la línea de tiempo

El detalle de tu solicitud muestra:

- **Estatus de la solicitud:** estatus actual, prioridad, categoría, técnico asignado,
  fecha compromiso y fecha de registro.
- **Descripción:** lo que escribiste al registrarla.
- **Línea de tiempo:** cada paso que ha dado la solicitud (registro, clasificación,
  asignación, atención, resolución), con fecha y hora.

![Detalle de una solicitud resuelta, con la línea de tiempo.](img/sol-04-detalle.png){.medio}

## 3.5 Confirmar la solución

Cuando el técnico marca tu solicitud como **Resuelta**, el detalle muestra el aviso
*«El técnico marcó tu solicitud como resuelta. ¿Funcionó la solución?»*.

1. Comprueba que el problema quedó resuelto.
2. Pulsa **Confirmar solución**.
3. En el cuadro *¿Confirmas la solución?* pulsa **Sí, confirmar**. La solicitud pasa a
   **Cerrada** y el técnico recibe un aviso.

![Confirmación de la solución.](img/sol-05-confirmar.png)

Si la solución no funcionó, no la confirmes y comunícate con el Departamento de TIC: el
técnico puede seguir trabajando en ella.

## 3.6 Avisos que recibe el solicitante

| Aviso | Cuándo llega |
|---|---|
| *Solicitud … registrada* | Al registrar la solicitud, con su folio, categoría y prioridad |
| *Solicitud … asignada* | Cuando se asigna un técnico, con su nombre y la fecha compromiso |
| *Solicitud … resuelta* | Cuando el técnico la resuelve; es el momento de confirmar |
| *Solicitud … cerrada* | Cuando la solicitud se cierra |

![Campana de avisos del solicitante.](img/sol-06-avisos.png)
:::

::: sec-tec
# 4. Perfil Técnico de soporte

<div class="perfil tec">
<p class="actor">Actores ACT-02 (Nivel 1) y ACT-03 (Nivel 2) · Rol «Agente de soporte»</p>
<p class="nombre">Técnico de soporte</p>
<p>Atiende las solicitudes asignadas de principio a fin, registra lo que hace en la
bitácora, captura solicitudes que llegan por teléfono o en persona y revisa las
clasificaciones dudosas.</p>
<p class="menu">Menú: <span>Resumen</span><span>Solicitudes</span><span>Registro Asistido</span><span>Mi bandeja</span><span>Revisión</span><span>Catálogo (consulta)</span><span>Tickets</span></p>
</div>

Historias que cubre este capítulo: HU-01.3, HU-02.2, HU-02.5, HU-04.1, HU-04.2, HU-04.6 y
HU-07.2.

## 4.1 Mi bandeja

**Mi bandeja** es tu lista de trabajo: muestra solo las solicitudes abiertas que tienes
asignadas (*Asignada*, *En proceso*, *En espera* y *Escalada*).

![«Mi bandeja» del técnico.](img/tec-02-bandeja.png)

- **Orden.** De la más urgente a la menos urgente: primero por prioridad (P1 antes que P4)
  y, a igual prioridad, por la fecha compromiso más cercana.
- **Compromiso.** La fecha y hora límite que fija el SLA.
- **Tiempo consumido.** La barra muestra qué porcentaje del tiempo comprometido ya se usó.
  Desde el 80 % la fila se marca **En riesgo** y la barra cambia a rojo: atiende esas
  primero.
- **Filtros.** *Todos los estatus* y *Todas las prioridades* acotan la lista al instante.
- **Abrir.** Pulsa el folio o el título para ir al detalle.

## 4.2 Lista de solicitudes

**Solicitudes** muestra todas las solicitudes del sistema, no solo las tuyas: búsqueda por
folio, título o solicitante, filtros por estatus y prioridad, 10 por página con
**Anterior** y **Siguiente**, y el botón **Nueva solicitud**. La columna *Acciones* ofrece
**Marcar en espera** y **Reanudar** cuando el estatus lo permite.

![Lista «Solicitudes».](img/tec-03-solicitudes.png)

## 4.3 Detalle de una solicitud

El detalle reúne toda la información para atenderla:

- **Encabezado:** folio, título, prioridad y estatus.
- **Datos de la solicitud:** descripción, solicitante, canal, ubicación, urgencia, impacto
  y fechas clave (registro, primera respuesta, resolución y cierre), con el **tiempo
  efectivo de resolución**, que no cuenta el tiempo en espera.
- **Clasificación automática:** categoría propuesta, confianza y versión del modelo.
- **Técnico asignado** y **Asignar técnico** (sección 5.2).
- **Atención**, **Diagnóstico y solución** y **Bitácora** con todas las acciones.

![Detalle de una solicitud en proceso.](img/tec-04-detalle.png){.medio}

## 4.4 Atender una solicitud

Las acciones están en el panel **Atención** del detalle. Cada botón aparece solo cuando el
estatus lo permite, y cada acción queda en la **Bitácora** con fecha y autor.

![Panel «Atención» con el diagnóstico registrado.](img/tec-04b-atencion.png){.medio}

1. **Iniciar atención** (solicitud *Asignada*). La solicitud pasa a *En proceso* y se
   guarda la hora de la primera respuesta.
2. **Registrar diagnóstico** (*Asignada*, *En proceso* o *En espera*). Escribe lo que
   encontraste y pulsa **Guardar diagnóstico**. Si ya hay uno, el botón dice **Editar
   diagnóstico** y la bitácora conserva la versión anterior.
3. **Marcar en espera** y **Reanudar**, si no puedes avanzar por una causa ajena
   (sección 4.5).
4. **Resolver** (*Asignada* o *En proceso*), sección 4.6.
5. **Cerrar solicitud** (*Resuelta*), solo cuando el solicitante ya confirmó por teléfono o
   en persona.

Si el servidor rechaza una acción porque otra persona cambió el estatus, verás el error
junto al botón; recarga el detalle.

## 4.5 Poner en espera y reanudar

Mientras una solicitud está **En espera**, el reloj del SLA se detiene.

1. En **Solicitudes**, pulsa **Marcar en espera** en la fila (solo aparece en solicitudes
   *Asignada* o *En proceso*).
2. Elige el **Motivo**: *Esperando insumo externo*, *Esperando información del
   solicitante* u *Otro (especificar)*, que exige describirlo.
3. Pulsa **Guardar espera**. La bitácora anota *Reloj del SLA suspendido*.

![Cuadro «Motivo de espera».](img/tec-05-espera.png)

Para reanudar, pulsa **Reanudar** en la lista o en el panel **Atención** y confirma con
**Sí, reanudar**. La solicitud vuelve a *En proceso* y el reloj corre de nuevo; el tiempo en
espera no cuenta para el SLA.

![Panel «Atención» de una solicitud en espera, con el botón «Reanudar».](img/tec-07-reanudar.png){.medio}

## 4.6 Resolver y cerrar

1. Pulsa **Resolver**. En el cuadro *Resolver solicitud* escribe la **Solución aplicada**
   (obligatoria); si no habías registrado el diagnóstico, también te lo pide.
2. Pulsa **Resolver solicitud**. La solicitud pasa a *Resuelta*, el reloj del SLA se
   detiene y el solicitante recibe un aviso para confirmar.
3. Si el solicitante confirma por otro medio, abre el detalle, pulsa **Cerrar solicitud**,
   anota cómo confirmó en **Notas** y pulsa **Confirmar cierre**.

![Cuadro «Resolver solicitud».](img/tec-06-resolver.png)

## 4.7 Registro asistido

Usa **Registro Asistido** cuando alguien reporta una falla por teléfono o en persona.

1. En **Buscar solicitante**, escribe su nombre, matrícula o correo y selecciónalo.
2. Elige el **Canal de origen**: *Teléfono* o *Presencial*.
3. Escribe el **Título**, la **Descripción** y la **Ubicación física**.
4. Si los conoces, indica **Categoría**, **Urgencia** e **Impacto**; SIGPI respeta la
   urgencia y el impacto que captures y el clasificador completa lo que falte.
5. Pulsa **Registrar solicitud** (o **Limpiar**).

Si el solicitante no aparece en el directorio, la solicitud se registra igual con el estado
**Por verificar**.

![Pantalla «Registro asistido».](img/tec-08-asistido.png){.medio}

## 4.8 Revisión de clasificaciones

Cuando el clasificador tiene una confianza menor al umbral (0.75 por omisión), la solicitud
pasa a **Revisión**. La pantalla lista las pendientes de la más antigua a la más reciente.

1. Revisa la tarjeta: confianza, categoría propuesta, urgencia, impacto y prioridad.
2. Corrige la **Categoría**, la **Urgencia** o el **Impacto** si hace falta.
3. Escribe la **Justificación** (obligatoria, también si confirmas la propuesta).
4. Pulsa **Guardar revisión**. La prioridad se recalcula y la solicitud pasa a
   *Clasificada*. Tu corrección se guarda para reentrenar el modelo.

Si no hay pendientes, la pantalla indica que no hay nada por revisar.

![«Revisión de clasificaciones».](img/tec-09-revision.png)

## 4.9 Avisos que recibe el técnico

| Aviso | Cuándo llega | Importancia |
|---|---|---|
| *Solicitud … asignada* | Cuando te asignan una solicitud | Normal |
| *Riesgo de incumplir …* | Cuando una solicitud tuya consume el 80 % de su tiempo | **Importante** |
| *Solicitud … cerrada* | Cuando se cierra una solicitud que atendiste | Normal |

![Avisos del técnico.](img/tec-10-avisos.png)
:::

::: sec-jef
# 5. Perfil Jefe del Departamento

<div class="perfil jef">
<p class="actor">Actor ACT-04 · Rol «Gestor de servicios»</p>
<p class="nombre">Jefe del Departamento de TIC</p>
<p>Supervisa la carga del equipo, asigna las solicitudes al técnico idóneo, define los
acuerdos de nivel de servicio y consulta los indicadores del servicio. Además puede hacer
todo lo del técnico (capítulo 4).</p>
<p class="menu">Menú: <span>Resumen</span><span>Solicitudes</span><span>Registro Asistido</span><span>Mi bandeja</span><span>Revisión</span><span>Catálogo</span><span>Tickets</span><span>Indicadores</span></p>
</div>

Historias que cubre este capítulo: HU-02.3, HU-03.1, HU-03.3, HU-04.6, HU-07.2 y HU-08.1, y
las funciones adelantadas de indicadores (HU-09.1 y HU-09.2).

## 5.1 Bandeja de todo el equipo

En **Mi bandeja**, activa el interruptor **Ver todo el equipo** para ver las solicitudes
asignadas a cualquier técnico, con el mismo orden y los mismos filtros que la bandeja del
técnico. Sirve para detectar solicitudes en riesgo y técnicos sobrecargados.

![Bandeja de todo el equipo.](img/jef-01-equipo.png)

## 5.2 Proponer y asignar un técnico

SIGPI calcula un **puntaje de idoneidad** para cada técnico activo:

| Criterio | Puntos | Regla |
|---|:-:|---|
| Especialidad | 100 | El técnico tiene una especialidad de la categoría de la solicitud |
| Turno | 20 | El turno del técnico está vigente a la hora actual |
| Carga | 0 a 10 | 10 menos el número de solicitudes activas que ya atiende |

1. Abre el detalle de una solicitud *Registrada* o *Clasificada*.
2. En **Asignar técnico**, pulsa **Proponer técnico**. Aparecen los candidatos ordenados por
   puntaje, con su desglose; el primero lleva la etiqueta **Sugerido**.
3. Pulsa **Asignar** en el candidato elegido y confirma. La solicitud pasa a *Asignada* y el
   técnico y el solicitante reciben un aviso.

![Candidatos propuestos con su puntaje.](img/jef-02-asignar.png){.medio}

**Solicitudes críticas (P1).** SIGPI las asigna sola al registrarlas, aunque el técnico haya
llegado a su carga máxima. Si no hay ningún técnico disponible, el Jefe recibe el aviso
importante *P1 sin asignar*. En las demás prioridades, los técnicos que ya están en su carga
máxima no se proponen para la asignación automática.

## 5.3 Por qué se asignó a un técnico

El panel **Técnico asignado** del detalle muestra quién atiende la solicitud, si la
asignación fue automática o manual, la fecha y el desglose del puntaje con el que se eligió.

![Panel «Técnico asignado» con el desglose del puntaje.](img/jef-06-tecnico-asignado.png){.medio}

## 5.4 Indicadores y exportación CSV

**Indicadores** resume el desempeño del servicio en un periodo.

- **Periodo:** por omisión los últimos 30 días; cambia **Desde** y **Hasta** o usa los
  atajos **7 días** y **30 días**.
- **Tarjetas:** total de solicitudes, cumplimiento del SLA, tiempo medio de primera
  respuesta, tiempo medio de resolución y solicitudes abiertas vencidas.
- **Gráficas:** por estatus, por prioridad, por categoría y solicitudes por día.
- **Exportar CSV:** descarga `indicadores_AAAA-MM-DD_AAAA-MM-DD.csv` con una fila por
  solicitud (folio, título, categoría, prioridad, estatus, fechas, minutos de resolución y
  si cumplió el SLA).

![Pantalla «Indicadores».](img/jef-03-indicadores.png)

## 5.5 Acuerdos de nivel de servicio (Tickets)

**Tickets** define y versiona los tiempos de primera respuesta y de resolución por
categoría y prioridad.

- La columna izquierda lista los acuerdos; el **Acuerdo general de servicio** es el
  predeterminado.
- **Nuevo acuerdo** crea un acuerdo para una categoría; **Nueva versión** cambia los tiempos
  sin perder el histórico: la versión anterior queda registrada y la nueva entra en vigor.
- **Consultar acuerdo vigente** muestra qué tiempos se aplican a una categoría y prioridad;
  si no hay acuerdo para la categoría, se aplica el predeterminado.

![Pantalla «Tickets» con las versiones del acuerdo general.](img/jef-04-tickets.png){.medio}

## 5.6 Consultar a los técnicos

En **Catálogo → Técnicos** el Jefe ve a los técnicos activos con su nivel, turno y
especialidades, que son los datos que usa el puntaje de asignación.

![Catálogo de técnicos.](img/jef-05-tecnicos.png)

## 5.7 Avisos que recibe el Jefe

| Aviso | Cuándo llega | Importancia |
|---|---|---|
| *Riesgo de incumplir …* | Cuando cualquier solicitud consume el 80 % de su tiempo | **Importante** |
| *P1 sin asignar* | Cuando una solicitud P1 no encuentra técnico | **Importante** |
:::

::: sec-adm
# 6. Perfil Administrador

<div class="perfil adm">
<p class="actor">Actor ACT-09 · Rol «Administrador»</p>
<p class="nombre">Administrador del sistema</p>
<p>Mantiene las cuentas y roles, el catálogo de áreas, categorías, especialidades, turnos y
técnicos, administra el clasificador y consulta la auditoría. Tiene todos los permisos, así
que también puede hacer lo descrito para el técnico y el Jefe.</p>
<p class="menu">Menú: <span>Resumen</span><span>Solicitudes</span><span>Registro Asistido</span><span>Mi bandeja</span><span>Revisión</span><span>Usuarios</span><span>Clasificador</span><span>Catálogo</span><span>Tickets</span><span>Indicadores</span><span>Auditoría</span></p>
</div>

Historias que cubre este capítulo: HU-10.1, HU-10.3 y HU-11.1, y las funciones adelantadas
del clasificador (HU-12.1 y HU-12.2).

## 6.1 Usuarios

**Usuarios** lista las cuentas con su rol, su carga máxima y su fecha de alta, y muestra
cuántas cuentas activas y administradores hay.

![Pantalla «Usuarios».](img/adm-01-usuarios.png)

- **Buscar:** escribe nombre, correo o cuenta en el buscador.
- **Nuevo usuario:** captura el **Nombre completo**, el **Correo institucional**
  (solo `@uaemex.mx` o `@alumno.uaemex.mx`; con él iniciará sesión), el **Tipo de usuario**
  (*Alumno*, *Académico*, *Administrativo* o *Técnico*), la **Contraseña** (mínimo 8
  caracteres) y el **Rol** (*Administrador*, *Gestor de servicios*, *Agente de soporte*,
  *Clasificador*, *Gestor de conocimiento*, *Auditor* o *Solicitante*), y pulsa **Guardar**.
  La persona no necesita estar en el directorio institucional y no hay que escribir su
  cuenta: SIGPI la genera a partir del correo (`rvazquez@uaemex.mx` queda como `rvazquez`;
  si ya existe, `rvazquez-2`). Si el correo ya tiene cuenta, SIGPI lo avisa y no crea otra.
- **Editar:** cambia el rol o los datos de una cuenta.
- **Desactivar:** el botón junto a **Editar** permite desactivar una cuenta después de confirmarlo.
  La cuenta no se borra: queda en la auditoría.

## 6.2 Clasificador

**Clasificador** permite vigilar y ajustar el modelo que clasifica las solicitudes.

![Pantalla «Clasificador».](img/adm-02-clasificador.png){.medio}

- **Estado del modelo:** versión activa, ejemplos de entrenamiento, exactitud, fecha de
  entrenamiento, correcciones pendientes y proporción de solicitudes enviadas a revisión en
  los últimos 30 días.
- **Umbral de confianza:** entre 0.50 y 0.95 en pasos de 0.05. Uno más alto envía más
  solicitudes a revisión; uno más bajo acepta más clasificaciones automáticas. Pulsa
  **Guardar umbral**.
- **Reentrenamiento:** **Reentrenar modelo** entrena una versión nueva con el conjunto de
  datos y las correcciones pendientes. La versión nueva solo se activa si su exactitud no
  empeora; si no, se conserva la anterior.

## 6.3 Catálogo

El **Catálogo** define cómo se organiza el servicio: **Área de servicio → Categoría →
Especialidad**, más los **Turnos**. Las categorías son la base de la clasificación y de la
asignación.

![Catálogo con la pestaña «Técnicos».](img/adm-03-catalogo.png)

Para agregar un elemento abre la pestaña **Áreas y especialidades**, pulsa **+** en el grupo
(o **Nuevo elemento** para un área), elige el nombre de la lista predefinida y pulsa
**Guardar**. Los nombres ya registrados aparecen deshabilitados, así no se duplican.

## 6.4 Configurar técnicos

En la pestaña **Técnicos**, pulsa **Configurar** en un técnico para ajustar su **Nivel de
soporte** (Nivel 1 o Nivel 2), su **Turno**, su **Carga máxima** y sus **Especialidades
habilitadas**, y pulsa **Guardar cambios**. Estos datos alimentan el puntaje de asignación
desde el momento en que se guardan.

![Cuadro «Configurar técnico».](img/adm-04-configurar.png)

## 6.5 Auditoría

**Auditoría** es el registro de solo lectura de los cambios administrativos: cuentas,
catálogo, configuración de técnicos, acuerdos de SLA, umbral, reentrenamientos y
correcciones de clasificación. Nadie puede editar ni borrar un registro.

![Pantalla «Auditoría».](img/adm-05-auditoria.png)

- Cada fila muestra fecha, acción, entidad, identificador, usuario e IP. Pulsa la flecha
  de la fila para ver los **valores anteriores** y los **valores nuevos**.
- Filtra por **Tipo de entidad** o **Identificador** y pulsa **Buscar**; **Limpiar
  filtros** vuelve a la lista completa.

Las acciones de atención de una solicitud no se registran aquí sino en su **Bitácora**.
:::

::: sec-aud
# 7. Perfiles de consulta: Auditor y Clasificador

<div class="perfil aud">
<p class="actor">Roles «Auditor» y «Clasificador»</p>
<p class="nombre">Perfiles de consulta</p>
<p>Perfiles con permisos acotados para revisar el sistema sin operarlo.</p>
</div>

| Perfil | Qué ve | Qué no puede hacer |
|---|---|---|
| Auditor | **Resumen**, **Solicitudes**, **Catálogo**, **Tickets** y **Auditoría** | Atender, asignar, configurar o modificar cualquier dato |
| Clasificador | **Resumen**, **Solicitudes**, **Revisión**, **Catálogo** y **Tickets** | Atender, asignar o administrar el modelo; solo revisa clasificaciones (sección 4.8) |
:::

# 8. Preguntas frecuentes

**No veo una opción del menú.** El menú depende de tu rol (sección 1.2). Pide al
administrador que revise tu cuenta.

**Perdí mi folio.** Entra a **Mis solicitudes**: ahí están todas tus solicitudes.

**Una solicitud no aparece en *Mi bandeja*.** La bandeja solo muestra las abiertas que
tienes asignadas; las *Resueltas*, *Cerradas* o sin técnico se buscan en **Solicitudes**.

**No aparece el botón *Resolver*.** La solicitud está *En espera*: pulsa primero
**Reanudar**.

**«Proponer técnico» no devuelve candidatos.** Ningún técnico activo cumple los criterios.
Revisa en **Catálogo → Técnicos** que alguno tenga la especialidad y el turno adecuados.

**El reentrenamiento dice «no activada».** La versión nueva salió con menor exactitud que la
vigente y SIGPI conservó la anterior.

**¿Por qué la prioridad no se puede editar?** Se calcula siempre con la matriz
urgencia-impacto (sección 1.3). Para cambiarla, corrige la urgencia o el impacto en la
revisión.
