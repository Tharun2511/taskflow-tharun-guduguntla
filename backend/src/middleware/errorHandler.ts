import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { AppError } from '../types/errors';
import { logger } from '../config/logger';

export const errorHandler: ErrorRequestHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
) => {
  if (err instanceof AppError) {
    const body: Record<string, unknown> = { error: err.message };
    if (err.fields) body.fields = err.fields;
    return res.status(err.statusCode).json(body);
  }

  logger.error({ err }, 'Unhandled error');
  return res.status(500).json({ error: 'internal server error' });
};
