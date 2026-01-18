interface ClientEnv {
  RECAPTCHA_SITE_KEY: string;
  API_BASE_URL: string;
  IS_DEV: boolean;
}

function getEnv(): ClientEnv {
  return {
    RECAPTCHA_SITE_KEY: import.meta.env.RECAPTCHA_SITE_KEY || '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI',
    API_BASE_URL: import.meta.env.VITE_API_BASE_URL || '/api',
    IS_DEV: import.meta.env.DEV ?? true,
  };
}

export const clientEnv = getEnv();