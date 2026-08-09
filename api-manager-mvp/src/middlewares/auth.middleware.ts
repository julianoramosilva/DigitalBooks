import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { HttpError } from '../lib/http-error';
import { verifyAccessToken } from '../lib/jwt';

function extractToken(req: Request) {
  const bearer = req.header('authorization');
  if (bearer?.startsWith('Bearer ')) return bearer.slice(7);
  const cookieToken = req.cookies?.tp_access_token;
  if (cookieToken) return cookieToken as string;
  return null;
}

export async function attachUserFromRequest(req: Request) {
  const token = extractToken(req);
  if (!token) return null;

  const payload = verifyAccessToken(token);
  const user = await prisma.user.findUnique({
    where: { id: BigInt(payload.sub) },
    include: { userRoles: { include: { role: true } } }
  });

  if (!user || user.status !== 'ACTIVE') {
    throw new HttpError(401, 'Usuário inválido ou inativo');
  }

  req.user = {
    id: user.id.toString(),
    email: user.email,
    roles: user.userRoles.map((entry) => entry.role.name)
  };

  return req.user;
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    await attachUserFromRequest(req);
    next();
  } catch (error) {
    next(error);
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const user = await attachUserFromRequest(req);
    if (!user) throw new HttpError(401, 'Autenticação necessária');
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new HttpError(401, 'Autenticação necessária'));
    }

    const allowed = req.user.roles.some((role) => roles.includes(role));
    if (!allowed) {
      return next(new HttpError(403, 'Permissão insuficiente'));
    }

    next();
  };
}

export function requireSessionAuth(req: Request, res: Response, next: NextFunction) {
  attachUserFromRequest(req)
    .then((user) => {
      if (!user) {
        return res.redirect('/login');
      }
      next();
    })
    .catch(() => res.redirect('/login'));
}
