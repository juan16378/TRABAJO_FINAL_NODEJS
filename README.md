# Backend - Gestión de Personal

## 1. Descripción del proyecto

Este proyecto consiste en el desarrollo de un backend para la gestión de personal mediante una arquitectura de microservicios.

El sistema permite registrar cuentas, verificar correos electrónicos, iniciar sesión mediante correo y contraseña, Google o Facebook, administrar la información de las personas y generar reportes en formato PDF.

Los microservicios fueron desarrollados con Node.js y Express, utilizando PostgreSQL en Supabase y Render como plataforma de despliegue.

## 2. Objetivo

Desarrollar un backend que permita gestionar la información del personal, proteger el acceso mediante JWT y generar reportes PDF, aplicando patrones de diseño, validaciones, encapsulamiento y manejo de errores.

## 3. Tecnologías utilizadas

| Tecnología | Función |
|---|---|
| Node.js | Entorno de ejecución |
| Express | Desarrollo de API REST |
| PostgreSQL | Base de datos relacional |
| Supabase | Alojamiento de la base de datos |
| Render | Despliegue de microservicios |
| JWT | Autenticación y protección de rutas |
| OAuth 2.0 | Inicio de sesión con Google y Facebook |
| EmailJS | Envío de correos de verificación |
| bcryptjs | Protección de contraseñas y códigos |
| PDFKit | Generación de documentos PDF |
| CORS | Configuración de acceso desde diferentes orígenes |
| Postman | Pruebas de los endpoints |
| Git y GitHub | Control de versiones |

## 4. Arquitectura del sistema

El sistema está dividido en tres microservicios independientes. Cada uno tiene su propia configuración, dependencias y responsabilidades.

```mermaid
flowchart TD
    A[Cliente]
    B[Microservicio de autenticación]
    C[Microservicio de gestión]
    D[Microservicio de reportes]
    E[Supabase - authentication]
    F[Supabase - personal_management]
    G[Google OAuth]
    H[Facebook OAuth]
    I[EmailJS]
    J[Documento PDF]

    A --> B
    A -->|JWT| C
    A -->|JWT| D
    B --> E
    B --> G
    B --> H
    B --> I
    C --> F
    D -->|HTTPS y JWT| C
    D --> J
```

El microservicio de autenticación genera los tokens JWT.

Los microservicios de gestión y reportes validan el token antes de permitir el acceso a sus recursos.

El microservicio de reportes no tiene conexión directa con la base de datos, ya que obtiene la información mediante solicitudes HTTPS al microservicio de gestión.

Las cuentas utilizadas para iniciar sesión son independientes de las personas registradas en el sistema de gestión.

## 5. Ramas del repositorio

| Rama | Responsabilidad |
|---|---|
| main | Documentación, scripts SQL, evidencias y reporte de ejemplo |
| srv-autenticacion | Registro, autenticación y verificación de cuentas |
| srv-gestion | Administración de personas, teléfonos y redes sociales |
| srv-reportes | Generación y descarga de reportes PDF |

Cada microservicio se desarrolla y despliega desde su propia rama.

Las ramas de los microservicios son independientes y no se fusionan con la rama main.

## 6. Microservicios desplegados

| Microservicio | Puerto local | Plataforma |
|---|---|---|
| Autenticación | 3001 | Render |
| Gestión | 3000 | Render |
| Reportes | 3002 | Render |

### Microservicio de autenticación

https://trabajo-final-nodejs-lr8q.onrender.com

### Microservicio de gestión

https://srv-gestion-xgv6.onrender.com

### Microservicio de reportes

https://srv-reportes-3l8w.onrender.com

Los microservicios utilizan el plan gratuito de Render, por lo que la primera solicitud puede tardar mientras se inicia el servidor.

Cada microservicio cuenta con una ruta principal GET / para comprobar su funcionamiento.

## 7. Base de datos

La base de datos se encuentra alojada en Supabase mediante PostgreSQL y está organizada en dos esquemas independientes.

