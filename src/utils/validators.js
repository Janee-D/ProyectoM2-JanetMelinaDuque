// src/utils/validators.js
// Funciones de validación: devuelven un mensaje de error (string) si algo está mal,
// o null si todo está bien. No usan req ni res: solo reciben datos.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// true si NO es un texto o si es un texto vacío / solo espacios
function esTextoVacio(valor) {
  return typeof valor !== 'string' || valor.trim() === '';
}

// true si es un número entero mayor a 0 (sirve para :id y para author_id)
function esIdValido(valor) {
  const numero = Number(valor);
    return Number.isInteger(numero) && numero > 0 && numero <= 2147483647;
}

// parcial = false → POST (todos los campos obligatorios)
// parcial = true  → PUT (solo se valida lo que venga en el body)
function validarAuthor(datos = {}, parcial = false) {
  const { name, email, bio } = datos;

  if (parcial && name === undefined && email === undefined && bio === undefined) {
    return 'Debés enviar al menos un campo para actualizar (name, email o bio)';
  }

  if (!parcial || name !== undefined) {
    if (esTextoVacio(name)) return 'El campo "name" es obligatorio y no puede estar vacío';
    if (name.length > 100) return 'El campo "name" no puede superar los 100 caracteres';
  }

    if (!parcial || email !== undefined) {
    if (esTextoVacio(email)) return 'El campo "email" es obligatorio y no puede estar vacío';
    if (email.length > 150) return 'El campo "email" no puede superar los 150 caracteres';
    if (!EMAIL_REGEX.test(email)) return 'El campo "email" no tiene un formato válido';
  }

  return null;
}

function validarPost(datos = {}, parcial = false) {
  const { title, content, author_id, published } = datos;

  if (
    parcial &&
    title === undefined &&
    content === undefined &&
    author_id === undefined &&
    published === undefined
  ) {
    return 'Debés enviar al menos un campo para actualizar (title, content, author_id o published)';
  }

  if (!parcial || title !== undefined) {
    if (esTextoVacio(title)) return 'El campo "title" es obligatorio y no puede estar vacío';
    if (title.length > 200) return 'El campo "title" no puede superar los 200 caracteres';
  }

  if (!parcial || content !== undefined) {
    if (esTextoVacio(content)) return 'El campo "content" es obligatorio y no puede estar vacío';
  }

  if (!parcial || author_id !== undefined) {
    if (!esIdValido(author_id)) return 'El campo "author_id" debe ser un número entero positivo';
  }

  if (published !== undefined && typeof published !== 'boolean') {
    return 'El campo "published" debe ser true o false';
  }

  return null;
}

module.exports = { esTextoVacio, esIdValido, validarAuthor, validarPost };