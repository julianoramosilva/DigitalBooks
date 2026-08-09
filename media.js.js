import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Garante que a pasta de uploads exista
const uploadDir = path.resolve('public/uploads/capas');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Captura o título enviado no formulário (multipart/form-data)
    const titulo = req.body.titulo || 'capa_livro';
    
    // Normaliza o título: remove acentos, espaços vira hífen, minusculo, remove caracteres especiais
    const tituloFormatado = titulo
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove acentos
      .replace(/[^a-z0-9\s-]/g, '')     // Remove símbolos exceto hífens e espaços
      .replace(/\s+/g, '-')             // Substitui espaços por hífen
      .trim();

    const ext = path.extname(file.originalname).toLowerCase();
    
    // Define o nome final: titulo_do_livro.png
    cb(null, `${tituloFormatado}${ext}`);
  }
});

// Filtro para aceitar apenas PNG e JPEG/JPG
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png/;
  const ext = path.extname(file.originalname).toLowerCase();
  const mimeType = allowedTypes.test(file.mimetype);
  const extType = allowedTypes.test(ext);

  if (mimeType && extType) {
    return cb(null, true);
  }
  cb(new Error('Formato de arquivo inválido. Apenas .png, .jpg ou .jpeg são permitidos.'));
};

export const uploadCapa = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // Limite de 5MB
});