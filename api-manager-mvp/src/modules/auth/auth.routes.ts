import { Router } from 'express';
import { login, loginPage, loginSession, logout, logoutSession, me, refresh } from './auth.controller';
import { requireAuth } from '../../middlewares/auth.middleware';

const router = Router();

router.get('/login', loginPage);
router.post('/session/login', loginSession);
router.post('/session/logout', logoutSession);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', requireAuth, me);

export default router;
