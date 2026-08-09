import express from 'express';
import path from 'node:path';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './config/env';
import authRoutes from './modules/auth/auth.routes';
import healthRoutes from './modules/health/health.routes';
import serviceRoutes from './modules/services/service.routes';
import routeRoutes from './modules/routes/route.routes';
import clientRoutes from './modules/clients/client.routes';
import gatewayRoutes from './modules/gateway/gateway.routes';
import dashboardRoutes from './modules/dashboard/dashboard.routes';
import { requestIdMiddleware } from './middlewares/request-id.middleware';
import { errorMiddleware } from './middlewares/error.middleware';
import { optionalAuth, requireAuth, requireRole } from './middlewares/auth.middleware';

const app = express();

if (env.TRUST_PROXY) {
  app.set('trust proxy', 1);
}

app.set('view engine', 'ejs');
app.set('views', path.join(process.cwd(), 'src/views'));

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(morgan('combined'));
app.use(requestIdMiddleware);
app.use(cookieParser());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(optionalAuth);

app.get('/', (_req, res) => res.redirect('/dashboard'));
app.use('/', authRoutes);
app.use('/auth', authRoutes);
app.use('/health', healthRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/gateway', gatewayRoutes);

app.use('/admin/services', requireAuth, requireRole('admin', 'operator'), serviceRoutes);
app.use('/admin/routes', requireAuth, requireRole('admin', 'operator'), routeRoutes);
app.use('/admin/clients', requireAuth, requireRole('admin'), clientRoutes);

app.use(errorMiddleware);

export default app;
