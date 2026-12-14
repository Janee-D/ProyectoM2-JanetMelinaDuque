# miniblog-api

API REST de un miniblog sobre moda y diseñadores. Permite gestionar **autores** y sus **posts** (crear, listar, ver, actualizar y borrar), con datos guardados en PostgreSQL. Proyecto del Módulo 2 (backend) de Henry, Full Stack Developer.

**Tecnologías:** Node.js, Express 4, `pg` (PostgreSQL), `dotenv`, Swagger UI. Tests con `vitest` y `supertest`.

## Demo en producción

- **API:** https://proyectom2-janetmelinaduque-production.up.railway.app
- **Swagger UI:** https://proyectom2-janetmelinaduque-production.up.railway.app/api-docs

> En el plan Free de Railway la app se duerme cuando no se usa: si la primera consulta tarda o da error, esperá unos segundos y recargá.

## Vista previa

### Swagger UI

![Swagger UI](docs/swagger.png)

### Endpoints de Authors

![Endpoints de Authors](docs/authors.png)

### Endpoints de Posts

![Endpoints de Posts](docs/posts.png)

## Requisitos

- Node.js 24 o superior
- npm
- PostgreSQL (probado con la versión 18)
- pgAdmin 4 (opcional, para ejecutar los scripts SQL)

## Instalación (local)

1. Clonar el repo e instalar las dependencias:

   ```
   git clone https://github.com/Janee-D/ProyectoM2-JanetMelinaDuque.git
   cd ProyectoM2-JanetMelinaDuque
   npm install
   ```

2. Crear una base de datos vacía llamada `miniblog_db` (en pgAdmin: clic derecho en *Databases* → *Create* → *Database*).
3. Crear un archivo `.env` a partir de `.env.example` y completarlo con tus datos: en `DB_NAME` poné `miniblog_db` (la base del paso 2), y en `DB_USER` y `DB_PASSWORD` tu usuario y contraseña de PostgreSQL (ver la sección siguiente).
4. Crear las tablas y cargar los datos de prueba ejecutando, en este orden, `src/db/setup.sql` y `src/db/seed.sql` sobre `miniblog_db` (por ejemplo, en el Query Tool de pgAdmin). Atención: `setup.sql` borra las tablas si ya existían.
5. Probar la conexión: `node src/db/test-connection.js`
6. Levantar el servidor: `npm run dev` (o `npm start`).

El servidor queda en `http://localhost:3000`.

## Variables de entorno

```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=miniblog_db
DB_USER=tu_usuario
DB_PASSWORD=tu_contraseña
PORT=3000
```

Si existe `DATABASE_URL`, se usa en lugar de las variables `DB_*` (es lo que se usa en el deploy en Railway). El archivo `.env` no se sube a Git.

## Estructura del proyecto

```
miniblog-api/
├── src/
│   ├── app.js              # App de Express (exportable para los tests)
│   ├── server.js           # Punto de entrada (escucha en el puerto)
│   ├── db/                 # config.js (Pool), test-connection.js, setup.sql, seed.sql
│   ├── routes/             # authors.routes.js, posts.routes.js
│   ├── services/           # authors.service.js, posts.service.js (consultas SQL)
│   ├── middlewares/        # errorHandler.js (manejo global de errores)
│   └── utils/              # validators.js (validaciones)
├── tests/                  # authors.test.js, posts.test.js
├── openapi.yaml            # Documentación OpenAPI
├── AI_LOG.md               # Registro detallado del uso de IA
├── .env.example
├── .gitignore
└── package.json
```

## Documentación de la API (OpenAPI / Swagger)

La especificación completa está en el archivo `openapi.yaml` (raíz del proyecto) y se muestra con Swagger UI en la ruta `/api-docs`:

- Local: http://localhost:3000/api-docs
- Público (Railway): https://proyectom2-janetmelinaduque-production.up.railway.app/api-docs

