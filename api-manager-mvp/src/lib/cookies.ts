import type { Response } from 'express';
import { env } from '../config/env';

const baseCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: env.COOKIE_SECURE,
  domain: env.COOKIE_DOMAIN,
  path: '/'
};

export function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  res.cookie('tp_access_token', accessToken, { ...baseCookieOptions, maxAge: 15 * 60 * 1000 });
  res.cookie('tp_refresh_token', refreshToken, { ...baseCookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
}

export function clearAuthCookies(res: Response) {
  res.clearCookie('tp_access_token', baseCookieOptions);
  res.clearCookie('tp_refresh_token', baseCookieOptions);
}