### Esquema authentication

| Tabla | Descripción |
|---|---|
| cuentas | Información de las cuentas registradas |
| verificaciones | Códigos de verificación de correo |
| identidades | Identidades asociadas a Google y Facebook |
| oauth_estados | Estados de seguridad de OAuth |
| oauth_codigos | Códigos de intercambio por JWT |
| oauth_verificaciones | Verificación adicional de correos OAuth |

### Esquema personal_management

| Tabla | Descripción |
|---|---|
| usuario | Información de las personas |
| telefono | Teléfonos asociados a las personas |
| red_social | Redes sociales disponibles |
| perfil_social | Relación entre personas y redes sociales |

### Scripts SQL

Los archivos se encuentran en la carpeta `parametrization/`.

| Archivo | Función |
|---|---|
| authentication.sql | Creación del esquema y tablas de autenticación |
| personal_management.sql | Creación del esquema y tablas de gestión |
| datos_ejemplo.sql | Inserción de datos ficticios para pruebas |

Para configurar una nueva base de datos, ejecutar los archivos en el orden indicado desde el SQL Editor de Supabase.

La conexión desde los microservicios se realiza mediante el paquete postgres, utilizando el Session Pooler de Supabase y una conexión SSL.

## 8. Instalación local

### Requisitos

- Node.js 20.12 o superior. Se recomienda utilizar Node.js 24, versión utilizada durante el desarrollo.
- NPM.
- Git.
- Cuenta de Supabase.
- Credenciales de Google, Facebook y EmailJS.
- Postman para realizar pruebas.

### Microservicio de autenticación

```bash
git clone -b srv-autenticacion https://github.com/juan16378/TRABAJO_FINAL_NODEJS.git srv-autenticacion
cd srv-autenticacion
npm ci
```

Crear un archivo `.env` utilizando `.env.example` como referencia.

Iniciar el servidor:

```bash
npm start
```

Dirección local:

http://localhost:3001

### Microservicio de gestión

Desde otra terminal, ubicarse fuera de la carpeta del servicio anterior.

```bash
git clone -b srv-gestion https://github.com/juan16378/TRABAJO_FINAL_NODEJS.git srv-gestion
cd srv-gestion
npm ci
```

Configurar el archivo `.env` correspondiente.

```bash
npm start
```

Dirección local:

http://localhost:3000

### Microservicio de reportes

Desde otra terminal, ubicarse fuera de las carpetas anteriores.

```bash
git clone -b srv-reportes https://github.com/juan16378/TRABAJO_FINAL_NODEJS.git srv-reportes
cd srv-reportes
npm ci
```

Configurar el archivo `.env` correspondiente.

```bash
npm start
```

Dirección local:

http://localhost:3002

Para ejecutar los tres microservicios simultáneamente, cada uno debe estar en una carpeta independiente y ejecutarse desde su propia terminal.

## 9. Variables de entorno

### Autenticación

| Variable | Descripción |
|---|---|
| PORT | Puerto del servidor |
| DATABASE_URL | Conexión a PostgreSQL |
| JWT_SECRET | Clave para firmar y validar tokens |
| JWT_EXPIRES_IN | Duración del token |
| EMAILJS_SERVICE_ID | Identificador del servicio de correo |
| EMAILJS_TEMPLATE_ID | Identificador de la plantilla |
| EMAILJS_PUBLIC_KEY | Clave pública de EmailJS |
| EMAILJS_PRIVATE_KEY | Clave privada de EmailJS |
| GOOGLE_CLIENT_ID | Identificador de Google OAuth |
| GOOGLE_CLIENT_SECRET | Clave secreta de Google |
| GOOGLE_REDIRECT_URI | Dirección de retorno de Google |
| FACEBOOK_APP_ID | Identificador de Facebook |
| FACEBOOK_APP_SECRET | Clave secreta de Facebook |
| FACEBOOK_REDIRECT_URI | Dirección de retorno de Facebook |
| APP_REDIRECT_URL | Dirección de retorno del resultado OAuth |
| CORS_ORIGIN | Orígenes permitidos para realizar solicitudes |
| NODE_ENV | Entorno de ejecución |

