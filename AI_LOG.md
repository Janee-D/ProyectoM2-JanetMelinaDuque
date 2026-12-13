- ---

- ## 2026-12-01: Estructura inicial y setup.sql

- Etapa: 0 y 1 (repo, estructura y base de datos)

- Herramienta: Claude

- Prompt: Pedí que me explicara paso a paso los comandos del inicio del proyecto (node -v, loadEnvFile, npm install, git init, etc.) y cómo escribir setup.sql, entendiendo qué hace cada restricción (SERIAL, NOT NULL, UNIQUE, REFERENCES, ON DELETE CASCADE).

- Qué aprendí: Qué hace cada restricción y por qué la clave foránea con ON DELETE CASCADE mantiene la relación 1:N entre authors y posts.

- Qué cambié:

- Escribí setup.sql yo misma a partir de la explicación.
- Detecté que mi .env.example tenía datos reales y lo reemplacé por valores falsos antes del primer commit.

- Cómo lo verifiqué:

- Ejecuté setup.sql dos veces en pgAdmin sin errores.
- Comprobé las columnas de authors en las propiedades de la tabla.
- Revisé con git status que .env no apareciera antes de subir.
- ---

- ## 2026-12-01: seed.sql

- Etapa: 1 (base de datos)

- Herramienta: Claude

- Prompt: "Hola, necesito ayuda con esto: la guía del proyecto trae un ejemplo con 3 authors y 5 posts. Quiero que mis datos incluyan: un author con varios posts (por ejemplo, 3), un author con un solo post, un author sin posts (para probar que GET /posts/author/:authorId devuelve una lista vacía y no un error), posts publicados y no publicados, y emails distintos entre sí (los necesito para probar el email duplicado). Que los authors y posts parezcan reales, no el típico Juan Pérez, sino diseñadores. Elegí a Karl Lagerfeld, Iris van Herpen y Alexander McQueen." (El tema lo elegí por mi interés en el diseño de indumentaria, los usaba de referencia en la universidad.)

- Qué devolvió la IA: los datos en formato JSON, con 3 authors y 4 posts.

- Qué cambié:

- Pasé el JSON a SQL (INSERT), porque seed.sql no entiende JSON.
- Borré un INSERT sobrante que usaba una columna password que mi tabla authors no tiene.
- Revisé las comas y el punto y coma final de cada INSERT.
- Agregué a Issey Miyake como cuarto author para cubrir los tres casos (uno con varios posts, uno con un solo post y uno sin posts), y ajusté los posts para que sumen 5.
- Reemplacé el post de Alexander McQueen por uno de Issey Miyake, para que Alexander quede sin posts.

- Cómo lo verifiqué:

- Ejecuté setup.sql y después seed.sql en pgAdmin sin errores (INSERT 0 5).
- Con SELECT * FROM authors; y SELECT * FROM posts; comprobé los datos.
- Con SELECT author_id, COUNT(*) FROM posts GROUP BY author_id; confirmé: Karl con 3 posts, Iris con 1, Issey con 1 y Alexander sin posts.
- Probé 4 casos a mano:
- Email repetido: error 23505 (UNIQUE).
- Post con author_id = 999: error 23503 (clave foránea).
- DELETE FROM authors WHERE id = 1;: sus posts se borraron también (ON DELETE CASCADE).
- JOIN de posts con authors: devolvió solo los posts de los autores que quedaban.
- Volví a ejecutar setup.sql y seed.sql para dejar los datos limpios.
- ---

- ## 2026-12-04: Endpoints de authors en memoria

- Etapa: 2 (endpoints con arrays)

- Herramienta: Claude

- Prompt: Pedí ayuda para armar app.js, server.js, los scripts y los endpoints de authors con un array en memoria, explicándome qué hace cada parte.

- Qué cambié:

- Usé nextId = 5 porque mi seed tiene 4 authors (agregué a Issey Miyake).
- Elegí 204 sin body para el DELETE y lo anoté en el README como decisión de diseño.

- Cómo lo verifiqué: En Thunder Client, cada endpoint con casos de éxito y de error (200, 201, 400, 404, 204).

- ---

- ## 2026-12-06: Endpoints de lectura de posts en memoria

- Etapa: 2 (endpoints con arrays)

- Herramienta: Claude

- Prompt: Pedí ayuda para armar los endpoints GET de posts con datos en memoria, incluido GET /posts/author/:authorId.

- Qué aprendí: Que /author/:authorId tiene que ir antes de /:id, porque si no Express toma la palabra "author" como si fuera un id.

- Qué cambié:

- Armé el array de posts según mi seed: Alexander (id 3) sin posts.
- Corregí el nombre del archivo posts.routers.js a posts.routes.js.