Desde Swagger UI se puede probar cada endpoint con el botón **Try it out**. En el menú **Servers** se elige si se prueba contra el servidor local o el público. En producción conviene probar solo los `GET`, para no modificar los datos de ejemplo.

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/authors` | Listar autores |
| GET | `/authors/:id` | Ver un autor |
| POST | `/authors` | Crear un autor |
| PUT | `/authors/:id` | Actualizar un autor |
| DELETE | `/authors/:id` | Borrar un autor (y sus posts) |
| GET | `/posts` | Listar posts |
| GET | `/posts/:id` | Ver un post |
| GET | `/posts/author/:authorId` | Posts de un autor, con los datos del autor |
| POST | `/posts` | Crear un post |
| PUT | `/posts/:id` | Actualizar un post |
| DELETE | `/posts/:id` | Borrar un post |

## Códigos de respuesta

| Situación | Código |
|---|---|
| Lectura o actualización correcta | 200 |
| Creación correcta | 201 |
| Borrado correcto (sin body) | 204 |
| Falta algún campo obligatorio o es inválido | 400 |
| `author_id` que no existe | 400 |
| Recurso no encontrado | 404 |
| Email de autor repetido | 409 |
| Error interno del servidor | 500 |

`GET /posts/author/:authorId` devuelve los posts con los datos del autor en el campo `author` (JOIN). Si el autor no tiene posts, devuelve `[]`.

## Decisiones de diseño

- `DELETE /authors/:id` y `DELETE /posts/:id` responden **204 sin body** si se borró, y **404** si no existe.
- Al borrar un autor se borran sus posts (`ON DELETE CASCADE`).
- Un id inválido (por ejemplo `/authors/abc`) devuelve 404; en `/posts/author/abc` devuelve 400.
- Los errores inesperados se devuelven como `{ "error": "Error interno del servidor" }`, sin mostrar detalles internos.

## Tests

Los tests usan vitest y supertest y corren contra la base de datos real configurada en `.env`. No necesitan el servidor levantado.

1. Cargá `setup.sql` y `seed.sql` en tu base (una sola vez).
2. Ejecutá:

   ```
   npm test
   ```

Los tests crean sus propios datos con emails únicos y los borran al terminar.

## Deploy en Railway

La API está desplegada en Railway junto con una base PostgreSQL.

- **URL pública:** https://proyectom2-janetmelinaduque-production.up.railway.app
- **Swagger público:** https://proyectom2-janetmelinaduque-production.up.railway.app/api-docs

### Cómo se armó

El proyecto de Railway tiene dos servicios:

1. **API:** conectada a este repositorio de GitHub, rama `main`.
2. **Postgres:** la base de datos, con un volumen para guardar los datos.

### Variables de entorno

En el servicio de la API se define una sola variable:

| Variable | Valor |
|---|---|
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |

Es una **referencia** al servicio Postgres: Railway completa el valor real, así que no se copian contraseñas ni se suben a Git. La variable `PORT` la asigna Railway automáticamente.

El código usa `DATABASE_URL` si existe; si no, usa las variables `DB_*` del `.env` local.

### URL interna y URL pública

- **URL pública:** es la que se usa desde afuera (navegador, Swagger, Thunder Client).
- **URL interna:** la API se conecta a la base por la red privada de Railway (`postgres.railway.internal`), sin exponerla a internet. La base **no tiene acceso público**.

### Cargar las tablas en la base de Railway

Los scripts `src/db/setup.sql` y `src/db/seed.sql` se ejecutaron una vez sobre la base `railway`. Para eso se habilitó temporalmente el acceso público (TCP Proxy) de Postgres, se conectó pgAdmin, se corrieron los scripts y después se quitó el acceso público.

### Deploy automático

Con la GitHub App de Railway instalada y **Auto deploy** activado, cada `git push` a `main` redespliega la API sola. Si no se dispara, se puede forzar con un commit vacío:

```
git commit --allow-empty -m "redeploy"
git push
```

### Plan Free: la app se duerme

En el plan Free, los servicios se **duermen** cuando no se usan. La primera consulta después de un rato puede tardar unos segundos o dar un error 500 mientras la base despierta. Alcanza con esperar unos 30 segundos y reintentar.

## Uso de IA

Durante el proyecto usé Claude (Anthropic) como asistente de aprendizaje y apoyo. Me ayudó a:

- Entender y estructurar la API (rutas, services, validaciones y manejo de errores).
- Escribir y revisar consultas SQL parametrizadas.
- Armar los tests con vitest y supertest.
- Redactar la documentación OpenAPI.
- Hacer el deploy en Railway y resolver errores de configuración.

Todo el código lo revisé, lo probé y lo guardé yo, de a un archivo por vez, y verifiqué cada cambio con tests, Thunder Client, Swagger o el navegador.

El registro detallado (prompt usado, qué cambié y cómo lo verifiqué) está en [`AI_LOG.md`](./AI_LOG.md).