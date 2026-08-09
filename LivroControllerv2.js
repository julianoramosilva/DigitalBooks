import livroService from '../services/livroService.js';

class LivroController {
  async create(req, res, next) {
    try {
      // O Multer disponibiliza os campos de texto em req.body
      // Como os dados vêm de um FormData, estruturas aninhadas podem vir como string. Vamos garantir o parse:
      let livroData = { ...req.body };

      if (typeof livroData.capitulos === 'string') {
        livroData.capitulos = JSON.parse(livroData.capitulos);
      }
      if (typeof livroData.conteudo === 'string') {
        livroData.conteudo = JSON.parse(livroData.conteudo);
      } else {
        livroData.conteudo = livroData.conteudo || {};
      }

      // Se um arquivo foi upado, atualiza o campo da imagem de capa
      if (req.file) {
        livroData.conteudo.imagem_capa = `/uploads/capas/${req.file.filename}`;
      }

      const result = await livroService.criarLivro(livroData);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ... manter os métodos list, update e delete idênticos
}

export default new LivroController();