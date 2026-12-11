# AI_LOG

Registro del uso de IA durante el desarrollo del proyecto.

---

## 2026-12-01: Estructura inicial y setup.sql

**Herramienta:** Claude

**Prompt:** Pedí que me explicara paso a paso los comandos del inicio del proyecto (`node -v`, `loadEnvFile`, `npm install`, `git init`, etc.) y cómo escribir `setup.sql`, entendiendo qué hace cada restricción (`SERIAL`, `NOT NULL`, `UNIQUE`, `REFERENCES`, `ON DELETE CASCADE`).

**Qué cambié:**
- Escribí `setup.sql` yo misma a partir de la explicación.
- Detecté que mi `.env.example` tenía datos reales y lo reemplacé por valores falsos antes del primer commit.

**Cómo lo verifiqué:**
- Ejecuté `setup.sql` dos veces en pgAdmin sin errores.
- Comprobé las columnas de `authors` en las propiedades de la tabla.
- Revisé con `git status` que `.env` no apareciera antes de subir.

---

## 2026-12-01: seed.sql

**Herramienta:** Claude

**Prompt:** "Hola, necesito ayuda con esto: la guía del proyecto trae un ejemplo con 3 authors y 5 posts. Quiero que mis datos incluyan: un author con varios posts (por ejemplo, 3), un author con un solo post, un author sin posts (para probar que `GET /posts/author/:authorId` devuelve una lista vacía y no un error), posts publicados y no publicados, y emails distintos entre sí (los necesito para probar el email duplicado). Que los authors y posts parezcan reales, no el típico Juan Pérez, sino diseñadores. Elegí a Karl Lagerfeld, Iris van Herpen y Alexander McQueen." (El tema lo elegí por mi interes en el diseño de indumentaria, los usaba de referencia en la universidad.)

**Qué devolvió la IA:** los datos en formato JSON, con 3 authors y 4 posts.

**Qué cambié:**
- Pasé el JSON a SQL (`INSERT`), porque `seed.sql` no entiende JSON.
- Borré un `INSERT` sobrante que usaba una columna `password` que mi tabla `authors` no tiene.
- Revisé las comas y el punto y coma final de cada `INSERT`.
- Agregué a Issey Miyake como cuarto author para cubrir los tres casos (uno con varios posts, uno con un solo post y uno sin posts), y ajusté los posts para que sumen 5.
- Reemplacé el post de Alexander McQueen por uno de Issey Miyake, para que Alexander quede sin posts.

**Cómo lo verifiqué:**
- Ejecuté `setup.sql` y después `seed.sql` en pgAdmin sin errores (`INSERT 0 5`).
- Con `SELECT * FROM authors;` y `SELECT * FROM posts;` comprobé los datos.
- Con `SELECT author_id, COUNT(*) FROM posts GROUP BY author_id;` confirmé: Karl con 3 posts, Iris con 1, Issey con 1 y Alexander sin posts.
- Probé 4 casos a mano:
  - Email repetido: error `23505` (`UNIQUE`).
  - Post con `author_id = 999`: error `23503` (clave foránea).
  - `DELETE FROM authors WHERE id = 1;`: sus posts se borraron también (`ON DELETE CASCADE`).
  - `JOIN` de `posts` con `authors`: devolvió solo los posts de los autores que quedaban.
- Volví a ejecutar `setup.sql` y `seed.sql` para dejar los datos limpios.

## 2026-12-06: Etapa 2, endpoints en memoria

**Herramienta:** Claude

**Prompt:** Pedí ayuda para armar `app.js`, `server.js`, los scripts y los endpoints de `authors` y de lectura de `posts`, entendiendo qué hace cada parte.

**Qué cambié:**
- Usé `nextId = 5` porque mi seed tiene 4 authors (agregué a Issey Miyake).
- Armé el array de posts según mi seed: Alexander (id 3) sin posts.
- Corregí el nombre del archivo `posts.routers.js` a `posts.routes.js`.
- Elegí `204` sin body para el DELETE y lo anoté en el README.

**Cómo lo probé:** en Thunder Client, cada endpoint con casos de éxito y de error (200, 201, 400, 404, 204) y lista vacía en `/posts/author/3`.

## Etapa 2: posts en memoria y conexión a PostgreSQL

