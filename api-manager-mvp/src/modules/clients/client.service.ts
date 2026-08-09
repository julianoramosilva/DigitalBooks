import { prisma } from '../../config/prisma';
import { HttpError } from '../../lib/http-error';
import { randomToken, sha256 } from '../../lib/crypto';

export async function listClients() {
  return prisma.apiClient.findMany({
    orderBy: { createdAt: 'desc' },
    include: { permissions: { include: { route: true } } }
  });
}

export async function createClient(name: string, routeIds: bigint[]) {
  const rawApiKey = `tp_${randomToken(24)}`;
  const client = await prisma.apiClient.create({
    data: {
      name,
      apiKeyHash: sha256(rawApiKey),
      status: 'ACTIVE'
    }
  });

  if (routeIds.length > 0) {
    const routes = await prisma.serviceRoute.findMany({ where: { id: { in: routeIds } } });
    if (routes.length !== routeIds.length) throw new HttpError(400, 'Uma ou mais rotas são inválidas');

    await prisma.apiClientRoutePermission.createMany({
      data: routeIds.map((routeId) => ({ clientId: client.id, routeId, canInvoke: true }))
    });
  }

  return { client, rawApiKey };
}

export async function regenerateClientKey(id: bigint) {
  const client = await prisma.apiClient.findUnique({ where: { id } });
  if (!client) throw new HttpError(404, 'Cliente não encontrado');

  const rawApiKey = `tp_${randomToken(24)}`;
  await prisma.apiClient.update({
    where: { id },
    data: { apiKeyHash: sha256(rawApiKey), status: 'ACTIVE' }
  });

  return { rawApiKey };
}

export async function revokeClient(id: bigint) {
  const client = await prisma.apiClient.findUnique({ where: { id } });
  if (!client) throw new HttpError(404, 'Cliente não encontrado');

  return prisma.apiClient.update({ where: { id }, data: { status: 'REVOKED' } });
}
