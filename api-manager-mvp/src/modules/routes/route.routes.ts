import { Router } from 'express';
import { getRoutes, postRoute, putRoute, removeRoute } from './route.controller';

const router = Router();

router.get('/', getRoutes);
router.post('/', postRoute);
router.put('/:id', putRoute);
router.delete('/:id', removeRoute);

export default router;
