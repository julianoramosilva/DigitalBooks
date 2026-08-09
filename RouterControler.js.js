import { Router } from 'express';
import livroController from '../controllers/livroController.js';
import { uploadCapa } from '../config/multer.js';

const router = Router();

// Adicionado o middleware 'uploadCapa.single('capa')'
router.post('/', uploadCapa.single('capa'), livroController.create);

router.get('/', livroController.list);
router.put('/:id', uploadCapa.single('capa'), livroController.update); // Opcional para edição
router.delete('/:id', livroController.delete);

export default router;