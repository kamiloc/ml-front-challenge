import { z, ZodSchema } from 'zod';
import type { Request, Response, NextFunction } from 'express';

import { AppError } from '@server/middleware/errorHandler.js';

type ValidationTarget = 'body' | 'query' | 'params';

interface ValidationOptions {
  stripUnknown?: boolean;
}

export function validateRequest<
  TBody extends ZodSchema = ZodSchema,
  TQuery extends ZodSchema = ZodSchema,
  TParams extends ZodSchema = ZodSchema
>(
  schemas: {
    body?: TBody;
    query?: TQuery;
    params?: TParams;
  },
  options: ValidationOptions = { stripUnknown: true }
) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const errors: Record<string, string[]> = {};
    const targets: ValidationTarget[] = ['body', 'query', 'params'];

    for (const target of targets) {
      const schema = schemas[target];
      if (!schema) continue;

      const result = schema.safeParse(req[target]);

      if (!result.success) {
        result.error.errors.forEach((err) => {
          const path = `${target}.${err.path.join('.')}`;
          if (!errors[path]) {
            errors[path] = [];
          }
          errors[path].push(err.message);
        });
      } else if (options.stripUnknown) {
        req[target] = result.data;
      }
    }

    if (Object.keys(errors).length > 0) {
      next(AppError.badRequest('Validation failed', errors));
      return;
    }

    next();
  };
}

export function validateBody<T extends ZodSchema>(schema: T) {
  return validateRequest({ body: schema });
}

export function validateQuery<T extends ZodSchema>(schema: T) {
  return validateRequest({ query: schema });
}

export function validateParams<T extends ZodSchema>(schema: T) {
  return validateRequest({ params: schema });
}

