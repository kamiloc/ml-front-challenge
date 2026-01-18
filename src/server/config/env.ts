import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default('3000'),
  HOST: z.string().default('localhost'),
  RECAPTCHA_SITE_KEY: z.string().min(1, 'RECAPTCHA_SITE_KEY is required'),
  RECAPTCHA_SECRET_KEY: z.string().min(1, 'RECAPTCHA_SECRET_KEY is required'),
  MELI_USERS_API_URL: z.string().url().optional(),
  MELI_COUNTRIES_API_URL: z.string().url().optional(),
  CORS_ORIGIN: z.string().default('*'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const envWithDefaults = {
    ...process.env,
    RECAPTCHA_SITE_KEY: process.env.RECAPTCHA_SITE_KEY || 'test-site-key',
    RECAPTCHA_SECRET_KEY: process.env.RECAPTCHA_SECRET_KEY || 'test-secret-key',
  };

  const result = envSchema.safeParse(envWithDefaults);

  if (!result.success) {
    console.error('Invalid environment variables:');

    result.error.errors.forEach((err) => {
      console.error(`  ${err.path.join('.')}: ${err.message}`);
    });

    throw new Error('Environment validation failed');
  }

  return result.data;
}

export const env = loadEnv();
export const isDev = env.NODE_ENV === 'development';
export const isProd = env.NODE_ENV === 'production';
