import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import { sendError } from '../utils/response.util';
import env from '../config/env';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function globalErrorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError && err.isOperational) {
    sendError(res, err.statusCode, err.code, err.message, err.details);
    return;
  }

  const message = err instanceof Error ? err.message : 'An unexpected error occurred';

  if (env.NODE_ENV !== 'production') {
    console.error('[Unhandled Error]', err);
  }

  sendError(res, 500, 'INTERNAL_SERVER_ERROR', env.NODE_ENV === 'production' ? 'Internal server error' : message);
}
