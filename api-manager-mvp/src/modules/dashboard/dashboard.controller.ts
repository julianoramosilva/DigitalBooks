import type { Request, Response } from 'express';
import { prisma } from '../../config/prisma';
import { asyncHandler } from '../../lib/async-handler';
import { createServiceSchema } from '../services/service.schemas';
import { getServiceById } from '../services/service.service';

export const dashboardHome = asyncHandler(async (req: Request, res: Response) => {
  const [services, routes, clients, logs] = await Promise.all([
    prisma.service.count(),
    prisma.serviceRoute.count(),
    prisma.apiClient.count(),
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 10 })
  ]);

  res.render('dashboard/index', {
    title: 'Dashboard',
    user: req.user,
    stats: { services, routes, clients },
    logs
  });
});

export const dashboardServices = asyncHandler(async (req: Request, res: Response) => {
  const services = await prisma.service.findMany({
    orderBy: { createdAt: 'desc' },
    include: { routes: { orderBy: { createdAt: 'desc' } } }
  });

  res.render('services/index', {
    title: 'Serviços',
    user: req.user,
    services
  });
});

export const newServicePage = asyncHandler(async (req: Request, res: Response) => {
  res.render('services/form', {
    title: 'Novo serviço',
    user: req.user,
    service: null,
    action: '/dashboard/services'
  });
});

export const editServicePage = asyncHandler(async (req: Request, res: Response) => {
  const service = await getServiceById(BigInt(req.params.id));
  res.render('services/form', {
    title: 'Editar serviço',
    user: req.user,
    service,
    action: `/dashboard/services/${service.id.toString()}`
  });
});

export const createServiceFromPanel = asyncHandler(async (req: Request, res: Response) => {
  const payload = createServiceSchema.parse(req.body);
  await prisma.service.create({ data: payload });
  res.redirect('/dashboard/services');
});

export const updateServiceFromPanel = asyncHandler(async (req: Request, res: Response) => {
  const payload = createServiceSchema.partial().parse(req.body);
  await prisma.service.update({ where: { id: BigInt(req.params.id) }, data: payload });
  res.redirect('/dashboard/services');
});
