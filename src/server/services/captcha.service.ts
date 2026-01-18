import { env, isDev } from '../config/env.js';
import type {
  CaptchaVerificationResult,
  GoogleReCaptchaResponse,
} from '@shared/types/captcha.types.js';

const VERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify';
const TIMEOUT_MS = 5000;

export class CaptchaService {
  private readonly secretKey: string;

  constructor() {
    this.secretKey = env.RECAPTCHA_SECRET_KEY;
  }

  async verify(token: string, remoteIp?: string): Promise<CaptchaVerificationResult> {
    if (!token) {
      return {
        success: false,
        errorCodes: ['missing-input-response'],
      };
    }

    if (isDev && this.secretKey === 'test-secret-key') {
      console.log('[CaptchaService] Development mode: skipping verification');
      return { success: true };
    }

    try {
      const params = new URLSearchParams({
        secret: this.secretKey,
        response: token,
      });

      if (remoteIp) {
        params.append('remoteip', remoteIp);
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

      const response = await fetch(VERIFY_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        console.error(`[CaptchaService] HTTP error: ${response.status}`);
        return {
          success: false,
          errorCodes: ['network-error'],
        };
      }

      const data = await response.json() as GoogleReCaptchaResponse;

      return {
        success: data.success,
        challenge_ts: data.challenge_ts,
        hostname: data.hostname,
        errorCodes: data['error-codes'],
      };
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.error('[CaptchaService] Request timeout');
        return {
          success: false,
          errorCodes: ['timeout-or-duplicate'],
        };
      }

      console.error('[CaptchaService] Verification error:', error);
      return {
        success: false,
        errorCodes: ['internal-error'],
      };
    }
  }

  getSiteKey(): string {
    return env.RECAPTCHA_SITE_KEY;
  }

  getErrorMessage(errorCodes?: string[]): string {
    if (!errorCodes || errorCodes.length === 0) {
      return 'CAPTCHA verification failed. Please try again';
    }

    const errorMap: Record<string, string> = {
      'missing-input-secret': 'Server configuration error',
      'invalid-input-secret': 'Server configuration error',
      'missing-input-response': 'Please complete the CAPTCHA',
      'invalid-input-response': 'CAPTCHA verification failed. Please try again',
      'bad-request': 'Invalid request. Please refresh and try again',
      'timeout-or-duplicate': 'CAPTCHA expired. Please try again',
      'internal-error': 'Verification error. Please try again',
      'network-error': 'Network error. Please check your connection',
    };

    for (const code of errorCodes) {
      if (errorMap[code]) {
        return errorMap[code];
      }
    }

    return 'CAPTCHA verification failed. Please try again';
  }
}

export const captchaService = new CaptchaService();
