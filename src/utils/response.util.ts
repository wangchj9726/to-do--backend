import { Response } from 'express';
import { ApiSuccess, ApiError } from '../types/api.types';

export function sendSuccess<T>(
  res: Response,
  data: T,
  options: { statusCode?: number; message?: string } = {},
): void {
  const { statusCode = 200, message } = options;
  const body: ApiSuccess<T> = { success: true, data, ...(message && { message }) };
  res.status(statusCode).json(body);
}

export function sendError(
  res: Response,
  statusCode: number,
  code: string,
  message: string,
  details?: unknown,
): void {
  const body: ApiError = {
    success: false,
    error: { code, message, ...(details !== undefined && { details }) },
  };
  res.status(statusCode).json(body);
}
