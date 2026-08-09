import type { Request, Response } from 'express';
import { asyncHandler } from '../../lib/async-handler';
import { createServiceSchema, updateServiceSchema } from './service.schemas';
import { createService, deleteService, getServiceById, listServices, toggleService, updateService } from './service.service';

export const getServices = asyncHandler(async (_req: Request, res: Response) => {
  const services = await listServices();
  res.json(services);
});

export const getService = asyncHandler(async (req: Request, res: Response) => {
  const service = await getServiceById(BigInt(req.params.id));
  res.json(service);
});

export const postService = asyncHandler(async (req: Request, res: Response) => {
  const payload = createServiceSchema.parse(req.body);
  const service = await createService(payload);
  res.status(201).json(service);
});

export const putService = asyncHandler(async (req: Request, res: Response) => {
  const payload = updateServiceSchema.parse(req.body);
  const service = await updateService(BigInt(req.params.id), payload);
  res.json(service);
});

export const patchServiceToggle = asyncHandler(async (req: Request, res: Response) => {
  const service = await toggleService(BigInt(req.params.id));
  res.json(service);
});

export const removeService = asyncHandler(async (req: Request, res: Response) => {
  await deleteService(BigInt(req.params.id));
  res.status(204).send();
});
