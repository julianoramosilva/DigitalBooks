import { z } from 'zod';

export const createClientSchema = z.object({
  name: z.string().min(2).max(120),
  routeIds: z.array(z.coerce.bigint()).default([])
});
