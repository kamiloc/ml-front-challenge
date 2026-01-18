import { useState, useCallback, useRef, useEffect } from "react";
import type { CaptchaLoadingState } from "@shared/types/captcha.types";

const RECAPTCHA_SCRIPT_ID = "recaptcha-script";

declare global {
  interface Window {
    grecaptcha: {
      ready: (callback: () => void) => void;
      render: (
        container: HTMLElement | string,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback": () => void;
          "error-callback": () => void;
          theme?: "light" | "dark";
          size?: "normal" | "compact";
          hl?: string;
        },
      ) => number;
      reset: (widgetId?: number) => void;
      getResponse: (widgetId?: number) => string;
    };
  }
}

let scriptLoadPromise: Promise<void> | null = null;
let scriptLoaded = false;

function loadReCaptchaScript(language?: string): Promise<void> {
  if (scriptLoaded) {
    return Promise.resolve();
  }

  if (scriptLoadPromise) {
    return scriptLoadPromise;
  }

  const existingScript = document.getElementById(RECAPTCHA_SCRIPT_ID);
  if (existingScript) {
    scriptLoaded = true;
    return Promise.resolve();
  }

  scriptLoadPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    const langParam = language ? `&hl=${language}` : "";
    script.src = `https://www.google.com/recaptcha/api.js?render=explicit${langParam}`;
    script.id = RECAPTCHA_SCRIPT_ID;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      scriptLoaded = true;
      resolve();
    };

    script.onerror = () => {
      scriptLoadPromise = null;
      reject(new Error("Failed to load reCAPTCHA script"));
    };

    document.head.appendChild(script);
  });

  return scriptLoadPromise;
}

interface UseReCaptchaOptions {
  siteKey?: string;
  language?: string;
  onVerify?: (token: string) => void;
  onExpire?: () => void;
  onError?: (error: Error) => void;
}

interface UseReCaptchaReturn {
  loadingState: CaptchaLoadingState;
  error: Error | null;
  loadReCaptcha: () => Promise<void>;
  renderCaptcha: (container: HTMLElement) => void;
  reset: () => void;
  getResponse: () => string | null;
}

export function useReCaptcha(options: UseReCaptchaOptions): UseReCaptchaReturn {
  const { siteKey, language, onVerify, onExpire, onError } = options;

  const [loadingState, setLoadingState] = useState<CaptchaLoadingState>("idle");
  const [error, setError] = useState<Error | null>(null);
  const widgetIdRef = useRef<number | null>(null);
  const isLoadingRef = useRef(false);

  const loadReCaptcha = useCallback(async (): Promise<void> => {
    if (isLoadingRef.current || loadingState === "ready") {
      return;
    }

    isLoadingRef.current = true;
    setLoadingState("loading");
    setError(null);

    try {
      await loadReCaptchaScript(language);

      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error("reCAPTCHA initialization timeout"));
        }, 10000);

        if (window.grecaptcha) {
          window.grecaptcha.ready(() => {
            clearTimeout(timeout);
            resolve();
          });
        } else {
          clearTimeout(timeout);
          reject(new Error("reCAPTCHA not available"));
        }
      });

      setLoadingState("ready");
    } catch (err) {
      const loadError =
        err instanceof Error ? err : new Error("Failed to load reCAPTCHA");
      setError(loadError);
      setLoadingState("error");
      onError?.(loadError);
    } finally {
      isLoadingRef.current = false;
    }
  }, [loadingState, language, onError]);

  const renderCaptcha = useCallback(
    (container: HTMLElement) => {
      if (loadingState !== "ready" || !window.grecaptcha) {
        return;
      }

      if (widgetIdRef.current !== null || !siteKey) {
        return;
      }

      try {
        widgetIdRef.current = window.grecaptcha.render(container, {
          sitekey: siteKey,
          callback: (token: string) => {
            onVerify?.(token);
          },
          "expired-callback": () => {
            onExpire?.();
          },
          "error-callback": () => {
            const captchaError = new Error("reCAPTCHA encountered an error");
            setError(captchaError);
            onError?.(captchaError);
          },
          theme: "light",
          size: "normal",
          hl: language,
        });
      } catch (err) {
        const renderError =
          err instanceof Error ? err : new Error("Failed to render reCAPTCHA");
        setError(renderError);
        onError?.(renderError);
      }
    },
    [loadingState, siteKey, language, onVerify, onExpire, onError],
  );

  const reset = useCallback(() => {
    if (window.grecaptcha && widgetIdRef.current !== null) {
      window.grecaptcha.reset(widgetIdRef.current);
    }
  }, []);

  const getResponse = useCallback((): string | null => {
    if (window.grecaptcha && widgetIdRef.current !== null) {
      return window.grecaptcha.getResponse(widgetIdRef.current) || null;
    }
    return null;
  }, []);

  useEffect(() => {
    return () => {
      widgetIdRef.current = null;
    };
  }, []);

  return {
    loadingState,
    error,
    loadReCaptcha,
    renderCaptcha,
    reset,
    getResponse,
  };
}