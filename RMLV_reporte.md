Universidad Autónoma del Estado de México Facultad de Ingeniería 

Laura Valeria Rodríguez Morales

Tecnologías Computacionales I 



# Proyecto Sistema Web para registrar, clasificar, priorizar y dar seguimiento de soporte técnico de DTIC para la facultad de ingeniería. Proyecto Escolar

**NOTA** 

Este repositorio es un fork cuyo repositorio original fue creado por, a quiénes corresponden todos los derechos:

- Jesús Iniesta Valverde
- Emmanuel Bernal
- Haide Sánchez
- Laura Rodríguez


Consúltese en: https://github.com/Jesus-Iniesta/sigpi



# Contenido
Universidad Autónoma del Estado de México Facultad de Ingeniería 

Laura Valeria Rodríguez Morales

Tecnologías Computacionales I 



# Proyecto Sistema Web para registrar, clasificar, priorizar y dar seguimiento de soporte técnico de DTIC para la facultad de ingeniería. Proyecto Escolar

**NOTA** 

Este repositorio es un fork cuyo repositorio original fue creado por, a quiénes corresponden todos los derechos:

- Jesús Iniesta Valverde
- Emmanuel Bernal
- Haide Sánchez
- Laura Rodríguez


Consúltese en: https://github.com/Jesus-Iniesta/sigpi



# Contenido
## Contenido

