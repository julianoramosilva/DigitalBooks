import type { Request } from 'express';
import { prisma } from '../../config/prisma';
import { HttpError } from '../../lib/http-error';
import { joinPaths, normalizePrefix } from '../../lib/path';
import { attachUserFromRequest } from '../../middlewares/auth.middleware';
import { sha256 } from '../../lib/crypto';
import { env } from '../../config/env';

const HOP_BY_HOP_HEADERS = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'host',
  'content-length'
]);

function tailFromParams(value: unknown) {
  if (Array.isArray(value)) return `/${value.join('/')}`;
  if (typeof value === 'string' && value.length > 0) return `/${value}`;
  return '/';
}

async function attachApiClientFromRequest(req: Request, routeId: bigint) {
  const apiKey = req.header('x-api-key');
  if (!apiKey) return null;

  const client = await prisma.apiClient.findUnique({
    where: { apiKeyHash: sha256(apiKey) },
    include: { permissions: true }
  });

  if (!client || client.status !== 'ACTIVE') {
    throw new HttpError(401, 'API key inválida ou revogada');
  }

  const allowed = client.permissions.some((permission) => permission.routeId === routeId && permission.canInvoke);
  if (!allowed) {
    throw new HttpError(403, 'Cliente sem permissão para a rota');
  }

  req.apiClient = { id: client.id.toString(), name: client.name };
  return req.apiClient;
}

async function authorizeRequest(req: Request, route: {
  id: bigint;
  requiresAuth: boolean;
  requiredRole: string | null;
}) {
  if (!route.requiresAuth) {
    return { actorType: 'ANONYMOUS' as const, actorId: null as bigint | null };
  }

  const user = await attachUserFromRequest(req).catch(() => null);
  if (user) {
    if (route.requiredRole && !user.roles.includes(route.requiredRole) && !user.roles.includes('admin')) {
      throw new HttpError(403, 'Usuário sem permissão para acessar a rota');
    }
    return { actorType: 'USER' as const, actorId: BigInt(user.id) };
  }

  const client = await attachApiClientFromRequest(req, route.id);
  if (client) {
    return { actorType: 'CLIENT' as const, actorId: BigInt(client.id) };
  }

  throw new HttpError(401, 'Autenticação necessária');
}

function buildProxyHeaders(req: Request) {
  const headers = new Headers();

  for (const [key, value] of Object.entries(req.headers)) {
    if (HOP_BY_HOP_HEADERS.has(key.toLowerCase())) continue;
    if (typeof value === 'string') headers.set(key, value);
    if (Array.isArray(value)) headers.set(key, value.join(','));
  }

  headers.set('x-forwarded-by', 'titans-perdidos-api-manager');
  headers.set('x-forwarded-host', req.get('host') ?? 'unknown');
  headers.set('x-forwarded-proto', req.protocol);
  headers.set('x-request-id', req.requestId ?? '');
  headers.set('x-internal-shared-secret', env.INTERNAL_SHARED_SECRET);
  return headers;
}

function buildRequestBody(req: Request) {
  if (['GET', 'HEAD'].includes(req.method.toUpperCase())) return undefined;
  if (req.body == null) return undefined;
  const contentType = req.header('content-type') ?? '';
  if (contentType.includes('application/json')) return JSON.stringify(req.body);
  if (contentType.includes('application/x-www-form-urlencoded')) {
    const params = new URLSearchParams();
    Object.entries(req.body).forEach(([key, value]) => params.append(key, String(value)));
    return params;
  }
  if (typeof req.body === 'string') return req.body;
  return JSON.stringify(req.body);
}

export async function resolveGatewayRequest(req: Request) {
  const serviceSlug = req.params.serviceSlug;
  const requestPath = tailFromParams(req.params.splat);

  const service = await prisma.service.findUnique({
    where: { slug: serviceSlug },
    include: {
      routes: {
        where: { isActive: true },
        orderBy: { publicPathPrefix: 'desc' }
      }
    }
  });

  if (!service || !service.isActive) {
    throw new HttpError(404, 'Serviço não encontrado ou inativo');
  }

  const normalizedRequestPath = normalizePrefix(requestPath);
  const candidates = service.routes
    .filter((route) => route.method === req.method.toUpperCase() || route.method === 'ALL')
    .filter((route) => {
      const prefix = normalizePrefix(route.publicPathPrefix);
      return prefix === '/' || normalizedRequestPath === prefix || normalizedRequestPath.startsWith(`${prefix}/`);
    })
    .sort((a, b) => normalizePrefix(b.publicPathPrefix).length - normalizePrefix(a.publicPathPrefix).length);

  const matchedRoute = candidates[0];
  if (!matchedRoute) {
    throw new HttpError(404, 'Rota pública não cadastrada para este serviço');
  }

  const actor = await authorizeRequest(req, matchedRoute);
  const routePrefix = normalizePrefix(matchedRoute.publicPathPrefix);
  const suffix = matchedRoute.stripPrefix && routePrefix !== '/' ? normalizedRequestPath.slice(routePrefix.length) || '/' : normalizedRequestPath;
  const targetPath = joinPaths(joinPaths(service.basePath, matchedRoute.targetPathPrefix), suffix === '/' ? '' : suffix);
  const url = new URL(`${service.protocol}://${service.host}:${service.port}${targetPath}`);

  Object.entries(req.query).forEach(([key, value]) => {
    if (Array.isArray(value)) value.forEach((item) => url.searchParams.append(key, String(item)));
    else if (value != null) url.searchParams.append(key, String(value));
  });

  return {
    service,
    route: matchedRoute,
    actor,
    upstreamUrl: url.toString(),
    headers: buildProxyHeaders(req),
    body: buildRequestBody(req)
  };
}

export async function proxyGatewayRequest(req: Request) {
  const resolved = await resolveGatewayRequest(req);
  const response = await fetch(resolved.upstreamUrl, {
    method: req.method,
    headers: resolved.headers,
    body: resolved.body,
    signal: AbortSignal.timeout(resolved.service.timeoutMs)
  });

  const contentType = response.headers.get('content-type') ?? 'application/json';
  const payload = contentType.includes('application/json') ? await response.text() : await response.text();

  await prisma.auditLog.create({
    data: {
      requestId: req.requestId ?? 'unknown',
      actorType: resolved.actor.actorType,
      actorId: resolved.actor.actorId,
      method: req.method.toUpperCase(),
      path: req.originalUrl,
      targetService: resolved.service.slug,
      statusCode: response.status,
      ipAddress: req.ip,
      userAgent: req.get('user-agent') ?? null
    }
  });

  return {
    status: response.status,
    body: payload,
    contentType,
    headers: response.headers
  };
}
