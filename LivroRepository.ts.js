import Database from '../config/database.js';

class LivroRepository {
  get db() {
    return Database.getInstance();
  }

  async create(livroData) {
    const connection = await this.db.getConnection();
    await connection.beginTransaction();

    try {
      const { autor, subtitulo, titulo, data_lancamento, editora, sequencia, conteudo, capitulos } = livroData;

      // 1. Inserir na tabela livros
      const [livroResult] = await connection.query(
        `INSERT INTO livros (autor, subtitulo, titulo, data_lancamento, editora, sequencia) VALUES (?, ?, ?, ?, ?, ?)`,
        [autor, subtitulo, titulo, data_lancamento, editora, sequencia]
      );
      const livroId = livroResult.insertId;

      // 2. Inserir Conteúdo (OneToOne)
      if (conteudo) {
        await connection.query(
          `INSERT INTO conteudo_livro (livro_id, introducao, imagem_capa, conclusao) VALUES (?, ?, ?, ?)`,
          [livroId, conteudo.introducao, conteudo.imagem_capa, conteudo.conclusao]
        );
      }

      // 3. Inserir Capítulos (OneToMany)
      if (capitulos && capitulos.length > 0) {
        const capitulosValues = capitulos.map(cap => [cap.titulo, livroId]);
        await connection.query(
          `INSERT INTO capitulos (titulo, livro_id) VALUES ?`,
          [capitulosValues]
        );
      }

      await connection.commit();
      return livroId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async findPaginated(limit, offset, search = '') {
    let queryStr = `
      SELECT l.*, 
             cl.introducao, cl.imagem_capa, cl.conclusao,
             GROUP_CONCAT(CONCAT(c.id, ':', c.titulo)) as capitulos_raw
      FROM livros l
      LEFT JOIN conteudo_livro cl ON l.id = cl.livro_id
      LEFT JOIN capitulos c ON l.id = c.livro_id
    `;
    
    const queryParams = [];
    if (search) {
      queryStr += ` WHERE l.titulo LIKE ? OR l.autor LIKE ? `;
      queryParams.push(`%${search}%`, `%${search}%`);
    }

    queryStr += ` GROUP BY l.id LIMIT ? OFFSET ?`;
    queryParams.push(limit, offset);

    const [rows] = await this.db.query(queryStr, queryParams);

    // Formata o GROUP_CONCAT para virar uma lista de objetos estruturada
    return rows.map(row => {
      const capitulos = row.capitulos_raw 
        ? row.capitulos_raw.split(',').map(cap => {
            const [id, titulo] = cap.split(':');
            return { id: Number(id), titulo };
          })
        : [];
      
      delete row.capitulos_raw;
      return {
        ...row,
        conteudo: { introducao: row.introducao, imagem_capa: row.imagem_capa, conclusao: row.conclusao },
        capitulos
      };
    });
  }

  async count(search = '') {
    let queryStr = `SELECT COUNT(*) as total FROM livros`;
    const queryParams = [];
    
    if (search) {
      queryStr += ` WHERE titulo LIKE ? OR autor LIKE ?`;
      queryParams.push(`%${search}%`, `%${search}%`);
    }

    const [rows] = await this.db.query(queryStr, queryParams);
    return rows[0].total;
  }

  async update(id, livroData) {
    const connection = await this.db.getConnection();
    await connection.beginTransaction();

    try {
      const { autor, subtitulo, titulo, data_lancamento, editora, sequencia, conteudo, capitulos } = livroData;

      // Update Livro
      await connection.query(
        `UPDATE livros SET autor = ?, subtitulo = ?, titulo = ?, data_lancamento = ?, editora = ?, sequencia = ? WHERE id = ?`,
        [autor, subtitulo, titulo, data_lancamento, editora, sequencia, id]
      );

      // Update Conteúdo
      if (conteudo) {
        await connection.query(
          `UPDATE conteudo_livro SET introducao = ?, imagem_capa = ?, conclusao = ? WHERE livro_id = ?`,
          [conteudo.introducao, conteudo.imagem_capa, conteudo.conclusao, id]
        );
      }

      // Update Capítulos (Estratégia simples: Deleta antigos e insere novos)
      if (capitulos) {
        await connection.query(`DELETE FROM capitulos WHERE livro_id = ?`, [id]);
        if (capitulos.length > 0) {
          const capitulosValues = capitulos.map(cap => [cap.titulo, id]);
          await connection.query(`INSERT INTO capitulos (titulo, livro_id) VALUES ?`, [capitulosValues]);
        }
      }

      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async delete(id) {
    // Graças ao ON DELETE CASCADE no banco, deletar o livro deletará os filhos. 
    // Caso não tenha FK configurada com Cascade, faça as queries de delete aqui dentro de uma transição.
    const [result] = await this.db.query(`DELETE FROM livros WHERE id = ?`, [id]);
    return result.affectedRows > 0;
  }
}

export default new LivroRepository();