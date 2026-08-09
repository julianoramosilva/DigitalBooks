import type { Request, Response } from 'express';
import { asyncHandler } from '../../lib/async-handler';
import { createRouteSchema, updateRouteSchema } from './route.schemas';
import { createServiceRoute, deleteServiceRoute, listRoutes, updateServiceRoute } from './route.service';

export const getRoutes = asyncHandler(async (_req: Request, res: Response) => {
  const routes = await listRoutes();
  res.json(routes);
});

export const postRoute = asyncHandler(async (req: Request, res: Response) => {
  const payload = createRouteSchema.parse(req.body);
  const route = await createServiceRoute(payload);
  res.status(201).json(route);
});

export const putRoute = asyncHandler(async (req: Request, res: Response) => {
  const payload = updateRouteSchema.parse(req.body);
  const route = await updateServiceRoute(BigInt(req.params.id), payload);
  res.json(route);
});

export const removeRoute = asyncHandler(async (req: Request, res: Response) => {
  await deleteServiceRoute(BigInt(req.params.id));
  res.status(204).send();
});
