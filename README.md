
# Backend - Gestión de Personal

## 1. Descripción

Este proyecto consiste en el desarrollo de un backend para la gestión de personal mediante una arquitectura de microservicios.

El sistema permite registrar cuentas, verificar correos electrónicos, iniciar sesión mediante correo y contraseña, Google o Facebook, administrar la información de las personas y generar reportes en PDF.

Los microservicios se desarrollaron con Node.js y Express, utilizando PostgreSQL en Supabase y Render como plataforma de despliegue.

## 2. Objetivo

Desarrollar un backend funcional que permita gestionar la información del personal, proteger el acceso mediante JWT y generar reportes PDF, aplicando validaciones, encapsulamiento, patrones de diseño y manejo de errores.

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
| EmailJS | Envío de códigos de verificación |
| bcryptjs | Protección de contraseñas y códigos |
| PDFKit | Generación de documentos PDF |
| Postman | Pruebas de endpoints |
| Git y GitHub | Control de versiones |

## 4. Arquitectura del sistema

El proyecto está dividido en tres microservicios independientes. Cada uno tiene su propia rama, dependencias, configuración y responsabilidad.

```mermaid
flowchart TD
    A[Cliente - Postman o React Native]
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
    A --> C
    A --> D
    B --> E
    B --> G
    B --> H
    B --> I
    C --> F
    D -->|HTTPS y JWT| C
    D --> J
```

El microservicio de autenticación genera el JWT. Los microservicios de gestión y reportes verifican el token antes de permitir el acceso a sus recursos.

El microservicio de reportes no tiene conexión directa con PostgreSQL. Obtiene la información mediante solicitudes HTTPS al microservicio de gestión.

## 5. Ramas del repositorio

| Rama | Responsabilidad |
|---|---|
| main | Documentación, scripts SQL, Postman y evidencias |
| srv-autenticacion | Registro, autenticación y verificación |
| srv-gestion | Administración de personas y relaciones |
| srv-reportes | Generación de reportes PDF |

Cada microservicio se desarrolla y despliega desde su propia rama.

## 6. Microservicios desplegados

| Microservicio | Puerto local | Plataforma |
|---|---|---|
| Autenticación | 3001 | Render |
| Gestión | 3000 | Render |
| Reportes | 3002 | Render |

### Autenticación

https://trabajo-final-nodejs-lr8q.onrender.com

### Gestión

https://srv-gestion-xgv6.onrender.com

### Reportes

https://srv-reportes-3l8w.onrender.com

Los servicios utilizan el plan gratuito de Render, por lo que la primera solicitud puede tardar mientras se inicia el servidor.

## 7. Base de datos

La base de datos se encuentra alojada en Supabase y está organizada en dos esquemas.

### Esquema authentication

| Tabla | Descripción |
|---|---|
| cuentas | Información de las cuentas registradas |
| verificaciones | Códigos de verificación de correo |
| identidades | Identidades de Google y Facebook |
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

Los scripts de creación y los datos ficticios se encuentran en la carpeta `parametrization`.

## 8. Instalación local

### Requisitos

- Node.js 20.12 o superior.
- NPM.
- Git.
- Cuenta de Supabase.
- Credenciales de Google, Facebook y EmailJS.
- Postman.

### Clonar el repositorio

```bash
git clone https://github.com/juan16378/TRABAJO_FINAL_NODEJS.git
cd TRABAJO_FINAL_NODEJS
```

### Microservicio de autenticación

```bash
git switch srv-autenticacion
npm ci
```

Crear el archivo `.env` utilizando `.env.example` como referencia y ejecutar:

```bash
npm start
```

Dirección local:

http://localhost:3001

### Microservicio de gestión

```bash
git switch srv-gestion
npm ci
```

Configurar el archivo `.env` correspondiente y ejecutar:

```bash
npm start
```

Dirección local:

http://localhost:3000

### Microservicio de reportes

```bash
git switch srv-reportes
npm ci
```

Configurar el archivo `.env` correspondiente y ejecutar:

```bash
npm start
```

Dirección local:

http://localhost:3002

Para ejecutar los tres servicios simultáneamente se recomienda utilizar tres copias independientes del repositorio, cada una con su rama y archivo `.env`.

## 9. Variables de entorno

### Autenticación

| Variable | Descripción |
|---|---|
| PORT | Puerto del servidor |
| DATABASE_URL | Conexión a PostgreSQL |
| JWT_SECRET | Clave para firmar y validar tokens |
| JWT_EXPIRES_IN | Tiempo de duración del token |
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

Los tres microservicios deben utilizar el mismo JWT_SECRET.

Las credenciales reales se almacenan en los archivos `.env` locales y en las variables de entorno de Render. No se incluyen en el repositorio.

## 10. Configuración de Google OAuth

1. Crear un proyecto en Google Cloud Console.
2. Configurar la pantalla de consentimiento OAuth.
3. Crear un cliente OAuth de tipo aplicación web.
4. Agregar los usuarios de prueba.
5. Configurar las direcciones de retorno autorizadas.
6. Guardar las credenciales en las variables de entorno.

### Dirección local

http://localhost:3001/api/auth/google/callback

### Dirección de producción

https://trabajo-final-nodejs-lr8q.onrender.com/api/auth/google/callback

Los permisos solicitados son:

- openid
- email
- profile

## 11. Configuración de Facebook OAuth

