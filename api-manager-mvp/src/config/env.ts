import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().default('127.0.0.1'),
  PORT: z.coerce.number().int().positive().default(3000),
  APP_NAME: z.string().default('Titans Perdidos API Manager'),
  APP_URL: z.string().url().default('http://localhost:3000'),
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_TTL: z.string().default('7d'),
  COOKIE_DOMAIN: z.string().optional(),
  COOKIE_SECURE: z.coerce.boolean().default(false),
  ADMIN_EMAIL: z.string().email().default('admin@titansperdidos.com.br'),
  ADMIN_PASSWORD: z.string().min(8).default('TroqueAgora123!'),
  INTERNAL_SHARED_SECRET: z.string().min(16),
  TRUST_PROXY: z.coerce.boolean().default(true)
});

export const env = envSchema.parse(process.env);