### Gestión

| Variable | Descripción |
|---|---|
| PORT | Puerto del servidor |
| DATABASE_URL | Conexión a PostgreSQL |
| JWT_SECRET | Clave para validar tokens |
| CORS_ORIGIN | Orígenes permitidos para realizar solicitudes |
| NODE_ENV | Entorno de ejecución |

### Reportes

| Variable | Descripción |
|---|---|
| PORT | Puerto del servidor |
| JWT_SECRET | Clave para validar tokens |
| GESTION_URL | Dirección del microservicio de gestión |
| CORS_ORIGIN | Orígenes permitidos para realizar solicitudes |
| NODE_ENV | Entorno de ejecución |

Los tres microservicios deben utilizar el mismo `JWT_SECRET`.

Para las pruebas locales, `GESTION_URL` puede apuntar a:

```env
GESTION_URL=http://localhost:3000
```

En producción se utiliza:

```env
GESTION_URL=https://srv-gestion-xgv6.onrender.com
```

Las credenciales reales se almacenan en los archivos `.env` locales y en las variables de entorno de Render.

Los archivos `.env` no se incluyen en el repositorio.

### Configuración de CORS

Los tres microservicios permiten configurar los orígenes autorizados mediante la variable `CORS_ORIGIN`.

Actualmente se utiliza:

```env
CORS_ORIGIN=*
```

Esta configuración permite solicitudes desde cualquier origen.

También se pueden establecer orígenes específicos separados por comas:

```env
CORS_ORIGIN=http://localhost:8081,http://localhost:5173
```

La configuración puede modificarse desde las variables de entorno sin cambiar el código fuente.

CORS no reemplaza la autenticación. Los endpoints protegidos siguen requiriendo un JWT válido.

El microservicio de reportes también permite consultar el encabezado Content-Disposition, utilizado para identificar el nombre del archivo PDF.

## 10. Configuración de Google OAuth

1. Crear un proyecto en Google Cloud Console.
2. Configurar la pantalla de consentimiento OAuth.
3. Crear un cliente OAuth de tipo aplicación web.
4. Agregar los usuarios de prueba.
5. Configurar las direcciones de retorno autorizadas.
6. Guardar las credenciales en las variables de entorno.

### Dirección de retorno local

http://localhost:3001/api/auth/google/callback

### Dirección de retorno en producción

https://trabajo-final-nodejs-lr8q.onrender.com/api/auth/google/callback

### Permisos solicitados

- openid
- email
- profile

Las pruebas se realizan con las cuentas autorizadas en la configuración de Google OAuth.

## 11. Configuración de Facebook OAuth

1. Crear una aplicación en Meta for Developers.
2. Configurar el inicio de sesión con Facebook.
3. Habilitar los permisos necesarios.
4. Configurar la dirección de retorno autorizada.
5. Guardar las credenciales en las variables de entorno.

### Dirección de retorno local

http://localhost:3001/api/auth/facebook/callback

### Dirección de retorno en producción

https://trabajo-final-nodejs-lr8q.onrender.com/api/auth/facebook/callback

### Permisos solicitados

- email
- public_profile

La aplicación se encuentra en modo de desarrollo, por lo que las pruebas se realizan con cuentas autorizadas en Meta.

### Resultado de autenticación OAuth

La variable `APP_REDIRECT_URL` en el entorno local utiliza:

http://localhost:3001/api/auth/oauth/resultado

En producción utiliza:

https://trabajo-final-nodejs-lr8q.onrender.com/api/auth/oauth/resultado

El código recibido se intercambia por un JWT mediante el endpoint `/api/auth/oauth/token`.

El JWT no se envía directamente en la URL.

Los códigos de intercambio tienen una duración máxima de cinco minutos y son de un solo uso.

