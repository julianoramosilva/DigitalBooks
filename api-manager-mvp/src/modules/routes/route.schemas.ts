import { z } from 'zod';

export const createRouteSchema = z.object({
  serviceId: z.coerce.bigint(),
  method: z.string().trim().transform((value) => value.toUpperCase()).refine((value) => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'ALL'].includes(value), 'Método inválido'),
  publicPathPrefix: z.string().min(1),
  targetPathPrefix: z.string().min(1).default('/'),
  requiresAuth: z.coerce.boolean().default(true),
  requiredRole: z.string().max(50).optional().nullable(),
  rateLimitPerMin: z.coerce.number().int().positive().optional().nullable(),
  stripPrefix: z.coerce.boolean().default(true),
  isActive: z.coerce.boolean().default(true)
});

export const updateRouteSchema = createRouteSchema.partial().omit({ serviceId: true });