- [Especificaciones de lo que se desea desarrollar](#especificaciones-de-lo-que-se-desea-desarrollar)
- [Descripción de lo que se utilizó para el desarrollo](#descripción-de-lo-que-se-utilizó-para-el-desarrollo)
- [Arquitectura: React + TypeScript y FastAPI en capas](#arquitectura-react--typescript-y-fastapi-en-capas)
- [Tecnologías utilizadas](#tecnologías-utilizadas)
- [Justificación de las tecnologías](#justificación-de-las-tecnologías)
- [¿Qué es FastAPI?](#qué-es-fastapi)
- [Flujo](#flujo)
- [Qué datos guarda el sistema](#qué-datos-guarda-el-sistema)
- [Donde se capta cada dato](#donde-se-capta-cada-dato)
- [Cómo se sube y se guarda registrar una solicitud](#cómo-se-sube-y-se-guarda-registrar-una-solicitud)
- [Cómo y de dónde se recargan los datos](#cómo-y-de-dónde-se-recargan-los-datos)
- [Sesión & Permisos](#sesión--permisos)
- [Como correrlo](#como-correrlo)



## Especificaciones de lo que se desea desarrollar: 

Sistema web para registrar, clasificar, priorizar y dar seguimiento a incidencias de soporte técnico del DTIC para la facultad de ingeniería. Proyecto escolar. 

- Autenticación y roles: Login local para correos con terminación uaemex.mx. Roles con permisos (administrador, jefe de servicio, técnico, clasificador, auditor, solicitante). 

- Alta de solicitudes: Formulario del solicitante y registro asistido del técnico por teléfono o presencial (portal). 

- Prioridad: Se calcula con la matriz urgencia x impacto (de la prioridad 1 a la 4). 

- Clasificación automática: Propone categoría, urgencia e impacto por palabras clave y Naive Bayes en Python puro. Con confianza menos a 0.75 la solicitud va a la cola de revisión humana y cada corrección se guarda como ejemplo. 

- Seguimiento: Bitácora, diagnóstico, iniciar, resolver y confirmar. 

- Avisos: Notificaciones dentro de la app. 

- Administración y auditoria: Gestión de usuarios y bitácora de auditoría inmutable (triggers que bloquean cambios). 

# Descripción de lo que se utilizó para el desarrollo: 

La aplicación tiene tres contenedores: frontend, backend y base de datos. El frontend solo entrega los archivos de la aplicación; React corre el navegador, y es ese navegador el que llama a la API. Significa que el contenedor de frontend y el backend nunca hablan entre sí. 

El navegador descarga la app (hacia el frontend) y hace las llamadas a la API (backend). 



<!-- Start of picture text -->
<!-- End of picture text -->

1. Navegador → frontened (:4173). Descarga el HTML, JavaScript y CSS ya compilados. 

2. Navegador → backend(:8000). React llama a http://localhost:8000 con fetch. 

3. Backend → base de datos (:5432). Dentro de la red Docker el backend encuentra la base por el nombre del servicio, db. El compose fuerza DATABASE_HOST: db. 

4. db → volumen sigpi_db_data. Los datos que persisten fuera del contenedor. 

5. Carpetas → backend. Los bind mounts hacen que el contenedor vea el código. 





## Arquitectura: React + TypeScript y FastAPI en capas 

_Backend: FastAPI con arquitectura en capas_ 

|Capa|Paquete|Responsabilidad|
|---|---|---|
|Presentación<br>(API)|api/routers  * schemas<br>* dependencias|Recibe la petición HTTP, valida los esquemas<br>con Pydantic (biblioteca para validar y analizar<br>datos en tiempo de ejecución), invoca un<br>servicio y devuelve la respuesta. No contiene<br>reglas de negocio.|
|Aplicación<br>(servicios)|services/|Orquesta los casos de uso (registrar, clasificar,<br>asignar, escalar). Capa que coordina<br>repositorios e integraciones.|
|Dominio|domain/|Reglas puras y estados: matriz urgencia-<br>impacto, puntaje de idoneidad, reloj de SLA.<br>Sin dependencias de framework.|
|Acceso a<br>datos|repositories/ * models/<br>* almbic/|Modelos SQLAlchemy y repositorios que<br>encapsulan las consultas; las migraciones<br>versionan el esquema.|
|Integración|integrations/|Adaptadores aislados: directorio simulado<br>(tabla local con datos de prueba) y clasificador.|
|Transversal|core/|Configuración por entorno, seguridad (JWT y<br>roles), excepciones, registro de eventos y<br>auditoría.|



_Frontend: React + TypeScript_ 

|Elemento|Responsabilidad|
|---|---|
|app / routes|Enrutamiento (React Router), proveedores globales y protección de<br>rutas por rol.|
|features/<dominio>|Un directorio por dominio (solicitudes, clasificación, bandeja, sla,<br>catálogos, usuarios, usuarios, notificaciones) con sus páginas,<br>componentes y hooks|
|---|---|
|api/|Cliente tipado; los tipos TypeScript se generan del esquema<br>OpenAPI de FastAPI.|
|Estado del Servidor|TanStack Query para consultas y mutaciones; TanStack Table para<br>bandejas y listados.|
|Shared/ui|Componentes reutilizables (shadcn/ui) y utilidades sin dependencias<br>de un dominio.|
|Pruebas|Vitest con React Testing Library para components y hooks;<br>TypeScript estricto y ESLint en el pipeline CI|



## Tecnologías utilizadas 

|CAPA|TECNOLOGÍA|
|---|---|
|Backend|Pyton 3.14, FastAPI, SQLAlchemy (async), Alembic,<br>Pydantic, ReportLab (PDF)|
|Seguridad|JWT, has de contraseñas con Argon2|
|Base de datos|PostgreSQL 16|
|Frontend|React 19, TypeScript, Vite, React Router, Tailwind CSS 4<br>(Estilo shadcn/ui)|
|Clasificador|Pyton estándar: reglas más Naive Bayes multinomial|
|Calidad|Pytest, ruff (backend); vitest, prettier (frontend)|
|Infraestructura|Docker y Docker compose|



El fronted de Docker se sirve con pnpm dlx serve en el puerto 4173. 

## Justificación de las tecnologías 

|Tecnología|Para qué sirve|Por qué esta y no otra|
|---|---|---|
|Docker & Compose|Entornos idénticos en todas<br>las máquinas|Con un comando se<br>levantan los tres servicios.|
|PostgreSQL|Base de datos|La auditoría inalterable usa<br>triggers que bloqueen<br>cambios y TRUNCATE,<br>capacidad propia de<br>PostgreSQL.|
|FastAPI|La API|Valida con Pydantic y<br>genera el contrato<br>OpenAPI, del que el frontend toma sus tipos<br>(documentado en el plan de<br>implementación).|
|SQLAlchemy asíncrono,<br>asyncpg, Alembic|Acceso a datos y esquema<br>versionado|Alembic permite reproducir<br>el esquema en cualquier<br>equipo.|
|JWT & Argon2|Sesión & contraseñas|El token no guarda estado<br>en el servidor y encaja con<br>una página y una API en<br>orígenes distintos. Argon2<br>es un hash moderno contra<br>fuerza bruta.|
|Clasificador en Pyton|Proponer categoría,<br>urgencia e impacto|Así funciona de igual<br>manera en Docker, en CI y<br>con Python 3.14. No<br>depende de librerías de<br>aprendizaje automático.|
|React, TypeScript, Vite|La interfaz|React por sus componentes<br>reutilizables, buen<br>rendimiento y<br>actualizaciones ágiles,<br>además de un código claro<br>y ecosistema amplio.<br>TypeScript detecta errores<br>antes de ejecutar; Vite<br>permite el arranque<br>instantáneo (utiliza módulos<br>ESM nativos del<br>navegador).|
|TanStack, Query, Tailwind,<br>shadcn/ui|Datos del servidor y estilos|TanStack Query y shadcn/ui<br>evitan escribir a mano<br>cachés, estados de carga y<br>estilos.|
|Pnpm|Gestor de paquetes|Rápido y ahorra disco. Con<br>corepack se gestiona y fija<br>automáticamente las<br>versiones del gestor sin<br>necesidad de instalarlos<br>globalmente a mano.|
|Pytest, vitest, ruff, ESLint,<br>Prettier|Calidad|Vitest comparte la<br>configuración de Vite. ruff<br>y Prettier unifican el estilo<br>del equipo.|



# ¿Qué es FastAPI? 

La API actúa como intermediaria entre dos componentes de software para comunicarse entre sí. 

Las APIs web suele utilizar HTTP para solicitar mensajes de repuesta al servidor, y estos mensajes de respuesta pueden ser de cualquier formato soportado como XML, JSON, CSV, etc. 

Las APIs REST (transferencia de estado reprensentacional) son un estilo arquitectónico. 

La arquitectura REST especifica algunas directrices: 

1. Diseño cliente servidor. 

2. Apátrida: La responsabilidad de mantener los estados recae en los clientes. 

3. Cacheable: los datos de respuesta del servidor a una solicitud dada por un cliente estén etiquetados como cacheables o no. 

4. Interfaz uniforme. 

5. Sistema en capas 

6. Código bajo demanda 

FastAPI es un framework web en Python para crear APIs y servicios web. Se lanzó en 2018 como framework web de código abierto en Python. 

Es el framework más rápido de Python gracias a ASGI (Interfaz de Puerta de Enlace Servidor Asíncrona), que permite que la API FAST sosporte concurrencia y código asíncrono. 

Contiene documentación integrada: La interfaz gráfica de Swagger UI permite la documentación automática de la API mediante navegador. 

También validación de datos incorporada: FastAPI utiliza Pydantic para la validación de datos, lo que ahorra mucho tiempo. Decuelve un JSON con la razón de cualquier tipo de dato incorrecto. 

### **Creación de API sencilla** 

from fastapi import FastAPI app = FastAPI()@app.get("/") async def root(): return {"message": "to be or not to be"} 

- En el fragmento de código anterior, importamos la clase FastAPi desde el módulo fastapi que acabamos de instalar. 

- Luego creamos un objeto app de la clase FastAPI. 
 

- El @app.get("/") es responsable de la operación del camino, que es un decorador. Indica que la función siguiente es responsable de gestionar las solicitudes que van a la ruta "/" utilizando la operación get. 

- La operación get es una de las operaciones HTTP junto con Post, put y Patch, etc. 

- A continuación está la raíz de la función asíncrona, que devuelve un diccionario. 

**Nota:** La diferencia entre la función async/await y una función normal es que en una función async, la función se pausa mientras espera sus resultados y deja que otras funciones similares se ejecuten mientras tanto. 

### **Parámetros de ruta** 

Según los estándares de la API abierta, un parámetro de ruta es la parte variable de una ruta de URL. Apunta a una ubicación específica de un recurso dentro de una colección. 

from fastapi import FastAPI 

app = FastAPI()@app.get("/user/{user_id}")async def read_item(user_id:int):return {"user id": user_id} 

# Flujo 

Qué datos guarda el sistema 

|Grupo|Tablas|Qué guarda|
|---|---|---|
|Identidad|Users, roles, user_roles,<br>user_specialities|Personas, correo<br>institucional, contraseña<br>(hash), tipo de usuario,<br>nivel de soporte, carga<br>máxima, roles y<br>especialidades.|
|Organización y catálogos|Organizational_units,<br>service_areas, categories,<br>specialies, shifts|Unidades, áreas de servicio,<br>categorías de incidencia,<br>especialidades y turnos.|
|Solicitudes|Service_requests,<br>request_logs,<br>request_assigments,<br>request_sla_pauses|La solicitud (folio, título,<br>descripción, ubicación,<br>canal, estatus, urgencia,<br>impacto, prioridad y<br>confianza), bitácora.|
|Clasificación|Classification_results,<br>classification_corrections,<br>model_versions|Cada propuesta del<br>clasificador con su<br>confianza y versión, y las<br>correcciones humanas que<br>servirán como ejemplos de<br>reentrenamiento.| 
SLA|Service_level_agreements,<br>Service_level_versions|Acuerdos de nivel de<br>servicio y versiones<br>vigentes.|
|Avisos|Notifications_templates,<br>notifications|Plantillas de aviso, aviso<br>por destinatario y estado de<br>lectura.|
|Auditoria|Audit_logs|Quien cambió qué, desde<br>quéIP.|



No se guarda: 

- Sesión: vive en una cookie en el navegador. 

- Modelo del clasificador: Se construye en memoria al arrancar el backend, leyendo ml/data/dataset_v1.csv 

- Contrato PDF del SLA: Se genera con ReportLab en cada descarga. 

- Los logs 

## Donde se capta cada dato 

Los datos entran por formularios de React. Mientras una persona escribe, los valores viven en el estado del componente (memoria del navegador). 

_solicitud-form.tsx, registro-asistido-page.tsx,  EsperaDialog.tsx y Pantallas de clasificacion (revisión), users, catalog y sla para administrar._ 

La validación ocurre dos veces: primero en el navegador, para avisar rápido, y después en el backend con esquemas Pydantic, que es la que cuenta. Si falla, el backend responde un error uniforme con detail, code y request_id 

## Cómo se sube y se guarda registrar una solicitud 

1. Formulario → API. Apli/client.ts ejecuta apiFetch, que hace fetch(VITE_API_URL + ruta) con credentials: “include” (envía la cookie de sesión) y el cuerpo en JSON. 

2. Router. api/routers/solicitudes.py recibe POST /solicitudes, comprueba el permiso con require_permisson y valida el cuerpo con el esquema de schemas/request.py 

3. Registro. SolicitudesService._register valida el solicitante (existe y está activo) y la categoría, pide folio SIG-NNNN al repositorio y guarda la solicitud en estatus “registrada” junto con la primera entrada de la bitácora. 

4. Clasificación (dentro de un punto de guardado). El clasificador integrations/classificador_client.py propone categoría, urgencia e impacto con una confianza. Si la confianza alcanza un un¿mbral (0.75) la solicitud pasa a “Clasificada”: se aplica la propuesta, se calcula la prioridad con la matriz del domain/priority,py y se asigna la versión vigente del SLA. Sino lo alcanza, pasa a “Por revisar” y espera a una persona. Si el clasificador falla, queda “Registrada” y el alta no se pierde”. 

5. Aviso y confirmación. Se guarda el aviso “solicitud registrada” en notifications y se hace commit de todo junto. Si algo falla, rollback. 

6. Respuesta. El backend devuelve la solicitud en JSON. React muestra el folio y marca el listado como desactualizado para recargarlo. 

## Cómo y de dónde se recargan los datos 

La app nunca lee los datos desde el navegador: la fuente es siempre la API, y detrás de ella, la base de datos. Los datos se refrescan: 

- Por invalidación: Tras una acción que cambia datos (crear solicitud, poner en espera, corregir una clasificación) el hook marca la llave como desactualizada y TanStack Query vuelve a pedir esa lectura. 

- Por sondeo: El contador de avisos se consulta cada 30 segundos (INTERVALO_CONSULTA_MS); la lista se pide mientras la campana está abierta. 

- Al abrir la pantalla: las lectura se piden de nuevo si ya caducaron. La sesipon (GET /auth/me) se conserva 5 minutos. 

## Sesión & Permisos 

- Inicio de sesión: POST /auth/login verifica el correo y la contraseña contra el hash Argon2 guardado en users. 

- Donde queda la sesión: El JWT se entrega en una cookie Access_token con HttpOnly y SameSite=Lax. 

- Permisos: requiere_persmisson lee la cookie, carga el usuario y sus roles y consulta la matriz de core/permission.py. Sin sesión responde 401 y sin permiso 403. El frontend atiende el 401 cerrando la sesión. 

# Como correrlo 

1. Ubíquese en la raíz del proyecto 

2. Corra en una máquina Linux 

docker compose up --build -d docker compose exec backend alembic upgrade head docker compose exec backend python -m app.seeds all 

3. Ingrese, por ejemplo, con el usuario 


Administrador: "email": "amartinez@uaemex.mx", "password": "Prueba1234" Técnico: "email": "lhernandez@uaemex.mx", "password": " ClaveSegura#2026" Usuario normal: "email": "egarcia@uaemex.mx", "password": "ClaveSegura#2026" 





Especificaciones de lo que se desea desarrollar 
(#especificaciones-de-lo-que-se-desea-desarrollar)

Descripción de lo que se utilizó para el desarrollo

Arquitectura: React + TypeScript y FastAPI en capas 

Tecnologías utilizadas 

Justificación de las tecnologías 

¿Qué es FastAPI? 

Qué datos guarda el sistema 

Donde se capta cada dato 

Cómo se sube y se guarda registrar una solicitud

Cómo y de dónde se recargan los datos 

Sesión & Permisos 

Como correrlo  


## Especificaciones de lo que se desea desarrollar: 

Sistema web para registrar, clasificar, priorizar y dar seguimiento a incidencias de soporte técnico del DTIC para la facultad de ingeniería. Proyecto escolar. 

- Autenticación y roles: Login local para correos con terminación uaemex.mx. Roles con permisos (administrador, jefe de servicio, técnico, clasificador, auditor, solicitante). 

- Alta de solicitudes: Formulario del solicitante y registro asistido del técnico por teléfono o presencial (portal). 

- Prioridad: Se calcula con la matriz urgencia x impacto (de la prioridad 1 a la 4). 

- Clasificación automática: Propone categoría, urgencia e impacto por palabras clave y Naive Bayes en Python puro. Con confianza menos a 0.75 la solicitud va a la cola de revisión humana y cada corrección se guarda como ejemplo. 

- Seguimiento: Bitácora, diagnóstico, iniciar, resolver y confirmar. 

- Avisos: Notificaciones dentro de la app. 

- Administración y auditoria: Gestión de usuarios y bitácora de auditoría inmutable (triggers que bloquean cambios). 

# Descripción de lo que se utilizó para el desarrollo: 

La aplicación tiene tres contenedores: frontend, backend y base de datos. El frontend solo entrega los archivos de la aplicación; React corre el navegador, y es ese navegador el que llama a la API. Significa que el contenedor de frontend y el backend nunca hablan entre sí. 

El navegador descarga la app (hacia el frontend) y hace las llamadas a la API (backend). 



<!-- Start of picture text -->
<!-- End of picture text -->

1. Navegador → frontened (:4173). Descarga el HTML, JavaScript y CSS ya compilados. 

2. Navegador → backend(:8000). React llama a http://localhost:8000 con fetch. 

3. Backend → base de datos (:5432). Dentro de la red Docker el backend encuentra la base por el nombre del servicio, db. El compose fuerza DATABASE_HOST: db. 

4. db → volumen sigpi_db_data. Los datos que persisten fuera del contenedor. 

5. Carpetas → backend. Los bind mounts hacen que el contenedor vea el código. 





## Arquitectura: React + TypeScript y FastAPI en capas 

_Backend: FastAPI con arquitectura en capas_ 

|Capa|Paquete|Responsabilidad|
|---|---|---|
|Presentación<br>(API)|api/routers  * schemas<br>* dependencias|Recibe la petición HTTP, valida los esquemas<br>con Pydantic (biblioteca para validar y analizar<br>datos en tiempo de ejecución), invoca un<br>servicio y devuelve la respuesta. No contiene<br>reglas de negocio.|
|Aplicación<br>(servicios)|services/|Orquesta los casos de uso (registrar, clasificar,<br>asignar, escalar). Capa que coordina<br>repositorios e integraciones.|
|Dominio|domain/|Reglas puras y estados: matriz urgencia-<br>impacto, puntaje de idoneidad, reloj de SLA.<br>Sin dependencias de framework.|
|Acceso a<br>datos|repositories/ * models/<br>* almbic/|Modelos SQLAlchemy y repositorios que<br>encapsulan las consultas; las migraciones<br>versionan el esquema.|
|Integración|integrations/|Adaptadores aislados: directorio simulado<br>(tabla local con datos de prueba) y clasificador.|
|Transversal|core/|Configuración por entorno, seguridad (JWT y<br>roles), excepciones, registro de eventos y<br>auditoría.|



_Frontend: React + TypeScript_ 

|Elemento|Responsabilidad|
|---|---|
|app / routes|Enrutamiento (React Router), proveedores globales y protección de<br>rutas por rol.|
|features/<dominio>|Un directorio por dominio (solicitudes, clasificación, bandeja, sla,<br>catálogos, usuarios, usuarios, notificaciones) con sus páginas,<br>componentes y hooks|
|---|---|
|api/|Cliente tipado; los tipos TypeScript se generan del esquema<br>OpenAPI de FastAPI.|
|Estado del Servidor|TanStack Query para consultas y mutaciones; TanStack Table para<br>bandejas y listados.|
|Shared/ui|Componentes reutilizables (shadcn/ui) y utilidades sin dependencias<br>de un dominio.|
|Pruebas|Vitest con React Testing Library para components y hooks;<br>TypeScript estricto y ESLint en el pipeline CI|



## Tecnologías utilizadas 

|CAPA|TECNOLOGÍA|
|---|---|
|Backend|Pyton 3.14, FastAPI, SQLAlchemy (async), Alembic,<br>Pydantic, ReportLab (PDF)|
|Seguridad|JWT, has de contraseñas con Argon2|
|Base de datos|PostgreSQL 16|
|Frontend|React 19, TypeScript, Vite, React Router, Tailwind CSS 4<br>(Estilo shadcn/ui)|
|Clasificador|Pyton estándar: reglas más Naive Bayes multinomial|
|Calidad|Pytest, ruff (backend); vitest, prettier (frontend)|
|Infraestructura|Docker y Docker compose|



El fronted de Docker se sirve con pnpm dlx serve en el puerto 4173. 

## Justificación de las tecnologías 

|Tecnología|Para qué sirve|Por qué esta y no otra|
|---|---|---|
|Docker & Compose|Entornos idénticos en todas<br>las máquinas|Con un comando se<br>levantan los tres servicios.|
|PostgreSQL|Base de datos|La auditoría inalterable usa<br>triggers que bloqueen<br>cambios y TRUNCATE,<br>capacidad propia de<br>PostgreSQL.|
|FastAPI|La API|Valida con Pydantic y<br>genera el contrato<br>OpenAPI, del que el frontend toma sus tipos<br>(documentado en el plan de<br>implementación).|
|SQLAlchemy asíncrono,<br>asyncpg, Alembic|Acceso a datos y esquema<br>versionado|Alembic permite reproducir<br>el esquema en cualquier<br>equipo.|
|JWT & Argon2|Sesión & contraseñas|El token no guarda estado<br>en el servidor y encaja con<br>una página y una API en<br>orígenes distintos. Argon2<br>es un hash moderno contra<br>fuerza bruta.|
|Clasificador en Pyton|Proponer categoría,<br>urgencia e impacto|Así funciona de igual<br>manera en Docker, en CI y<br>con Python 3.14. No<br>depende de librerías de<br>aprendizaje automático.|
|React, TypeScript, Vite|La interfaz|React por sus componentes<br>reutilizables, buen<br>rendimiento y<br>actualizaciones ágiles,<br>además de un código claro<br>y ecosistema amplio.<br>TypeScript detecta errores<br>antes de ejecutar; Vite<br>permite el arranque<br>instantáneo (utiliza módulos<br>ESM nativos del<br>navegador).|
|TanStack, Query, Tailwind,<br>shadcn/ui|Datos del servidor y estilos|TanStack Query y shadcn/ui<br>evitan escribir a mano<br>cachés, estados de carga y<br>estilos.|
|Pnpm|Gestor de paquetes|Rápido y ahorra disco. Con<br>corepack se gestiona y fija<br>automáticamente las<br>versiones del gestor sin<br>necesidad de instalarlos<br>globalmente a mano.|
|Pytest, vitest, ruff, ESLint,<br>Prettier|Calidad|Vitest comparte la<br>configuración de Vite. ruff<br>y Prettier unifican el estilo<br>del equipo.|



# ¿Qué es FastAPI? 

La API actúa como intermediaria entre dos componentes de software para comunicarse entre sí. 

Las APIs web suele utilizar HTTP para solicitar mensajes de repuesta al servidor, y estos mensajes de respuesta pueden ser de cualquier formato soportado como XML, JSON, CSV, etc. 

Las APIs REST (transferencia de estado reprensentacional) son un estilo arquitectónico. 

La arquitectura REST especifica algunas directrices: 

1. Diseño cliente servidor. 

2. Apátrida: La responsabilidad de mantener los estados recae en los clientes. 

3. Cacheable: los datos de respuesta del servidor a una solicitud dada por un cliente estén etiquetados como cacheables o no. 

4. Interfaz uniforme. 

5. Sistema en capas 

6. Código bajo demanda 

FastAPI es un framework web en Python para crear APIs y servicios web. Se lanzó en 2018 como framework web de código abierto en Python. 

Es el framework más rápido de Python gracias a ASGI (Interfaz de Puerta de Enlace Servidor Asíncrona), que permite que la API FAST sosporte concurrencia y código asíncrono. 

Contiene documentación integrada: La interfaz gráfica de Swagger UI permite la documentación automática de la API mediante navegador. 

También validación de datos incorporada: FastAPI utiliza Pydantic para la validación de datos, lo que ahorra mucho tiempo. Decuelve un JSON con la razón de cualquier tipo de dato incorrecto. 

### **Creación de API sencilla** 

from fastapi import FastAPI app = FastAPI()@app.get("/") async def root(): return {"message": "to be or not to be"} 

- En el fragmento de código anterior, importamos la clase FastAPi desde el módulo fastapi que acabamos de instalar. 

- Luego creamos un objeto app de la clase FastAPI. 
 

- El @app.get("/") es responsable de la operación del camino, que es un decorador. Indica que la función siguiente es responsable de gestionar las solicitudes que van a la ruta "/" utilizando la operación get. 

- La operación get es una de las operaciones HTTP junto con Post, put y Patch, etc. 

- A continuación está la raíz de la función asíncrona, que devuelve un diccionario. 

**Nota:** La diferencia entre la función async/await y una función normal es que en una función async, la función se pausa mientras espera sus resultados y deja que otras funciones similares se ejecuten mientras tanto. 

### **Parámetros de ruta** 

Según los estándares de la API abierta, un parámetro de ruta es la parte variable de una ruta de URL. Apunta a una ubicación específica de un recurso dentro de una colección. 

from fastapi import FastAPI 

app = FastAPI()@app.get("/user/{user_id}")async def read_item(user_id:int):return {"user id": user_id} 

# Flujo 

Qué datos guarda el sistema 

|Grupo|Tablas|Qué guarda|
|---|---|---|
|Identidad|Users, roles, user_roles,<br>user_specialities|Personas, correo<br>institucional, contraseña<br>(hash), tipo de usuario,<br>nivel de soporte, carga<br>máxima, roles y<br>especialidades.|
|Organización y catálogos|Organizational_units,<br>service_areas, categories,<br>specialies, shifts|Unidades, áreas de servicio,<br>categorías de incidencia,<br>especialidades y turnos.|
|Solicitudes|Service_requests,<br>request_logs,<br>request_assigments,<br>request_sla_pauses|La solicitud (folio, título,<br>descripción, ubicación,<br>canal, estatus, urgencia,<br>impacto, prioridad y<br>confianza), bitácora.|
|Clasificación|Classification_results,<br>classification_corrections,<br>model_versions|Cada propuesta del<br>clasificador con su<br>confianza y versión, y las<br>correcciones humanas que<br>servirán como ejemplos de<br>reentrenamiento.| 
SLA|Service_level_agreements,<br>Service_level_versions|Acuerdos de nivel de<br>servicio y versiones<br>vigentes.|
|Avisos|Notifications_templates,<br>notifications|Plantillas de aviso, aviso<br>por destinatario y estado de<br>lectura.|
|Auditoria|Audit_logs|Quien cambió qué, desde<br>quéIP.|



No se guarda: 

- Sesión: vive en una cookie en el navegador. 

- Modelo del clasificador: Se construye en memoria al arrancar el backend, leyendo ml/data/dataset_v1.csv 

- Contrato PDF del SLA: Se genera con ReportLab en cada descarga. 

- Los logs 

## Donde se capta cada dato 

Los datos entran por formularios de React. Mientras una persona escribe, los valores viven en el estado del componente (memoria del navegador). 

_solicitud-form.tsx, registro-asistido-page.tsx,  EsperaDialog.tsx y Pantallas de clasificacion (revisión), users, catalog y sla para administrar._ 

La validación ocurre dos veces: primero en el navegador, para avisar rápido, y después en el backend con esquemas Pydantic, que es la que cuenta. Si falla, el backend responde un error uniforme con detail, code y request_id 

## Cómo se sube y se guarda registrar una solicitud 

1. Formulario → API. Apli/client.ts ejecuta apiFetch, que hace fetch(VITE_API_URL + ruta) con credentials: “include” (envía la cookie de sesión) y el cuerpo en JSON. 

2. Router. api/routers/solicitudes.py recibe POST /solicitudes, comprueba el permiso con require_permisson y valida el cuerpo con el esquema de schemas/request.py 

3. Registro. SolicitudesService._register valida el solicitante (existe y está activo) y la categoría, pide folio SIG-NNNN al repositorio y guarda la solicitud en estatus “registrada” junto con la primera entrada de la bitácora. 

4. Clasificación (dentro de un punto de guardado). El clasificador integrations/classificador_client.py propone categoría, urgencia e impacto con una confianza. Si la confianza alcanza un un¿mbral (0.75) la solicitud pasa a “Clasificada”: se aplica la propuesta, se calcula la prioridad con la matriz del domain/priority,py y se asigna la versión vigente del SLA. Sino lo alcanza, pasa a “Por revisar” y espera a una persona. Si el clasificador falla, queda “Registrada” y el alta no se pierde”. 

5. Aviso y confirmación. Se guarda el aviso “solicitud registrada” en notifications y se hace commit de todo junto. Si algo falla, rollback. 

6. Respuesta. El backend devuelve la solicitud en JSON. React muestra el folio y marca el listado como desactualizado para recargarlo. 

## Cómo y de dónde se recargan los datos 

La app nunca lee los datos desde el navegador: la fuente es siempre la API, y detrás de ella, la base de datos. Los datos se refrescan: 

- Por invalidación: Tras una acción que cambia datos (crear solicitud, poner en espera, corregir una clasificación) el hook marca la llave como desactualizada y TanStack Query vuelve a pedir esa lectura. 

- Por sondeo: El contador de avisos se consulta cada 30 segundos (INTERVALO_CONSULTA_MS); la lista se pide mientras la campana está abierta. 

- Al abrir la pantalla: las lectura se piden de nuevo si ya caducaron. La sesipon (GET /auth/me) se conserva 5 minutos. 

## Sesión & Permisos 

- Inicio de sesión: POST /auth/login verifica el correo y la contraseña contra el hash Argon2 guardado en users. 

- Donde queda la sesión: El JWT se entrega en una cookie Access_token con HttpOnly y SameSite=Lax. 

- Permisos: requiere_persmisson lee la cookie, carga el usuario y sus roles y consulta la matriz de core/permission.py. Sin sesión responde 401 y sin permiso 403. El frontend atiende el 401 cerrando la sesión. 

# Como correrlo 

1. Ubíquese en la raíz del proyecto 

2. Corra en una máquina Linux 

docker compose up --build -d docker compose exec backend alembic upgrade head docker compose exec backend python -m app.seeds all 

3. Ingrese, por ejemplo, con el usuario 


Administrador: "email": "amartinez@uaemex.mx", "password": "Prueba1234" Técnico: "email": "lhernandez@uaemex.mx", "password": " ClaveSegura#2026" Usuario normal: "email": "egarcia@uaemex.mx", "password": "ClaveSegura#2026" 