Cuando es necesario comprobar la propiedad del correo electrónico, se solicita una verificación adicional mediante EmailJS.

El sistema permite vincular diferentes proveedores de autenticación a una misma cuenta, evitando registros duplicados por correo electrónico.

## 12. Configuración de EmailJS

EmailJS se utiliza desde el backend para enviar los códigos de verificación.

### Configuración

1. Crear una cuenta en EmailJS.
2. Conectar un servicio de correo electrónico.
3. Crear una plantilla de verificación.
4. Configurar las variables de la plantilla.
5. Habilitar las solicitudes desde aplicaciones que no son navegadores.
6. Agregar las credenciales a las variables de entorno.

### Variables de la plantilla

| Variable | Descripción |
|---|---|
| to_email | Correo del destinatario |
| to_name | Nombre del destinatario |
| codigo | Código de verificación |

El código de verificación tiene una duración de 15 minutos, es de un solo uso y permite hasta cinco intentos.

El reenvío de un código invalida el código anterior.

Los códigos se almacenan mediante hash para evitar guardar directamente su valor original.

## 13. Endpoints de autenticación

| Método | Endpoint | Descripción |
|---|---|---|
| POST | /api/auth/registro | Registrar una cuenta |
| POST | /api/auth/verificar | Verificar el correo |
| POST | /api/auth/reenviar-verificacion | Reenviar código |
| POST | /api/auth/login | Iniciar sesión |
| GET | /api/auth/perfil | Consultar cuenta autenticada |
| GET | /api/auth/google | Iniciar sesión con Google |
| GET | /api/auth/google/callback | Procesar respuesta de Google |
| GET | /api/auth/facebook | Iniciar sesión con Facebook |
| GET | /api/auth/facebook/callback | Procesar respuesta de Facebook |
| POST | /api/auth/oauth/verificar-correo | Verificar correo de OAuth |
| POST | /api/auth/oauth/token | Intercambiar código por JWT |
| GET | /api/auth/oauth/resultado | Consultar resultado OAuth |

### Ejemplo de registro

```json
{
    "nombre": "Usuario Prueba",
    "correo": "prueba@example.com",
    "password": "Prueba123"
}
```

### Ejemplo de verificación

```json
{
    "correo": "prueba@example.com",
    "codigo": "CODIGO_RECIBIDO"
}
```

### Ejemplo de inicio de sesión

```json
{
    "correo": "prueba@example.com",
    "password": "Prueba123"
}
```

### Ejemplo de reenvío de código

```json
{
    "correo": "prueba@example.com"
}
```

### Verificación adicional de correo OAuth

```json
{
    "solicitud": "SOLICITUD_RECIBIDA",
    "codigo": "CODIGO_RECIBIDO"
}
```

### Intercambio de código OAuth

```json
{
    "codigo": "CODIGO_OAUTH"
}
```

El intercambio del código devuelve el token JWT y la información pública de la cuenta autenticada.

Los datos anteriores son ejemplos y no corresponden a credenciales reales de acceso.

## 14. Endpoints de gestión

Todas las rutas de gestión requieren un JWT válido.

El token debe enviarse mediante el encabezado:

```text
Authorization: Bearer TOKEN
```

### Usuarios

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/usuarios | Listar usuarios |
| GET | /api/usuarios/:id | Consultar usuario |
| POST | /api/usuarios | Registrar usuario |
| PUT | /api/usuarios/:id | Actualizar usuario |
| DELETE | /api/usuarios/:id | Eliminar usuario |

### Ejemplo de registro de usuario

```json
{
    "nombre": "Daniel",
    "apellido": "Restrepo",
    "fecha_nacimiento": "2001-05-15",
    "ciudad": "Copacabana"
}
```

La consulta individual de un usuario incluye sus teléfonos y perfiles sociales asociados.

### Teléfonos

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/telefonos | Listar teléfonos |
| GET | /api/telefonos/usuario/:usuarioId | Consultar teléfonos por usuario |
| POST | /api/telefonos | Registrar teléfono |
| PUT | /api/telefonos/:id | Actualizar teléfono |
| DELETE | /api/telefonos/:id | Eliminar teléfono |

