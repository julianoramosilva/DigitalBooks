import { Router } from 'express';
import { handleGateway } from './gateway.controller';

const router = Router();

router.all('/:serviceSlug/{*splat}', handleGateway);
router.all('/:serviceSlug', handleGateway);

export default router;
