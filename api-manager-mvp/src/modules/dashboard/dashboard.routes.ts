import { Router } from 'express';
import { requireRole, requireSessionAuth } from '../../middlewares/auth.middleware';
import { createServiceFromPanel, dashboardHome, dashboardServices, editServicePage, newServicePage, updateServiceFromPanel } from './dashboard.controller';

const router = Router();

router.use(requireSessionAuth);
router.use(requireRole('admin', 'operator'));

router.get('/', dashboardHome);
router.get('/services', dashboardServices);
router.get('/services/new', newServicePage);
router.get('/services/:id/edit', editServicePage);
router.post('/services', createServiceFromPanel);
router.post('/services/:id', updateServiceFromPanel);

export default router;