### Ejemplo de registro de teléfono

```json
{
    "usuario_id": 1,
    "numero": "3101234567",
    "tipo": "Celular"
}
```

Los tipos de teléfono permitidos son Celular, Fijo, Trabajo y Otro.

### Redes sociales

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/redes-sociales | Listar redes sociales |
| POST | /api/redes-sociales | Registrar red social |
| PUT | /api/redes-sociales/:id | Actualizar red social |
| DELETE | /api/redes-sociales/:id | Eliminar red social |

### Ejemplo de registro de red social

```json
{
    "nombre": "Telegram"
}
```

### Perfiles sociales

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/perfiles-sociales | Listar perfiles |
| GET | /api/perfiles-sociales/usuario/:usuarioId | Consultar perfiles por usuario |
| POST | /api/perfiles-sociales | Registrar perfil |
| PUT | /api/perfiles-sociales/:redSocialId/:usuarioId | Actualizar perfil |
| DELETE | /api/perfiles-sociales/:redSocialId/:usuarioId | Eliminar perfil |

### Ejemplo de registro de perfil social

```json
{
    "usuario_id": 1,
    "red_social_id": 4,
    "url_perfil": "https://example.com/perfil"
}
```

Cada persona puede tener un perfil por cada red social.

## 15. Endpoints de reportes

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/reportes/personas | Generar y descargar reporte PDF |

El reporte requiere un JWT válido.

### Funcionamiento

1. El microservicio recibe y valida el JWT.
2. Consulta la información del microservicio de gestión.
3. Organiza los usuarios, teléfonos y perfiles sociales.
4. Genera el documento mediante PDFKit.
5. Devuelve el archivo PDF al cliente.

### Contenido del reporte

- Título del documento.
- Fecha y hora de generación.
- Correo de la cuenta solicitante.
- Total de personas activas.
- Nombre completo.
- Fecha de nacimiento.
- Edad.
- Ciudad.
- Teléfonos disponibles, tipos y estados.
- Perfiles sociales.
- Numeración de páginas.

Cuando una persona no tiene teléfonos o perfiles sociales, se muestra el mensaje "Sin registros".

El servicio contempla la generación de un documento informativo cuando no existen personas activas.

### Paquete utilizado

Para generar el documento se utiliza PDFKit, instalado mediante:

```bash
npm install pdfkit
```

Este paquete permite generar documentos PDF directamente desde Node.js.

El archivo generado se descarga con el nombre:

`reporte_personas_AAAA-MM-DD.pdf`

### Encabezados de respuesta

```text
Content-Type: application/pdf
Content-Disposition: attachment
```

El encabezado Content-Disposition incluye el nombre del archivo generado.

### Reporte de ejemplo

[Consultar reporte PDF](docs/reporte_ejemplo.pdf)

## 16. Patrones de diseño

| Patrón | Microservicio y archivo | Problema que resuelve | Justificación |
|---|---|---|---|
| Repository | Gestión - src/models/usuariomodel.js, telefonomodel.js, redsocialmodel.js y perfilsocialmodel.js | Separación de las consultas SQL y la lógica del negocio | Centraliza el acceso a los datos y facilita el mantenimiento de las consultas |
| Strategy | Autenticación - src/services/oauthservice.js, googleservice.js y facebookservice.js | Manejo de diferentes proveedores de autenticación | Permite utilizar diferentes estrategias de autenticación mediante operaciones comunes |
| Facade | Autenticación - src/services/authservice.js | Coordinación de diferentes operaciones de autenticación | Simplifica el acceso a las operaciones de registro, verificación e inicio de sesión |

### Repository

Los modelos se encargan de realizar las consultas a PostgreSQL, evitando que los controladores tengan que manejar directamente las instrucciones SQL.

También se utiliza en autenticación mediante el archivo `src/models/cuenta.model.js`.