- Cómo lo verifiqué: En Thunder Client, casos de éxito y de error (200, 404) y lista vacía en /posts/author/3.

- ---

- ## 2026-12-08: POST, PUT y DELETE de posts en memoria

- Etapa: 2 (endpoints con arrays)

- Herramienta: Claude

- Prompt: Pedí ayuda para terminar los endpoints de posts con datos en memoria, validando title, content y author_id no vacíos.

- Qué cambié: Agregué POST, PUT y DELETE en posts.routes.js. El DELETE responde 204 sin body, o 404 si el post no existe.

- Cómo lo verifiqué: Probé cada endpoint en Thunder Client con casos correctos y con errores (400 y 404).

- Problemas: Al levantar el servidor apareció EADDRINUSE (puerto 3000 ocupado por un servidor viejo). Lo resolví buscando el proceso con netstat -ano | findstr :3000 y cerrándolo con taskkill /PID <número> /F.

- ---

- ## 2026-12-09: Conexión a PostgreSQL y service de authors

- Etapa: 3 (conectar PostgreSQL)

- Herramienta: Claude

- Prompt: Pedí ayuda para conectar Express con PostgreSQL y pasar authors de arrays a consultas SQL, con consultas parametrizadas, async/await y la lógica de SQL separada de las rutas, explicándome el porqué de cada decisión.

- Qué aprendí: Qué es un Pool, por qué se usan parámetros ($1, $2) para evitar la inyección SQL, y qué hace COALESCE en un UPDATE parcial.

- Qué cambié:

- Creé src/db/config.js (Pool de pg, acepta DATABASE_URL o las variables sueltas del .env) y src/db/test-connection.js.
- Creé src/services/authors.service.js con consultas parametrizadas ($1, $2), RETURNING * y COALESCE para actualizar solo los campos recibidos.
- Reescribí authors.routes.js con async/await, try/catch y next(error). El error 23505 (email repetido) responde 409.

- Cómo lo verifiqué: node src/db/test-connection.js mostró Conexión OK. Probé los endpoints en Thunder Client, reinicié el servidor y comprobé que los datos siguen en la base. Miré la tabla en pgAdmin con SELECT.

- Problemas:

- pool.query is not a function: config.js estaba vacío y require devolvía {}. Lo resolví pegando el código y guardando.
- Los ids saltaron (el autor nuevo tuvo id 7): la secuencia de SERIAL no retrocede aunque falle un insert. No es un error.
- ---

- ## 2026-12-09: Service de posts con JOIN

- Etapa: 3 (conectar PostgreSQL)

- Herramienta: Claude

- Prompt: Pedí ayuda para pasar posts a SQL y que GET /posts/author/:authorId devuelva cada post con los datos del autor, y una lista vacía (no un error) si el autor no tiene posts.

- Qué aprendí: Cómo funciona un JOIN y para qué sirve json_build_object (armar el campo author dentro de cada post).

- Qué cambié:

- Creé posts.service.js. getByAuthor usa JOIN authors y json_build_object para devolver cada post con un campo author.
- Reescribí posts.routes.js con validaciones. El error 23503 (author_id inexistente) responde 400.

- Cómo lo verifiqué: Probé 11 casos en Thunder Client: listas, 404, lista vacía de McQueen ([]), POST válido (201), author_id: 999 (400), title vacío (400), PUT parcial y DELETE (204 y luego 404).

- ---

- ## 2026-12-09: Middleware de errores

- Etapa: 4 (validaciones y errores)

- Herramienta: Claude

- Prompt: Pedí ayuda para manejar errores inesperados con un middleware global que responda 500 en JSON sin mostrarle al usuario los detalles internos.

- Qué aprendí: Que un middleware de errores en Express lleva 4 parámetros y va registrado después de las rutas, y que en Express 4 los errores de funciones async no llegan solos: hay que usar try/catch con next(error).

- Qué cambié: Creé errorHandler.js (responde 500 en JSON y deja el detalle en console.error) y lo registré en app.js después de las rutas.

- Cómo lo verifiqué: Cambié DB_NAME a una base inexistente y GET /authors devolvió 500 en JSON.

- Problemas: Una carpeta db quedó renombrada como db_name por error (Git la mostraba como archivos borrados) y la volví a renombrar. También tuve procesos viejos ocupando el puerto 3000 (EADDRINUSE).

- ---

- ## 2026-12-11: Validaciones centralizadas

- Etapa: 4 (validaciones y errores)

- Herramienta: Claude

- Prompt: Pedí funciones de validación en src/utils/validators.js que devuelvan un mensaje de error o null si el dato es válido: name no vacío (sin contar solo espacios), email con formato válido, y title, content y author_id correctos. Pedí además que las dos rutas (authors y posts) usen las mismas funciones, en vez de tener chequeos sueltos en cada una.

