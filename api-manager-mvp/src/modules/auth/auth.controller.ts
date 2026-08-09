import { z } from 'zod';
import type { Request, Response } from 'express';
import { asyncHandler } from '../../lib/async-handler';
import { clearAuthCookies, setAuthCookies } from '../../lib/cookies';
import { HttpError } from '../../lib/http-error';
import { prisma } from '../../config/prisma';
import { authenticateUser, issueTokens, refreshTokens, revokeRefreshToken } from './auth.service';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const payload = loginSchema.parse(req.body);
  const user = await authenticateUser(payload.email, payload.password);
  const tokens = await issueTokens(user);
  setAuthCookies(res, tokens.accessToken, tokens.refreshToken);

  res.json({
    message: 'Login efetuado com sucesso',
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    user: {
      id: user.id.toString(),
      name: user.name,
      email: user.email,
      roles: tokens.roles
    }
  });
});

export const loginPage = asyncHandler(async (_req: Request, res: Response) => {
  res.render('auth/login', { title: 'Login', error: null });
});

export const loginSession = asyncHandler(async (req: Request, res: Response) => {
  const payload = loginSchema.parse(req.body);
  const user = await authenticateUser(payload.email, payload.password);
  const tokens = await issueTokens(user);
  setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
  res.redirect('/dashboard');
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.body.refreshToken || req.cookies?.tp_refresh_token;
  if (!refreshToken) throw new HttpError(401, 'Refresh token ausente');

  const tokens = await refreshTokens(refreshToken);
  setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
  res.json(tokens);
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, 'Usuário não autenticado');

  const user = await prisma.user.findUnique({
    where: { id: BigInt(req.user.id) },
    include: { userRoles: { include: { role: true } } }
  });

  if (!user) throw new HttpError(404, 'Usuário não encontrado');

  res.json({
    id: user.id.toString(),
    name: user.name,
    email: user.email,
    roles: user.userRoles.map((item) => item.role.name)
  });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.body?.refreshToken || req.cookies?.tp_refresh_token;
  if (refreshToken) {
    await revokeRefreshToken(refreshToken);
  }
  clearAuthCookies(res);
  res.json({ message: 'Logout efetuado com sucesso' });
});

export const logoutSession = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.tp_refresh_token;
  if (refreshToken) {
    await revokeRefreshToken(refreshToken);
  }
  clearAuthCookies(res);
  res.redirect('/login');
});
