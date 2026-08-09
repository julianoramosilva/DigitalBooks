import { Router } from 'express';
import { getClients, patchClientRevoke, postClient, postClientRegenerate } from './client.controller';

const router = Router();

router.get('/', getClients);
router.post('/', postClient);
router.post('/:id/regenerate-key', postClientRegenerate);
router.patch('/:id/revoke', patchClientRevoke);

export default router;
