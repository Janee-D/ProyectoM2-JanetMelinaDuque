const express = require("express");

const router = express.Router();

const authors = [
  { id: 1, name: "Karl Lagerfeld", email: "karl.lagerfeld@atelier-paris.fr", bio: "Diseñador de moda, fotógrafo y director creativo alemán..." },
  { id: 2, name: "Iris van Herpen", email: "iris@vanherpen-studio.nl", bio: "Diseñadora neerlandesa pionera en la fusión..." },
  { id: 3, name: "Alexander McQueen", email: "lee.mcqueen@savilerow-archive.co.uk", bio: "Diseñador británico reconocido por su sastrería impecable..." },
  { id: 4, name: "Issey Miyake", email: "issey@miyake-design.jp", bio: "Diseñador japonés conocido por su investigación de tejidos..." },
];

let nextId = 5;

router.get("/", (req, res) => {
  res.status(200).json(authors);
});

router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const author = authors.find((a) => a.id === id);

  if (!author) {
    return res.status(404).json({ error: "Autor no encontrado" });
  }

  res.status(200).json(author);
});

router.post("/", (req, res) => {
  const { name, email, bio } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: "name y email son obligatorios" });
  }

  const newAuthor = { id: nextId, name, email, bio };
  nextId++;
  authors.push(newAuthor);

  res.status(201).json(newAuthor);
});

router.put("/:id", (req, res) => {
  const id = Number(req.params.id);
  const author = authors.find((a) => a.id === id);

  if (!author) {
    return res.status(404).json({ error: "Autor no encontrado" });
  }

  const { name, email, bio } = req.body;

  if (name !== undefined) author.name = name;
  if (email !== undefined) author.email = email;
  if (bio !== undefined) author.bio = bio;

  res.status(200).json(author);
});

router.delete("/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = authors.findIndex((a) => a.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Autor no encontrado" });
  }

  authors.splice(index, 1);

  res.status(204).send();
});

module.exports = router;