import type { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { HttpError } from '../../lib/http-error';

export async function listRoutes() {
  return prisma.serviceRoute.findMany({
    orderBy: [{ updatedAt: 'desc' }],
    include: { service: true }
  });
}

export async function createServiceRoute(data: Prisma.ServiceRouteUncheckedCreateInput) {
  const service = await prisma.service.findUnique({ where: { id: data.serviceId } });
  if (!service) throw new HttpError(404, 'Serviço não encontrado');
  return prisma.serviceRoute.create({ data });
}

export async function updateServiceRoute(id: bigint, data: Prisma.ServiceRouteUncheckedUpdateInput) {
  const route = await prisma.serviceRoute.findUnique({ where: { id } });
  if (!route) throw new HttpError(404, 'Rota não encontrada');
  return prisma.serviceRoute.update({ where: { id }, data });
}

export async function deleteServiceRoute(id: bigint) {
  const route = await prisma.serviceRoute.findUnique({ where: { id } });
  if (!route) throw new HttpError(404, 'Rota não encontrada');
  await prisma.serviceRoute.delete({ where: { id } });
}
