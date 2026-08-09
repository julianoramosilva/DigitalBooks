import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../lib/http-error';

export function errorMiddleware(error: unknown, req: Request, res: Response, _next: NextFunction) {
  const statusCode = error instanceof HttpError ? error.statusCode : 500;
  const message = error instanceof Error ? error.message : 'Erro interno';
  const details = error instanceof HttpError ? error.details : undefined;

  if (req.accepts('html') && !req.path.startsWith('/auth') && !req.path.startsWith('/admin') && !req.path.startsWith('/gateway')) {
    return res.status(statusCode).send(`<h1>${statusCode}</h1><p>${message}</p>`);
  }

  return res.status(statusCode).json({
    error: message,
    requestId: req.requestId,
    ...(details ? { details } : {})
  });
}
