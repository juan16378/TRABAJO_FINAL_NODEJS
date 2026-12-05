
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

## 5. Ramas del repositorio

| Rama | Responsabilidad |
|---|---|
| main | Documentación, scripts SQL, evidencias y reporte de ejemplo |
| srv-autenticacion | Registro, autenticación y verificación de cuentas |
| srv-gestion | Administración de personas, teléfonos y redes sociales |
| srv-reportes | Generación y descarga de reportes PDF |

Cada microservicio se desarrolla y despliega desde su propia rama.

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

### Gestión

| Variable | Descripción |
|---|---|
| PORT | Puerto del servidor |
| DATABASE_URL | Conexión a PostgreSQL |
| JWT_SECRET | Clave para validar tokens |

### Reportes

| Variable | Descripción |
|---|---|
| PORT | Puerto del servidor |
| JWT_SECRET | Clave para validar tokens |
| GESTION_URL | Dirección del microservicio de gestión |

Los tres microservicios deben utilizar el mismo `JWT_SECRET`.

Para las pruebas locales, `GESTION_URL` puede apuntar a `http://localhost:3000`.

En producción, se utiliza la dirección HTTPS del microservicio de gestión.

Las credenciales reales se almacenan en los archivos `.env` y en las variables de entorno de Render. Estos archivos no se incluyen en el repositorio.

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

La variable `APP_REDIRECT_URL` se encuentra configurada en producción con la siguiente dirección:

https://trabajo-final-nodejs-lr8q.onrender.com/api/auth/oauth/resultado

El código recibido se intercambia por un JWT mediante el endpoint `/api/auth/oauth/token`.

El JWT no se envía directamente en la URL.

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

### Intercambio de código OAuth

```json
{
    "codigo": "CODIGO_OAUTH"
}
```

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

### Teléfonos

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/telefonos | Listar teléfonos |
| GET | /api/telefonos/usuario/:usuarioId | Consultar teléfonos por usuario |
| POST | /api/telefonos | Registrar teléfono |
| PUT | /api/telefonos/:id | Actualizar teléfono |
| DELETE | /api/telefonos/:id | Eliminar teléfono |

### Redes sociales

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/redes-sociales | Listar redes sociales |
| POST | /api/redes-sociales | Registrar red social |
| PUT | /api/redes-sociales/:id | Actualizar red social |
| DELETE | /api/redes-sociales/:id | Eliminar red social |

### Perfiles sociales

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/perfiles-sociales | Listar perfiles |
| GET | /api/perfiles-sociales/usuario/:usuarioId | Consultar perfiles por usuario |
| POST | /api/perfiles-sociales | Registrar perfil |
| PUT | /api/perfiles-sociales/:redSocialId/:usuarioId | Actualizar perfil |
| DELETE | /api/perfiles-sociales/:redSocialId/:usuarioId | Eliminar perfil |

## 15. Endpoints de reportes

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/reportes/personas | Generar y descargar reporte PDF |

El reporte requiere un JWT válido.

### Contenido del reporte

- Título del documento.
- Fecha y hora de generación.
- Correo de la cuenta solicitante.
- Total de personas activas.
- Nombre completo.
- Fecha de nacimiento.
- Edad.
- Ciudad.
- Teléfonos, tipos y estados.
- Perfiles sociales.
- Numeración de páginas.

Cuando una persona no tiene teléfonos o perfiles sociales, se muestra el mensaje "Sin registros".

### Paquete utilizado

Para generar el documento se utiliza PDFKit, instalado mediante:

```bash
npm install pdfkit
```

Este paquete permite generar documentos PDF directamente desde Node.js.

El archivo generado se descarga con el nombre:

`reporte_personas_AAAA-MM-DD.pdf`

### Reporte de ejemplo

[Consultar reporte PDF](docs/reporte_ejemplo.pdf)

## 16. Patrones de diseño

| Patrón | Microservicio y archivo | Problema que resuelve | Justificación |
|---|---|---|---|
| Repository | Gestión - src/models/usuariomodel.js, telefonomodel.js, redsocialmodel.js y perfilsocialmodel.js | Separación de las consultas SQL y la lógica del negocio | Centraliza el acceso a los datos y facilita el mantenimiento de las consultas |
| Strategy | Autenticación - src/services/oauthservice.js | Manejo de diferentes proveedores de autenticación | Permite seleccionar el comportamiento correspondiente a Google o Facebook |
| Facade | Autenticación - src/services/authservice.js | Coordinación de diferentes operaciones de autenticación | Simplifica el acceso a las operaciones de registro, verificación e inicio de sesión |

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

## 18. Validaciones

El sistema incluye las siguientes validaciones:

- Correos electrónicos válidos.
- Contraseñas con mínimo ocho caracteres, mayúsculas, minúsculas y números.
- Códigos de verificación con vencimiento.
- Identificadores positivos.
- Campos obligatorios.
- Fechas de nacimiento válidas y no futuras.
- Teléfonos entre siete y quince dígitos.
- Tipos de teléfono permitidos.
- URLs de perfiles sociales válidas.
- Control de registros duplicados.
- Validación de relaciones entre tablas.
- Validación de tokens JWT.

La edad se calcula automáticamente desde el servidor.

La eliminación de usuarios y teléfonos es lógica mediante el campo `estado`.

Las redes sociales no pueden eliminarse mientras tengan perfiles asociados.

## 19. Seguridad

Las medidas de seguridad implementadas incluyen:

- Contraseñas protegidas mediante bcrypt.
- Códigos de verificación almacenados como hash.
- Tokens JWT firmados mediante HS256.
- Validación del parámetro state en OAuth.
- Códigos OAuth de un solo uso.
- Consultas SQL parametrizadas.
- Protección de rutas mediante middleware.
- Variables de entorno para credenciales.
- Limitación de solicitudes de autenticación.
- Campos privados en las entidades de gestión.
- Manejo centralizado de errores.

## 20. Manejo de errores

Los microservicios utilizan una estructura común para responder errores.

```json
{
    "error": "Mensaje del error",
    "detalles": []
}
```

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
```

## 22. Pruebas realizadas

Las pruebas se realizaron mediante Postman y el navegador, utilizando los microservicios desplegados en Render.

| Prueba | Resultado |
|---|---|
| Registro de cuenta | Correcto |
| Verificación de correo | Correcto |
| Inicio de sesión JWT | Correcto |
| Inicio de sesión con Google | Correcto |
| Inicio de sesión con Facebook | Correcto |
| Listar usuarios | Correcto |
| Registrar usuario | Correcto |
| Actualizar usuario | Correcto |
| Eliminar usuario | Correcto |
| Listar teléfonos | Correcto |
| Listar redes sociales | Correcto |
| Listar perfiles sociales | Correcto |
| Generación de reporte PDF | Correcto |
| Acceso sin token | 401 Unauthorized |

Las capturas de estas pruebas se encuentran en la carpeta `docs/evidencias/`.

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

El proyecto permitió fortalecer los conocimientos sobre desarrollo backend, consumo de servicios externos, validaciones, control de versiones y despliegue de aplicaciones.

## Autor

**Juan José Rodríguez**

Aprendiz de Análisis y Desarrollo de Software

Ficha 3406204 - SENA