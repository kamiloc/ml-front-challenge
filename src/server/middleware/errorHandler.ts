import { ZodError } from 'zod';
import type { Request, Response, NextFunction, ErrorRequestHandler } from 'express';

import { env } from '@server/config/env.js';
import { ApiError, API_ERROR_CODES, HTTP_STATUS } from '@shared/types/api.types.js';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message: string, details?: Record<string, string[]>): AppError {
    return new AppError(HTTP_STATUS.BAD_REQUEST, API_ERROR_CODES.VALIDATION_ERROR, message, details);
  }

  static unauthorized(message: string = 'Unauthorized'): AppError {
    return new AppError(HTTP_STATUS.UNAUTHORIZED, API_ERROR_CODES.INVALID_TOKEN, message);
  }

  static notFound(message: string = 'Resource not found'): AppError {
    return new AppError(HTTP_STATUS.NOT_FOUND, API_ERROR_CODES.NOT_FOUND, message);
  }

  static internal(message: string = 'Internal server error'): AppError {
    return new AppError(HTTP_STATUS.INTERNAL_SERVER_ERROR, API_ERROR_CODES.INTERNAL_ERROR, message);
  }

  static captchaFailed(message: string = 'CAPTCHA verification failed'): AppError {
    return new AppError(HTTP_STATUS.BAD_REQUEST, API_ERROR_CODES.CAPTCHA_FAILED, message);
  }
}

function formatZodErrors(error: ZodError): Record<string, string[]> {
  const details: Record<string, string[]> = {};

  error.errors.forEach((err) => {
    const path = err.path.join('.') || 'general';
    if (!details[path]) {
      details[path] = [];
    }
    details[path].push(err.message);
  });

  return details;
}

function buildErrorResponse(
  code: string,
  message: string,
  details?: Record<string, string[]>
): ApiError {
  return {
    success: false,
    error: {
      code,
      message,
      ...(details && { details }),
    },
    timestamp: new Date().toISOString(),
  };
}

export const errorHandler: ErrorRequestHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (env.NODE_ENV === 'development') {
    console.error('Error:', err);
  }

  if (err instanceof ZodError) {
    const details = formatZodErrors(err);
    const response = buildErrorResponse(
      API_ERROR_CODES.VALIDATION_ERROR,
      'Validation failed',
      details
    );
    res.status(HTTP_STATUS.BAD_REQUEST).json(response);
    return;
  }

  if (err instanceof AppError) {
    const response = buildErrorResponse(err.code, err.message, err.details);
    res.status(err.statusCode).json(response);
    return;
  }

  const response = buildErrorResponse(
    API_ERROR_CODES.INTERNAL_ERROR,
    env.NODE_ENV === 'production' ? 'Internal server error' : err.message
  );
  res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
};

export function notFoundHandler(_req: Request, res: Response): void {
  const response = buildErrorResponse(
    API_ERROR_CODES.NOT_FOUND,
    'Route not found'
  );
  res.status(HTTP_STATUS.NOT_FOUND).json(response);
}

export function asyncHandler<T>(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<T>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
