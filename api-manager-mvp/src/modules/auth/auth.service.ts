import { prisma } from '../../config/prisma';
import { comparePassword } from '../../lib/password';
import { HttpError } from '../../lib/http-error';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../lib/jwt';
import { sha256 } from '../../lib/crypto';

function parseTtlToMs(ttl: string) {
  const match = ttl.match(/^(\d+)([smhd])$/i);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const table = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return value * table[unit as keyof typeof table];
}

export async function authenticateUser(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { userRoles: { include: { role: true } } }
  });

  if (!user || user.status !== 'ACTIVE') {
    throw new HttpError(401, 'Credenciais inválidas');
  }

  const ok = await comparePassword(password, user.passwordHash);
  if (!ok) throw new HttpError(401, 'Credenciais inválidas');

  return user;
}

export async function issueTokens(user: {
  id: bigint;
  email: string;
  userRoles: { role: { name: string } }[];
}) {
  const roles = user.userRoles.map((entry) => entry.role.name);
  const accessToken = signAccessToken({ sub: user.id.toString(), email: user.email, roles });
  const refreshToken = signRefreshToken({ sub: user.id.toString(), email: user.email });

  const expiresAt = new Date(Date.now() + parseTtlToMs(process.env.REFRESH_TOKEN_TTL ?? '7d'));
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: sha256(refreshToken),
      expiresAt
    }
  });

  return { accessToken, refreshToken, roles };
}

export async function refreshTokens(refreshToken: string) {
  const payload = verifyRefreshToken(refreshToken);
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash: sha256(refreshToken) } });

  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    throw new HttpError(401, 'Refresh token inválido');
  }

  const user = await prisma.user.findUnique({
    where: { id: BigInt(payload.sub) },
    include: { userRoles: { include: { role: true } } }
  });

  if (!user || user.status !== 'ACTIVE') {
    throw new HttpError(401, 'Usuário inválido');
  }

  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() }
  });

  return issueTokens(user);
}

export async function revokeRefreshToken(refreshToken: string) {
  const hashed = sha256(refreshToken);
  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashed, revokedAt: null },
    data: { revokedAt: new Date() }
  });
}