### Strategy

El servicio OAuth selecciona el proveedor correspondiente mediante el método `obtenerProveedor()`.

GoogleService y FacebookService implementan operaciones comunes para generar la URL de autenticación, obtener el token del proveedor y consultar la información del usuario.

Esto permite utilizar diferentes proveedores sin duplicar todo el flujo de autenticación.

### Facade

AuthService ofrece métodos que simplifican las operaciones de autenticación.

Internamente coordina los modelos, las validaciones, el envío de correos, la generación de códigos y la creación de tokens JWT.

Los controladores pueden utilizar estos métodos sin conocer todos los procesos internos.

Estos patrones buscan separar responsabilidades, reducir la dependencia entre componentes y facilitar el mantenimiento del código.

## 17. Organización por capas

Los microservicios se organizan de acuerdo con sus responsabilidades.

| Capa | Responsabilidad |
|---|---|
| Routes | Definir los endpoints |
| Middlewares | Validar tokens y controlar errores |
| Controllers | Recibir solicitudes y enviar respuestas |
| Services | Ejecutar la lógica del negocio |
| Models | Realizar consultas a la base de datos |
| Entities | Representar y validar entidades |
| Config | Configurar conexiones y servicios |

El microservicio de reportes utiliza servicios HTTP para obtener la información en lugar de consultar directamente la base de datos.

### Encapsulamiento

El encapsulamiento se implementa mediante clases con atributos privados, constructores, getters y setters.

| Microservicio | Entidad | Archivo |
|---|---|---|
| Autenticación | Cuenta | src/entities/cuenta.js |
| Gestión | Usuario | src/entities/usuario.js |
| Gestión | Telefono | src/entities/telefono.js |
| Gestión | RedSocial | src/entities/redsocial.js |
| Gestión | PerfilSocial | src/entities/perfilsocial.js |

La clase Cuenta protege los atributos nombre, correo y contraseña mediante campos privados.

Los setters validan la información antes de asignarla y los getters permiten consultar los datos autorizados.

La contraseña no cuenta con un getter público. Su hash se genera mediante el método `generarPasswordHash()`.

El método `toJSON()` de la clase Cuenta devuelve únicamente el nombre y el correo.

La entidad Cuenta se utiliza directamente en AuthService durante el registro.

Las entidades de gestión también validan sus atributos antes de almacenar o actualizar la información.

## 18. Validaciones

El sistema incluye las siguientes validaciones:

- Correos electrónicos válidos.
- Normalización de correos mediante trim y conversión a minúsculas.
- Contraseñas con mínimo ocho caracteres, mayúsculas, minúsculas y números.
- Contraseñas con un máximo de 72 bytes para bcrypt.
- Códigos de verificación con vencimiento.
- Identificadores positivos.
- Campos obligatorios.
- Longitudes máximas de los campos.
- Fechas de nacimiento válidas y no futuras.
- Teléfonos entre siete y quince dígitos.
- Prefijo internacional opcional en los teléfonos.
- Tipos de teléfono permitidos.
- URLs de perfiles sociales válidas con HTTP o HTTPS.
- Control de registros duplicados.
- Validación de relaciones entre tablas.
- Validación de tokens JWT.

La edad se calcula automáticamente desde el servidor.

La eliminación de usuarios y teléfonos es lógica mediante el campo `estado`.

Las consultas de gestión excluyen los registros inactivos correspondientes.

Las redes sociales no pueden eliminarse mientras tengan perfiles asociados.

Los perfiles sociales no pueden duplicarse para una misma persona y red social.

Los valores de edad, estado inicial y verificación de cuentas son controlados por el servidor.

## 19. Seguridad

Las medidas de seguridad implementadas incluyen:

