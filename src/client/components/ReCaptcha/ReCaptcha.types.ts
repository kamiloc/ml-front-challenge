export interface ReCaptchaProps {
  siteKey?: string;
  onVerify: (token: string) => void;
  onExpire?: () => void;
  onError?: (error: Error) => void;
  onLoad?: () => void;
  language?: string;
  triggerLoad?: boolean;
}

export interface ReCaptchaRef {
  reset: () => void;
  getResponse: () => string | null;
}
