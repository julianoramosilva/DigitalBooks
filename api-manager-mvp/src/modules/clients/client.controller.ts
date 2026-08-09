import type { Request, Response } from 'express';
import { asyncHandler } from '../../lib/async-handler';
import { createClientSchema } from './client.schemas';
import { createClient, listClients, regenerateClientKey, revokeClient } from './client.service';

export const getClients = asyncHandler(async (_req: Request, res: Response) => {
  const clients = await listClients();
  res.json(clients);
});

export const postClient = asyncHandler(async (req: Request, res: Response) => {
  const payload = createClientSchema.parse(req.body);
  const result = await createClient(payload.name, payload.routeIds);
  res.status(201).json(result);
});

export const postClientRegenerate = asyncHandler(async (req: Request, res: Response) => {
  const result = await regenerateClientKey(BigInt(req.params.id));
  res.json(result);
});

export const patchClientRevoke = asyncHandler(async (req: Request, res: Response) => {
  const client = await revokeClient(BigInt(req.params.id));
  res.json(client);
});
