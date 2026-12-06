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