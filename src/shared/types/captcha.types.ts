export type CaptchaLoadingState = 'idle' | 'loading' | 'ready' | 'error';

export interface CaptchaState {
  loadingState: CaptchaLoadingState;
  token: string | null;
  isExpired: boolean;
  error: string | null;
}

export interface CaptchaVerificationResult {
  success: boolean;
  challenge_ts?: string;
  hostname?: string;
  errorCodes?: string[];
}

export interface GoogleReCaptchaResponse {
  success: boolean;
  challenge_ts?: string;
  hostname?: string;
  'error-codes'?: string[];
}

export const CAPTCHA_ERROR_CODES = {
  MISSING_INPUT_SECRET: 'missing-input-secret',
  INVALID_INPUT_SECRET: 'invalid-input-secret',
  MISSING_INPUT_RESPONSE: 'missing-input-response',
  INVALID_INPUT_RESPONSE: 'invalid-input-response',
  BAD_REQUEST: 'bad-request',
  TIMEOUT_OR_DUPLICATE: 'timeout-or-duplicate',
} as const;

export type CaptchaErrorCode = (typeof CAPTCHA_ERROR_CODES)[keyof typeof CAPTCHA_ERROR_CODES];

export const CAPTCHA_TOKEN_EXPIRY_MS = 2 * 60 * 1000; // 2 minutes
