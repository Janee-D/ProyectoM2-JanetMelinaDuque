## Decisiones de diseño
- `DELETE /authors/:id` devuelve `204` sin body cuando se elimina, y `404` si el autor no existe.

- `DELETE /authors/:id` y `DELETE /posts/:id` responden **204 sin body** si se borró, y **404** si no existe.

## Instalación

1. `npm install`
2. Crear un archivo `.env` a partir de `.env.example` con los datos de tu base.
3. Crear las tablas y cargar datos de prueba ejecutando, en este orden, `src/db/setup.sql` y `src/db/seed.sql` (por ejemplo, en el Query Tool de pgAdmin).
4. Probar la conexión: `node src/db/test-connection.js`
5. Levantar el servidor: `npm run dev` (o `npm start`)

## Variables de entorno

```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=miniblog_db
DB_USER=tu_usuario
DB_PASSWORD=tu_contraseña
PORT=3000
```

Si existe `DATABASE_URL`, se usa en lugar de las variables `DB_*` (útil para el deploy).

## Códigos de respuesta

| Situación | Código |
|---|---|
| Lectura, creación o actualización correcta | 200 / 201 |
| Borrado correcto (sin body) | 204 |
| Falta algún campo obligatorio o es inválido | 400 |
| `author_id` que no existe | 400 |
| Recurso no encontrado | 404 |
| Email de autor repetido | 409 |

`GET /posts/author/:authorId` devuelve los posts con los datos del autor en el campo `author` (JOIN). Si el autor no tiene posts, devuelve `[]`.
Al borrar un autor se borran sus posts (`ON DELETE CASCADE`).

## Tests

Los tests usan vitest y supertest y corren contra la base de datos real configurada en `.env`.

1. Cargá `setup.sql` y `seed.sql` en tu base (una sola vez).
2. Ejecutá:

   npm test

Los tests crean sus propios datos con emails únicos y los borran al terminar.