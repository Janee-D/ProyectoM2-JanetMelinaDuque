const express = require("express");

const router = express.Router();

const posts = [
  { id: 1, title: "La evolución del traje de tweed en la sastrería moderna", content: "El tweed nunca debe verse rígido ni antiguo...", author_id: 1, published: true },
  { id: 2, title: "El boceto rápido como punto de partida de una colección", content: "Antes de tocar una tela o armar una toile...", author_id: 1, published: true },
  { id: 3, title: "Notas para el desfile Crucero: paleta en blanco y negro", content: "Borrador interno: revisar los contrastes...", author_id: 1, published: false },
  { id: 4, title: "Impresión 3D y movimiento orgánico en la alta costura", content: "Trabajar junto a arquitectos y científicos...", author_id: 2, published: true },
  { id: 5, title: "El plisado como arquitectura del movimiento", content: "Un plisado bien pensado no decora la prenda...", author_id: 4, published: true },
];

let nextId = 6;

router.get("/", (req, res) => {
  res.status(200).json(posts);
});

router.get("/author/:authorId", (req, res) => {
  const authorId = Number(req.params.authorId);
  const authorPosts = posts.filter((p) => p.author_id === authorId);

  res.status(200).json(authorPosts);
});

router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((p) => p.id === id);

  if (!post) {
    return res.status(404).json({ error: "Post no encontrado" });
  }

  res.status(200).json(post);
});

router.post("/", (req, res) => {
  const { title, content, author_id, published } = req.body;

  if (!title || !content || !author_id) {
    return res
      .status(400)
      .json({ error: "title, content y author_id son obligatorios" });
  }

  const newPost = {
    id: nextId,
    title,
    content,
    author_id,
    published: published ?? false,
  };
  nextId++;
  posts.push(newPost);

  res.status(201).json(newPost);
});

router.put("/:id", (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((p) => p.id === id);

  if (!post) {
    return res.status(404).json({ error: "Post no encontrado" });
  }

  const { title, content, author_id, published } = req.body;

  if (title !== undefined) post.title = title;
  if (content !== undefined) post.content = content;
  if (author_id !== undefined) post.author_id = author_id;
  if (published !== undefined) post.published = published;

  res.status(200).json(post);
});

router.delete("/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = posts.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Post no encontrado" });
  }

  posts.splice(index, 1);

  res.status(204).send();
});

module.exports = router;
