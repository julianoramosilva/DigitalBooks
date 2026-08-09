import { Router } from 'express';
import { prisma } from '../../config/prisma';

const router = Router();

router.get('/', async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true, service: 'api-manager', database: 'up' });
});

export default router;
