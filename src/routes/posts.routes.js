const express = require("express");
const router = express.Router();
const postsService = require("../services/posts.service");
const { validarPost, esIdValido } = require("../utils/validators");

router.get("/", async (req, res, next) => {
  try {
    const posts = await postsService.getAll();
    res.status(200).json(posts);
  } catch (error) {
    next(error);
  }
});

// Va ANTES de "/:id", si no Express tomaría "author" como un id
router.get("/author/:authorId", async (req, res, next) => {
  try {
    if (!esIdValido(req.params.authorId)) {
      return res.status(400).json({ error: "authorId inválido" });
    }
    const authorId = Number(req.params.authorId);
    const posts = await postsService.getByAuthor(authorId);
    res.status(200).json(posts);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (!esIdValido(req.params.id)) {
      return res.status(404).json({ error: "Post no encontrado" });
    }
    const id = Number(req.params.id);
    const post = await postsService.getById(id);
    if (!post) {
      return res.status(404).json({ error: "Post no encontrado" });
    }
    res.status(200).json(post);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const errorValidacion = validarPost(req.body);
    if (errorValidacion) {
      return res.status(400).json({ error: errorValidacion });
    }
    const { title, content, author_id, published } = req.body;
    const post = await postsService.create({ title, content, author_id, published });
    res.status(201).json(post);
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({ error: "El autor indicado no existe" });
    }
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!esIdValido(req.params.id)) {
      return res.status(404).json({ error: "Post no encontrado" });
    }
    const errorValidacion = validarPost(req.body, true);
    if (errorValidacion) {
      return res.status(400).json({ error: errorValidacion });
    }
    const id = Number(req.params.id);
    const post = await postsService.update(id, req.body);
    if (!post) {
      return res.status(404).json({ error: "Post no encontrado" });
    }
    res.status(200).json(post);
  } catch (error) {
    if (error.code === "23503") {
      return res.status(400).json({ error: "El autor indicado no existe" });
    }
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!esIdValido(req.params.id)) {
      return res.status(404).json({ error: "Post no encontrado" });
    }
    const id = Number(req.params.id);
    const deleted = await postsService.remove(id);
    if (!deleted) {
      return res.status(404).json({ error: "Post no encontrado" });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;