- Qué aprendí: Qué es una expresión regular (regex), por qué conviene validar antes de llegar a la base (un título demasiado largo daría un 500 en vez de un 400), y para qué sirve el modo "parcial" en un PUT.

- Qué cambié:

- Moví validators.js de middlewares/ a utils/.
- Usé validarAuthor y validarPost (modo parcial para PUT) y esIdValido en ambas rutas.
- Corregí dos cosas que la IA había omitido: bio no contaba como campo para actualizar en el PUT de authors, y author_id no se validaba en el PUT de posts.

- Cómo lo verifiqué: 20 pruebas manuales en Thunder Client (400, 404, 409, 200). El mensaje de error del PUT vacío me mostró que el servidor leía el archivo viejo, y comparándolo con mi archivo detecté que el cambio no se había pegado.

- ---

- ## 2026-12-11: Tests automatizados

- Etapa: 5 (tests)

- Herramienta: Claude

- Prompt: Pedí tests con vitest y supertest contra la base real, con al menos 6 casos (idealmente más) que cubran éxitos y errores, y que limpien los datos que crean o usen emails únicos para no ensuciar la base.

- Qué aprendí: Qué es un test automatizado (describe, test, expect), por qué supertest no necesita levantar el servidor, y para qué sirven beforeAll y afterAll.

- Qué cambié:

- Script "test": "vitest run".
- Dos archivos: tests/authors.test.js (9 tests) y tests/posts.test.js (11 tests), incluido el del JOIN.

- Cómo lo verifiqué: npm test con 20 tests en verde, y un SELECT * FROM authors en pgAdmin para confirmar que no quedó basura (solo los 4 autores del seed).

- Problemas: La IA contó mal los tests (dijo 21 y eran 20). Lo noté al comparar con la salida de npm test.

- ---

- ## 2026-12-13: OpenAPI y Swagger UI

- Etapa: 6 (OpenAPI)

- Herramienta: Claude

- Prompt: Pedí ayuda para documentar mis 11 endpoints en un archivo openapi.yaml y mostrarlos con Swagger UI en /api-docs, explicándome qué es cada parte (info, servers, tags, schemas, $ref).

- Qué aprendí: Qué es OpenAPI, para qué sirve Swagger UI, y cómo se reutilizan schemas y respuestas con $ref.

- Qué cambié:

- Creé openapi.yaml con info, servers (Railway y localhost), tags, schemas (Author, AuthorInput, AuthorUpdate, Post, PostInput, PostUpdate, PostWithAuthor, Error), respuestas reutilizables y los 11 endpoints.
- Instalé swagger-ui-express y yamljs, y los dejé en dependencies.
- Registré /api-docs en app.js leyendo el YAML con YAML.load.

- Cómo lo verifiqué: Abrí /api-docs en local y en la URL pública. Probé endpoints con Try it out. Corrí npm test de nuevo y siguieron los 20 tests en verde.

- Problemas: Al pegar bloques de YAML, VS Code corría la sangría (paths: tiene que estar al borde izquierdo). Lo corregí con Shift + Home hasta que el contador de errores de la pestaña quedó en 0.

- ---

- ## 2026-12-13: Deploy en Railway

- Etapa: 7 (deploy)

- Herramienta: Claude

- Prompt: Pedí ayuda, paso a paso, para desplegar la API y la base PostgreSQL en Railway, configurar las variables de entorno y cargar setup.sql y seed.sql en la base de producción.

- Qué aprendí: Qué es un deploy, la diferencia entre URL interna y URL pública, que DATABASE_URL puede ser una referencia (${{Postgres.DATABASE_URL}}) y que en el plan Free los servicios se duermen.

- Qué cambié:

- Modifiqué server.js para cargar el .env solo si existe (fs.existsSync).
- Configuré DATABASE_URL como referencia al servicio Postgres, sin copiar contraseñas.
- Activé temporalmente el acceso público de la base para cargar los scripts desde pgAdmin y después lo quité.
- Instalé la GitHub App de Railway para activar el Auto deploy.
- Bajé la cuenta al plan Free.

- Cómo lo verifiqué: Probé en la URL pública /authors, /posts, /posts/author/1 y /api-docs. Revisé el título de la pestaña del Query Tool antes de ejecutar scripts con DROP TABLE.

- Problemas:

- El Auto deploy no funcionaba (Could not load branches) porque había agregado el repo pegando la URL. Se resolvió instalando la GitHub App y, mientras tanto, forzando el redeploy con un commit vacío.
- Un GET /authors en Swagger dio 500 en la primera consulta, porque la base estaba dormida. Al reintentar funcionó.
- Ejecuté por error un POST /authors en producción (Coco Chanel, id 5). Lo borré con DELETE /authors/5 (204) y verifiqué que quedaron los 4 autores del seed.