// src/routes/livroRoutes.js
import { Router } from 'express';
import livroController from '../controllers/livroController.js';

const router = Router();

router.post('/', livroController.create);
router.get('/', livroController.list); // Atende busca-paginada e listagem-paginada
router.put('/:id', livroController.update);
router.delete('/:id', livroController.delete);

export default router;