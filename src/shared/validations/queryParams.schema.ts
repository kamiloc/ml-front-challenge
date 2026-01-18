import { z } from 'zod';

export const referrerSchema = z
  .string()
  .max(500, 'validation.referrer.maxLength')
  .regex(/^\/[\w\-\/]*$/, 'validation.referrer.invalidFormat')
  .default('/');

export const tokenSchema = z
  .string()
  .min(1, 'validation.token.required')
  .max(256, 'validation.token.maxLength')
  .regex(/^[\w\-]+$/, 'validation.token.invalidFormat');

export const queryParamsSchema = z.object({
  referrer: referrerSchema,
  token: tokenSchema,
});

export type QueryParamsType = z.infer<typeof queryParamsSchema>;

export function parseQueryParams(params: Record<string, string>): {
  success: boolean;
  data: QueryParamsType;
  errors?: Record<string, string>;
} {
  const result = queryParamsSchema.safeParse(params);

  if (result.success) {
    return result;
  }

  const defaults: QueryParamsType = {
    referrer: '/',
    token: '',
  };

  const errors: Record<string, string> = {};
  result.error.errors.forEach((err) => {
    const path = err.path.join('.');
    if (path && !errors[path]) {
      errors[path] = err.message;
    }
  });

  const data: QueryParamsType = {
    referrer: referrerSchema.safeParse(params.referrer).data || defaults.referrer,
    token: tokenSchema.safeParse(params.token).data || defaults.token,
  };

  return { success: false, data, errors };
}

export function validateToken(token: unknown): {
  valid: boolean;
  error?: string;
} {
  const result = tokenSchema.safeParse(token);
  return {
    valid: result.success,
    error: result.success ? undefined : result.error.errors[0]?.message,
  };
}
