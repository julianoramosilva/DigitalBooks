import livroRepository from '../repositories/livroRepository.js';
import { AppError } from '../errors/appError.js';

class LivroService {
  async criarLivro(livroData) {
    if (!livroData.titulo || !livroData.autor) {
      throw new AppError('Título e Autor são campos obrigatórios.', 400);
    }
    const id = await livroRepository.create(livroData);
    return { id, ...livroData };
  }

  async listarLivrosPaginados(page = 1, limit = 10, search = '') {
    const parsedPage = Math.max(1, parseInt(page));
    const parsedLimit = Math.max(1, parseInt(limit));
    const offset = (parsedPage - 1) * parsedLimit;

    const [total, data] = await Promise.all([
      livroRepository.count(search),
      livroRepository.findPaginated(parsedLimit, offset, search)
    ]);

    return {
      meta: {
        totalItems: total,
        itemCount: data.length,
        itemsPerPage: parsedLimit,
        totalPages: Math.ceil(total / parsedLimit),
        currentPage: parsedPage
      },
      data
    };
  }

  async atualizarLivro(id, livroData) {
    const atualizado = await livroRepository.update(id, livroData);
    if (!atualizado) throw new AppError('Livro não encontrado ou sem alterações.', 404);
    return { id, ...livroData };
  }

  async excluirLivro(id) {
    const deletado = await livroRepository.delete(id);
    if (!deletado) throw new AppError('Livro não encontrado.', 404);
    return { message: 'Livro removido com sucesso.' };
  }
}

export default new LivroService();