import livroService from '../services/livroService.js';

class LivroController {
  async create(req, res, next) {
    try {
      const result = await livroService.criarLivro(req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async list(req, res, next) {
    try {
      const { page, limit, search } = req.query;
      const result = await livroService.listarLivrosPaginados(page, limit, search);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const result = await livroService.atualizarLivro(id, req.body);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const result = await livroService.excluirLivro(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

export default new LivroController();