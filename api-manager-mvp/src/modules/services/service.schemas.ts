import { z } from 'zod';

export const createServiceSchema = z.object({
  name: z.string().min(3).max(120),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/),
  protocol: z.enum(['http', 'https']).default('http'),
  host: z.string().min(1).max(255),
  port: z.coerce.number().int().positive().max(65535),
  basePath: z.string().default('/'),
  healthcheckPath: z.string().optional(),
  timeoutMs: z.coerce.number().int().positive().max(60000).default(10000),
  isActive: z.coerce.boolean().default(true),
  requiresAuth: z.coerce.boolean().default(true),
  notes: z.string().optional().nullable()
});

export const updateServiceSchema = createServiceSchema.partial();
