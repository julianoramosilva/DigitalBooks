import type { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { HttpError } from '../../lib/http-error';

export async function listServices() {
  return prisma.service.findMany({
    orderBy: { createdAt: 'desc' },
    include: { routes: true }
  });
}

export async function getServiceById(id: bigint) {
  const service = await prisma.service.findUnique({
    where: { id },
    include: { routes: { orderBy: [{ method: 'asc' }, { publicPathPrefix: 'asc' }] } }
  });

  if (!service) throw new HttpError(404, 'Serviço não encontrado');
  return service;
}

export async function createService(data: Prisma.ServiceUncheckedCreateInput) {
  return prisma.service.create({ data });
}

export async function updateService(id: bigint, data: Prisma.ServiceUncheckedUpdateInput) {
  await getServiceById(id);
  return prisma.service.update({ where: { id }, data });
}

export async function toggleService(id: bigint) {
  const current = await getServiceById(id);
  return prisma.service.update({ where: { id }, data: { isActive: !current.isActive } });
}

export async function deleteService(id: bigint) {
  await getServiceById(id);
  await prisma.service.delete({ where: { id } });
}