### Entrada 1: POST, PUT y DELETE de posts en memoria
- **Prompt:** pedí ayuda para terminar los endpoints de posts con datos en memoria, validando `title`, `content` y `author_id` no vacíos.
- **Qué cambié:** agregué `POST`, `PUT` y `DELETE` en `posts.routes.js`. El `DELETE` responde 204 sin body, o 404 si el post no existe.
- **Cómo lo verifiqué:** probé cada endpoint en Thunder Client con casos correctos y con errores (400 y 404).
- **Problema:** al levantar el servidor apareció `EADDRINUSE` (puerto 3000 ocupado por un servidor viejo). Lo resolví buscando el proceso con `netstat -ano | findstr :3000` y cerrándolo con `taskkill /PID <número> /F`.

### Entrada 2: conexión a PostgreSQL y service de authors
- **Prompt:** pedí ayuda para conectar Express con PostgreSQL y pasar authors de arrays a consultas SQL.
- **Qué cambié:** creé `src/db/config.js` (Pool de `pg`, acepta `DATABASE_URL` o las variables sueltas del `.env`) y `src/db/test-connection.js`. Creé `src/services/authors.service.js` con consultas parametrizadas (`$1, $2`), `RETURNING *` y `COALESCE` para actualizar solo los campos recibidos. Reescribí `authors.routes.js` con `async/await`, `try/catch` y `next(error)`. El error `23505` (email repetido) responde 409.
- **Cómo lo verifiqué:** `node src/db/test-connection.js` mostró `Conexión OK`. Probé los endpoints en Thunder Client, reinicié el servidor y comprobé que los datos siguen en la base. Miré la tabla en pgAdmin con `SELECT`.
- **Problemas:**
  - `pool.query is not a function`: `config.js` estaba vacío y `require` devolvía `{}`. Lo resolví pegando el código y guardando.
  - Los ids saltaron (el autor nuevo tuvo id 7): la secuencia de `SERIAL` no retrocede aunque falle un insert. No es un error.

### Entrada 3: service de posts con JOIN
- **Prompt:** pedí ayuda para pasar posts a SQL y devolver los posts de un autor con los datos del autor.
- **Qué cambié:** creé `posts.service.js`. `getByAuthor` usa `JOIN authors` y `json_build_object` para devolver cada post con un campo `author`. Reescribí `posts.routes.js` con validaciones. El error `23503` (author_id inexistente) responde 400.
- **Cómo lo verifiqué:** probé 11 casos en Thunder Client: listas, 404, lista vacía de McQueen (`[]`), POST válido (201), `author_id: 999` (400), title vacío (400), PUT parcial y DELETE (204 y luego 404).

### Entrada 4: middleware de errores
- **Prompt:** pedí ayuda para manejar errores inesperados con un middleware.
- **Qué cambié:** creé `errorHandler.js` (4 parámetros, responde 500 en JSON, deja el detalle en `console.error`) y lo registré en `app.js` después de las rutas.
- **Cómo lo verifiqué:** cambié `DB_NAME` a una base inexistente y `GET /authors` devolvió 500 en JSON.
- **Problemas:** una carpeta `db` quedó renombrada como `db_name` por error (Git la mostraba como archivos borrados) y la volví a renombrar. También tuve procesos viejos ocupando el puerto 3000 (`EADDRINUSE`).

## Entrada 5: Validaciones centralizadas

- **Prompt:** Pedí funciones de validación que devuelvan un mensaje de error o `null`, en `src/utils/validators.js`, y que se usen desde las rutas de authors y posts.
- **Qué cambié:**
  - Moví `validators.js` de `middlewares/` a `utils/`.
  - Usé `validarAuthor` y `validarPost` (modo parcial para PUT) y `esIdValido` en ambas rutas.
  - Corregí dos cosas que la IA había omitido: `bio` no contaba como campo para actualizar en el PUT de authors, y `author_id` no se validaba en el PUT de posts.
- **Cómo lo verifiqué:** 20 pruebas manuales en Thunder Client (400, 404, 409, 200). El mensaje de error del PUT vacío me mostró que el servidor leía el archivo viejo, y comparándolo con mi archivo detecté que el cambio no se había pegado.

## Entrada 6: Tests automatizados

- **Prompt:** Pedí tests con vitest y supertest contra la base real, con casos de éxito y de error, y limpieza de los datos creados.
- **Qué cambié:** Script `"test": "vitest run"` y dos archivos: `tests/authors.test.js` (9 tests) y `tests/posts.test.js` (11 tests), incluido el del JOIN.
- **Cómo lo verifiqué:** `npm test` con 20 tests en verde, y un `SELECT * FROM authors` en pgAdmin para confirmar que no quedó basura (solo los 4 autores del seed).