- Contraseñas protegidas mediante bcrypt.
- Códigos de verificación almacenados como hash.
- Tokens JWT firmados mediante HS256.
- Tiempo de expiración configurable para JWT.
- Validación del parámetro state en OAuth.
- Estados OAuth aleatorios y de un solo uso.
- Códigos OAuth de intercambio con vencimiento.
- Verificación adicional de correo cuando corresponde.
- Vinculación de identidades mediante cuentas verificadas.
- Consultas SQL parametrizadas.
- Transacciones para operaciones relacionadas.
- Protección de rutas mediante middleware.
- Variables de entorno para credenciales.
- Limitación de solicitudes de autenticación.
- Campos privados en las entidades de autenticación y gestión.
- Configuración de CORS mediante variables de entorno.
- Conexiones HTTPS en producción.
- Manejo centralizado de errores.

Los tokens JWT no se envían directamente mediante las direcciones URL de OAuth.

Las contraseñas y sus hashes no se incluyen en las respuestas públicas de autenticación.

## 20. Manejo de errores

Los microservicios utilizan una estructura común para responder errores.

```json
{
    "error": "Mensaje del error",
    "detalles": []
}
```

Los controladores utilizan bloques try/catch para enviar los errores al middleware correspondiente.

El middleware centralizado determina el código HTTP y devuelve la respuesta.

Los errores internos del servidor no exponen información privada de la base de datos ni credenciales.

### Códigos HTTP

| Código | Descripción |
|---|---|
| 200 | Solicitud exitosa |
| 201 | Registro creado |
| 400 | Datos inválidos |
| 401 | Autenticación requerida o inválida |
| 403 | Cuenta no verificada |
| 404 | Recurso no encontrado |
| 409 | Conflicto o registro duplicado |
| 429 | Límite de solicitudes alcanzado |
| 500 | Error interno del servidor |
| 502 | Error de un servicio externo |
| 503 | Servicio no disponible |

El microservicio de reportes contempla respuestas de error en formato JSON cuando no puede obtener correctamente la información del microservicio de gestión.

## 21. Despliegue en Render

Cada microservicio se encuentra desplegado de manera independiente.

### Configuración del despliegue

1. Crear un Web Service en Render.
2. Conectar el repositorio de GitHub.
3. Seleccionar la rama correspondiente.
4. Seleccionar Node como entorno de ejecución.
5. Configurar el comando de construcción.
6. Configurar el comando de inicio.
7. Agregar las variables de entorno.
8. Realizar el despliegue.

### Comando de construcción

```bash
npm ci
```

### Comando de inicio

```bash
npm start
```

Render asigna automáticamente el puerto de producción.

Para el entorno de producción se utiliza:

```env
NODE_ENV=production
CORS_ORIGIN=*
```

Las variables de entorno se configuran desde la sección Environment de cada microservicio.

Los cambios realizados en las ramas correspondientes permiten actualizar los servicios mediante los despliegues automáticos de Render.

## 22. Pruebas realizadas

Las pruebas se realizaron mediante Postman y el navegador, utilizando los microservicios en el entorno local y en los despliegues de Render.

### Pruebas de autenticación

| Prueba | Resultado |
|---|---|
| Registro de cuenta | Correcto |
| Registro con correo inválido | 400 Bad Request |
| Verificación de correo | Correcto |
| Reenvío de código | Correcto |
| Inicio de sesión JWT | Correcto |
| Consulta de perfil autenticado | Correcto |
| Inicio de sesión con Google | Correcto |
| Inicio de sesión con Facebook | Correcto |
| Intercambio de código OAuth por JWT | Correcto |
| Vinculación de identidades | Correcto |
| Reutilización de código OAuth | Rechazada |
| Límite de solicitudes | 429 Too Many Requests |

### Pruebas de gestión

