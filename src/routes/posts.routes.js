const express = require("express");

const router = express.Router();

const posts = [
  { id: 1, title: "La evolución del traje de tweed en la sastrería moderna", content: "El tweed nunca debe verse rígido ni antiguo...", author_id: 1, published: true },
  { id: 2, title: "El boceto rápido como punto de partida de una colección", content: "Antes de tocar una tela o armar una toile...", author_id: 1, published: true },
  { id: 3, title: "Notas para el desfile Crucero: paleta en blanco y negro", content: "Borrador interno: revisar los contrastes...", author_id: 1, published: false },
  { id: 4, title: "Impresión 3D y movimiento orgánico en la alta costura", content: "Trabajar junto a arquitectos y científicos...", author_id: 2, published: true },
  { id: 5, title: "El plisado como arquitectura del movimiento", content: "Un plisado bien pensado no decora la prenda...", author_id: 4, published: true },
];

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

module.exports = router;