1. Crear una aplicación en Meta for Developers.
2. Configurar el inicio de sesión con Facebook.
3. Habilitar los permisos necesarios.
4. Configurar la dirección de retorno autorizada.
5. Guardar el identificador y la clave secreta en las variables de entorno.

### Dirección de producción

https://trabajo-final-nodejs-lr8q.onrender.com/api/auth/facebook/callback

Los permisos solicitados son:

- email
- public_profile

La aplicación se encuentra en modo de desarrollo, por lo que las pruebas se realizan con cuentas autorizadas en Meta.

## 12. Configuración de EmailJS

Para enviar los códigos de verificación se utiliza EmailJS desde el backend.

### Configuración

1. Crear una cuenta en EmailJS.
2. Conectar un servicio de correo electrónico.
3. Crear una plantilla de verificación.
4. Configurar las variables de la plantilla.
5. Agregar las credenciales al archivo `.env`.

### Variables de la plantilla

| Variable | Descripción |
|---|---|
| to_email | Correo del destinatario |
| to_name | Nombre del destinatario |
| codigo | Código de verificación |

El código de verificación tiene una duración máxima de 15 minutos y permite hasta cinco intentos.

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

### Ejemplo de inicio de sesión

```json
{
    "correo": "prueba@example.com",
    "password": "Prueba123"
}
```

## 14. Endpoints de gestión

Todas las rutas de gestión requieren un JWT válido.

### Usuarios

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/usuarios | Listar usuarios |
| GET | /api/usuarios/:id | Consultar usuario |
| POST | /api/usuarios | Registrar usuario |
| PUT | /api/usuarios/:id | Actualizar usuario |
| DELETE | /api/usuarios/:id | Eliminar usuario |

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

El reporte requiere un JWT válido y contiene:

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

Cuando una persona no tiene teléfonos o perfiles sociales, se muestra el texto "Sin registros".

### Paquete utilizado

Se utiliza PDFKit, instalado mediante:

```bash
npm install pdfkit
```

Este paquete permite generar documentos PDF directamente desde Node.js.

El reporte se descarga con el nombre:

`reporte_personas_AAAA-MM-DD.pdf`

## 16. Patrones de diseño

| Patrón | Implementación | Finalidad |
|---|---|---|
| Repository | Modelos de autenticación y gestión | Separar las consultas SQL de la lógica del negocio |
| Strategy | Servicio OAuth | Seleccionar el comportamiento de autenticación según Google o Facebook |
| Facade | Servicio de autenticación | Coordinar el registro, verificación, correo y generación de tokens |

Estos patrones permiten organizar el código, separar responsabilidades y facilitar el mantenimiento del sistema.

## 17. Organización por capas

Cada microservicio se organiza según sus responsabilidades.

| Capa | Responsabilidad |
|---|---|
| Routes | Definir los endpoints |
| Middlewares | Validar tokens y controlar errores |
| Controllers | Recibir solicitudes y enviar respuestas |
| Services | Ejecutar la lógica del negocio |
| Models | Realizar consultas a la base de datos |
| Entities | Representar y validar entidades |
| Config | Configurar conexiones y servicios |

El microservicio de reportes utiliza servicios HTTP en lugar de modelos de base de datos.

## 18. Validaciones

El sistema implementa las siguientes validaciones:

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

La eliminación de usuarios y teléfonos es lógica mediante el campo estado.

Las redes sociales no pueden eliminarse mientras tengan perfiles asociados.

## 19. Seguridad

Las principales medidas de seguridad implementadas son:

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

Para desplegar cada microservicio:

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

## 22. Pruebas con Postman

Las pruebas realizadas incluyen:

- Registro de cuentas.
- Verificación de correo electrónico.
- Reenvío de códigos.
- Inicio de sesión con correo y contraseña.
- Inicio de sesión con Google.
- Inicio de sesión con Facebook.
- Consulta del perfil autenticado.
- CRUD de usuarios.
- CRUD de teléfonos.
- CRUD de redes sociales.
- CRUD de perfiles sociales.
- Validación de datos incorrectos.
- Control de registros duplicados.
- Protección de rutas mediante JWT.
- Generación y descarga de reportes PDF.

La colección de Postman se encuentra en la carpeta `postman`.

## 23. Estructura de la rama main

```text
main/
├── README.md
├── parametrization/
│   ├── authentication.sql
│   ├── personal_management.sql
│   └── datos_ejemplo.sql
├── postman/
└── docs/
    ├── evidencias/
    └── reporte_ejemplo.pdf
```

## 24. Evidencias

Las capturas del desarrollo, las pruebas y los despliegues se encuentran en:

`docs/evidencias/`

El reporte generado desde el sistema desplegado se encuentra en:

`docs/reporte_ejemplo.pdf`

## 25. Conclusión

Durante el desarrollo de este proyecto se aplicaron conocimientos de Node.js, Express, PostgreSQL, autenticación, seguridad, patrones de diseño y arquitectura de microservicios.

Se desarrollaron tres servicios independientes que permiten autenticar cuentas, gestionar la información del personal y generar reportes PDF.

El proyecto permitió fortalecer los conocimientos sobre desarrollo backend, consumo de servicios externos, validaciones, control de versiones y despliegue de aplicaciones.

## Autor

Juan José Rodríguez

Aprendiz de Análisis y Desarrollo de Software

Ficha 3406204 - SENA
