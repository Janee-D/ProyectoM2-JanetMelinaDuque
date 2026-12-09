const express = require("express");
const router = express.Router();
const authorsService = require("../services/authors.service");

router.get("/", async (req, res, next) => {
  try {
    const authors = await authorsService.getAll();
    res.status(200).json(authors);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(404).json({ error: "Autor no encontrado" });
    }
    const author = await authorsService.getById(id);
    if (!author) {
      return res.status(404).json({ error: "Autor no encontrado" });
    }
    res.status(200).json(author);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { name, email, bio } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: "name y email son obligatorios" });
    }
    const author = await authorsService.create({ name, email, bio });
    res.status(201).json(author);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "Ya existe un autor con ese email" });
    }
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(404).json({ error: "Autor no encontrado" });
    }
    const author = await authorsService.update(id, req.body);
    if (!author) {
      return res.status(404).json({ error: "Autor no encontrado" });
    }
    res.status(200).json(author);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "Ya existe un autor con ese email" });
    }
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(404).json({ error: "Autor no encontrado" });
    }
    const deleted = await authorsService.remove(id);
    if (!deleted) {
      return res.status(404).json({ error: "Autor no encontrado" });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;