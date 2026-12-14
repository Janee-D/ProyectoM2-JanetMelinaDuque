function errorHandler(err, req, res, next) {
  // JSON mal escrito en el body: es un error del cliente (400), no del servidor
  if (err.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ error: "El cuerpo de la petición no es un JSON válido" });
  }

  console.error(err);
  res.status(500).json({ error: "Error interno del servidor" });
}

module.exports = errorHandler;