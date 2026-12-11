// backend/models/autor-model.js
const db = require("../db");

function listarTodos() {
  return db.prepare("SELECT * FROM autores ORDER BY nome").all();
}

function buscarPorId(id) {
  return db.prepare("SELECT * FROM autores WHERE id = ?").get(id);
}

// DESAFIO 2 — livros de um autor
function listarLivrosDoAutor(autorId) {
  return db
    .prepare("SELECT * FROM livros WHERE autor_id = ? ORDER BY id")
    .all(autorId);
}

module.exports = { listarTodos, buscarPorId, listarLivrosDoAutor };
