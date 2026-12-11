// backend/controllers/autores-controller.js
const AutorModel = require("../models/autor-model");

function listarAutores(req, res) {
  res.json(AutorModel.listarTodos());
}

// DESAFIO 2 — GET /autores/:id/livros
function listarLivrosDoAutor(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ erro: "ID inválido" });
  }
  const autor = AutorModel.buscarPorId(id);
  if (!autor) {
    return res.status(404).json({ erro: "Autor não encontrado" });
  }
  res.json(AutorModel.listarLivrosDoAutor(id));
}

module.exports = { listarAutores, listarLivrosDoAutor };
