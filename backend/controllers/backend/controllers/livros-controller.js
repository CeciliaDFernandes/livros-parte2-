// backend/controllers/livros-controller.js
const LivroModel = require("../models/livro-model");
const AutorModel = require("../models/autor-model");

// ------------------------------------------------------------
// Validação
// ------------------------------------------------------------
function validar({ titulo, ano, autor_id }) {
  if (typeof titulo !== "string" || titulo.trim() === "") {
    return "Título é obrigatório";
  }
  if (!Number.isInteger(ano) || ano < 1000 || ano > new Date().getFullYear()) {
    return "Ano deve ser um número inteiro válido";
  }
  if (!Number.isInteger(autor_id)) {
    return "autor_id é obrigatório";
  }
  if (!AutorModel.buscarPorId(autor_id)) {
    return "Autor inexistente";
  }
  return null;
}

function lerId(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) ? id : null;
}

// ------------------------------------------------------------
// GET /livros
// ------------------------------------------------------------
function listarLivros(req, res) {
  const { autor, titulo, ano_min } = req.query;

  const filtros = {};
  if (autor !== undefined) {
    const a = Number(autor);
    if (!Number.isInteger(a)) {
      return res.status(400).json({ erro: "Filtro 'autor' deve ser um número" });
    }
    filtros.autor = a;
  }
  if (titulo !== undefined) filtros.titulo = titulo;
  if (ano_min !== undefined) {
    const anoMin = Number(ano_min);
    if (!Number.isInteger(anoMin)) {
      return res.status(400).json({ erro: "Filtro 'ano_min' deve ser um número" });
    }
    filtros.ano_min = anoMin;
  }

  res.json(LivroModel.listar(filtros));
}

// ------------------------------------------------------------
// GET /livros/:id
// ------------------------------------------------------------
function buscarLivro(req, res) {
  const id = lerId(req);
  if (id === null) return res.status(400).json({ erro: "ID inválido" });

  const livro = LivroModel.buscarPorId(id);
  if (!livro) return res.status(404).json({ erro: "Livro não encontrado" });

  res.json(livro);
}

// ------------------------------------------------------------
// POST /livros (201 com Location, 400, 409)
// ------------------------------------------------------------
function criarLivro(req, res) {
  const erro = validar(req.body);
  if (erro) return res.status(400).json({ erro });

  try {
    const livro = LivroModel.criar(req.body);
    res.status(201).location(`/livros/${livro.id}`).json(livro);
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({ erro: "Já existe um livro com esse título" });
    }
    throw err; // qualquer outro erro cai no middleware final (500)
  }
}

// ------------------------------------------------------------
// PUT /livros/:id
// ------------------------------------------------------------
function atualizarLivro(req, res) {
  const id = lerId(req);
  if (id === null) return res.status(400).json({ erro: "ID inválido" });

  if (!LivroModel.buscarPorId(id)) {
    return res.status(404).json({ erro: "Livro não encontrado" });
  }

  const erro = validar(req.body);
  if (erro) return res.status(400).json({ erro });

  try {
    const livro = LivroModel.atualizar(id, req.body);
    res.json(livro);
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({ erro: "Já existe um livro com esse título" });
    }
    throw err;
  }
}

// ------------------------------------------------------------
// DELETE /livros/:id (204, 404)
// ------------------------------------------------------------
function deletarLivro(req, res) {
  const id = lerId(req);
  if (id === null) return res.status(400).json({ erro: "ID inválido" });

  const ok = LivroModel.deletar(id);
  if (!ok) return res.status(404).json({ erro: "Livro não encontrado" });

  res.status(204).send();
}

module.exports = {
  listarLivros,
  buscarLivro,
  criarLivro,
  atualizarLivro,
  deletarLivro
};
