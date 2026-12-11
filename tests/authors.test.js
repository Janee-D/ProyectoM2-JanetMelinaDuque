import "dotenv/config";
import { describe, test, expect, afterAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";

// Email distinto en cada test, para no chocar con los de la base ni con corridas anteriores
const emailUnico = () =>
  `test-${Date.now()}-${Math.floor(Math.random() * 100000)}@test.com`;

// Guardamos los ids de los autores que crean los tests para borrarlos al final
const idsCreados = [];

async function crearAutor(datos = {}) {
  const respuesta = await request(app)
    .post("/authors")
    .send({ name: "Autor de prueba", email: emailUnico(), ...datos });
  if (respuesta.status === 201) idsCreados.push(respuesta.body.id);
  return respuesta;
}

afterAll(async () => {
  for (const id of idsCreados) {
    await request(app).delete(`/authors/${id}`);
  }
});

describe("GET /authors", () => {
  test("devuelve 200 y una lista de autores", async () => {
    const respuesta = await request(app).get("/authors");
    expect(respuesta.status).toBe(200);
    expect(Array.isArray(respuesta.body)).toBe(true);
    expect(respuesta.body.length).toBeGreaterThan(0);
  });
});

describe("POST /authors", () => {
  test("crea un autor válido y devuelve 201", async () => {
    const respuesta = await crearAutor({ name: "Coco Test" });
    expect(respuesta.status).toBe(201);
    expect(respuesta.body.id).toBeDefined();
    expect(respuesta.body.name).toBe("Coco Test");
  });

  test("devuelve 400 si falta el email", async () => {
    const respuesta = await request(app)
      .post("/authors")
      .send({ name: "Sin email" });
    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toBeDefined();
  });

  test("devuelve 400 si el email no tiene formato válido", async () => {
    const respuesta = await request(app)
      .post("/authors")
      .send({ name: "Email malo", email: "hola" });
    expect(respuesta.status).toBe(400);
  });

  test("devuelve 409 si el email ya existe", async () => {
    const email = emailUnico();
    const primero = await crearAutor({ email });
    expect(primero.status).toBe(201);

    const repetido = await request(app)
      .post("/authors")
      .send({ name: "Repetido", email });
    expect(repetido.status).toBe(409);
  });
});

describe("GET /authors/:id", () => {
  test("devuelve 200 y el autor si existe", async () => {
    const creado = await crearAutor();
    const respuesta = await request(app).get(`/authors/${creado.body.id}`);
    expect(respuesta.status).toBe(200);
    expect(respuesta.body.id).toBe(creado.body.id);
  });

  test("devuelve 404 si el autor no existe", async () => {
    const respuesta = await request(app).get("/authors/999999");
    expect(respuesta.status).toBe(404);
  });
});

describe("PUT /authors/:id", () => {
  test("actualiza solo la bio y devuelve 200", async () => {
    const creado = await crearAutor({ name: "Nombre original" });
    const respuesta = await request(app)
      .put(`/authors/${creado.body.id}`)
      .send({ bio: "Bio nueva" });
    expect(respuesta.status).toBe(200);
    expect(respuesta.body.bio).toBe("Bio nueva");
    expect(respuesta.body.name).toBe("Nombre original");
  });
});

describe("DELETE /authors/:id", () => {
  test("borra el autor con 204 y después da 404", async () => {
    const creado = await crearAutor();
    const borrado = await request(app).delete(`/authors/${creado.body.id}`);
    expect(borrado.status).toBe(204);

    const buscado = await request(app).get(`/authors/${creado.body.id}`);
    expect(buscado.status).toBe(404);
  });
});