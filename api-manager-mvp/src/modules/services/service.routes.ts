import { Router } from 'express';
import { getService, getServices, patchServiceToggle, postService, putService, removeService } from './service.controller';

const router = Router();

router.get('/', getServices);
router.get('/:id', getService);
router.post('/', postService);
router.put('/:id', putService);
router.patch('/:id/toggle', patchServiceToggle);
router.delete('/:id', removeService);

export default router;