| Prueba | Resultado |
|---|---|
| Listar usuarios | Correcto |
| Consultar usuario individual | Correcto |
| Registrar usuario | Correcto |
| Actualizar usuario | Correcto |
| Eliminar usuario | Correcto |
| Listar teléfonos | Correcto |
| Registrar teléfono | Correcto |
| Actualizar teléfono | Correcto |
| Eliminar teléfono | Correcto |
| Listar redes sociales | Correcto |
| Registrar red social | Correcto |
| Actualizar red social | Correcto |
| Eliminar red social sin perfiles | Correcto |
| Eliminar red social con perfiles | 409 Conflict |
| Listar perfiles sociales | Correcto |
| Registrar perfil social | Correcto |
| Actualizar perfil social | Correcto |
| Eliminar perfil social | Correcto |
| Registrar perfil duplicado | 409 Conflict |
| Registrar fecha futura | 400 Bad Request |
| Registrar teléfono inválido | 400 Bad Request |
| Registrar URL inválida | 400 Bad Request |
| Acceso sin token | 401 Unauthorized |
| Acceso con token inválido | 401 Unauthorized |

### Pruebas de reportes

| Prueba | Resultado |
|---|---|
| Generación de reporte PDF | Correcto |
| Descarga del documento | Correcto |
| Acceso con JWT válido | Correcto |
| Acceso sin token | 401 Unauthorized |
| Integración con el microservicio de gestión | Correcto |

### Pruebas finales de integración

Después de implementar el encapsulamiento en autenticación y la configuración de CORS, se realizaron nuevamente las pruebas de registro, verificación de correo, inicio de sesión, Google, Facebook, consulta de usuarios y generación de reportes.

Se comprobó que el JWT obtenido desde autenticación permite acceder a los microservicios de gestión y reportes.

Los escenarios de reporte sin personas activas y caída del microservicio de gestión están contemplados en el código, pero no se realizaron pruebas finales específicas de estos casos.

Las capturas principales de las pruebas se encuentran en la carpeta `docs/evidencias/`.

## 23. Evidencias

Las evidencias incluyen:

- Registro y verificación de cuentas.
- Inicio de sesión con correo, Google y Facebook.
- Recepción del correo de verificación.
- Operaciones de gestión de personal.
- Generación de reportes PDF.
- Validación de acceso sin token.
- Despliegue de los tres microservicios.
- Panel de administración de Render.

[Consultar evidencias](docs/evidencias/)

## 24. Estructura de la rama main

```text
main/
├── README.md
├── parametrization/
│   ├── authentication.sql
│   ├── personal_management.sql
│   └── datos_ejemplo.sql
└── docs/
    ├── evidencias/
    │   ├── 01-registro-cuenta.png
    │   ├── 02-verificacion-correo.png
    │   ├── 03-login-jwt.png
    │   ├── 04-login-google.png
    │   ├── 05-login-facebook.png
    │   ├── 06-listar-usuarios.png
    │   ├── 07-registrar-usuario.png
    │   ├── 08-actualizar-usuario.png
    │   ├── 09-eliminar-usuario.png
    │   ├── 10-listar-telefonos.png
    │   ├── 11-listar-redes-sociales.png
    │   ├── 12-listar-perfiles-sociales.png
    │   ├── 13-reporte-pdf.png
    │   ├── 14-acceso-sin-token.png
    │   ├── Microservicio de autenticación.png
    │   ├── Microservicio de gestión.png
    │   ├── Microservicio de reportes.png
    │   ├── Panel de Render.png
    │   └── correo-verificacion.png
    └── reporte_ejemplo.pdf
```

## 25. Conclusión

Durante el desarrollo de este proyecto se aplicaron conocimientos de Node.js, Express, PostgreSQL, autenticación, seguridad y arquitectura de microservicios.

Se desarrollaron tres servicios independientes que permiten autenticar cuentas, gestionar la información del personal y generar reportes PDF.

También se implementaron patrones de diseño, encapsulamiento, validaciones, manejo centralizado de errores y configuración mediante variables de entorno.

El proyecto permitió fortalecer los conocimientos sobre desarrollo backend, consumo de servicios externos, control de versiones, integración de microservicios y despliegue de aplicaciones.

## Autor

**Juan José Rodríguez**

Aprendiz de Análisis y Desarrollo de Software

Ficha 3406204 - SENA