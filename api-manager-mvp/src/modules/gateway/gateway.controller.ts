import type { Request, Response } from 'express';
import { asyncHandler } from '../../lib/async-handler';
import { proxyGatewayRequest } from './gateway.service';

export const handleGateway = asyncHandler(async (req: Request, res: Response) => {
  const result = await proxyGatewayRequest(req);

  result.headers.forEach((value, key) => {
    if (!['transfer-encoding', 'content-length', 'connection'].includes(key.toLowerCase())) {
      res.setHeader(key, value);
    }
  });

  res.status(result.status);
  res.type(result.contentType);
  res.send(result.body);
});
