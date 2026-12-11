import "dotenv/config";
import { describe, test, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";

let autorId;

beforeAll(async () => {
  const respuesta = await request(app)
    .post("/authors")
    .send({
      name: "Autor para posts",
      email: `posts-${Date.now()}-${Math.floor(Math.random() * 100000)}@test.com`,
    });
  autorId = respuesta.body.id;
});

// Al borrar el autor, ON DELETE CASCADE borra también sus posts
afterAll(async () => {
  if (autorId) await request(app).delete(`/authors/${autorId}`);
});

async function crearPost(datos = {}) {
  return request(app)
    .post("/posts")
    .send({
      title: "Post de prueba",
      content: "Contenido de prueba",
      author_id: autorId,
      ...datos,
    });
}

describe("GET /posts", () => {
  test("devuelve 200 y una lista de posts", async () => {
    const respuesta = await request(app).get("/posts");
    expect(respuesta.status).toBe(200);
    expect(Array.isArray(respuesta.body)).toBe(true);
  });
});

describe("POST /posts", () => {
  test("crea un post válido y devuelve 201", async () => {
    const respuesta = await crearPost({ title: "Mi primer post" });
    expect(respuesta.status).toBe(201);
    expect(respuesta.body.title).toBe("Mi primer post");
    expect(respuesta.body.author_id).toBe(autorId);
    expect(respuesta.body.published).toBe(false);
  });

  test("devuelve 400 si falta el title", async () => {
    const respuesta = await request(app)
      .post("/posts")
      .send({ content: "Sin título", author_id: autorId });
    expect(respuesta.status).toBe(400);
  });

  test("devuelve 400 si el author_id no existe", async () => {
    const respuesta = await crearPost({ author_id: 999999 });
    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toBe("El autor indicado no existe");
  });
});

describe("GET /posts/:id", () => {
  test("devuelve 200 y el post si existe", async () => {
    const creado = await crearPost();
    const respuesta = await request(app).get(`/posts/${creado.body.id}`);
    expect(respuesta.status).toBe(200);
    expect(respuesta.body.id).toBe(creado.body.id);
  });

  test("devuelve 404 si el post no existe", async () => {
    const respuesta = await request(app).get("/posts/999999");
    expect(respuesta.status).toBe(404);
  });
});

describe("PUT /posts/:id", () => {
  test("actualiza published y devuelve 200", async () => {
    const creado = await crearPost({ title: "Título original" });
    const respuesta = await request(app)
      .put(`/posts/${creado.body.id}`)
      .send({ published: true });
    expect(respuesta.status).toBe(200);
    expect(respuesta.body.published).toBe(true);
    expect(respuesta.body.title).toBe("Título original");
  });
});

describe("DELETE /posts/:id", () => {
  test("borra el post con 204 y después da 404", async () => {
    const creado = await crearPost();
    const borrado = await request(app).delete(`/posts/${creado.body.id}`);
    expect(borrado.status).toBe(204);

    const buscado = await request(app).get(`/posts/${creado.body.id}`);
    expect(buscado.status).toBe(404);
  });
});

describe("GET /posts/author/:authorId", () => {
  test("devuelve los posts del autor con el campo author (JOIN)", async () => {
    await crearPost({ title: "Post con JOIN" });
    const respuesta = await request(app).get(`/posts/author/${autorId}`);
    expect(respuesta.status).toBe(200);
    expect(respuesta.body.length).toBeGreaterThan(0);
    expect(respuesta.body[0].author).toBeDefined();
    expect(respuesta.body[0].author.id).toBe(autorId);
  });

  test("devuelve 200 y [] si el autor no tiene posts", async () => {
    const sinPosts = await request(app)
      .post("/authors")
      .send({
        name: "Sin posts",
        email: `sinposts-${Date.now()}@test.com`,
      });
    const respuesta = await request(app).get(
      `/posts/author/${sinPosts.body.id}`
    );
    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([]);
    await request(app).delete(`/authors/${sinPosts.body.id}`);
  });

  test("devuelve 400 si el authorId no es válido", async () => {
    const respuesta = await request(app).get("/posts/author/abc");
    expect(respuesta.status).toBe(400);
  });
});