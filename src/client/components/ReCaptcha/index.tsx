import {
  useRef,
  useEffect,
  useImperativeHandle,
  forwardRef,
  useCallback,
} from "react";
import { useReCaptcha } from "@client/hooks/useReCaptcha";

import type { ReCaptchaProps, ReCaptchaRef } from "./ReCaptcha.types";

import styles from "./ReCaptcha.module.scss";

export const ReCaptcha = forwardRef<ReCaptchaRef, ReCaptchaProps>(
  function ReCaptcha(
    {
      siteKey,
      onVerify,
      onExpire,
      onError,
      onLoad,
      language,
      triggerLoad = false,
    },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const hasRenderedRef = useRef(false);

    const {
      loadingState,
      error,
      loadReCaptcha,
      renderCaptcha,
      reset,
      getResponse,
    } = useReCaptcha({
      siteKey,
      language,
      onVerify,
      onExpire,
      onError,
    });

    useImperativeHandle(
      ref,
      () => ({
        reset,
        getResponse,
      }),
      [reset, getResponse],
    );

    const handleLoad = useCallback(() => {
      if (loadingState === "idle") {
        loadReCaptcha();
      }
    }, [loadingState, loadReCaptcha]);

    useEffect(() => {
      if (triggerLoad) {
        handleLoad();
      }
    }, [triggerLoad, handleLoad]);

    useEffect(() => {
      if (
        loadingState === "ready" &&
        containerRef.current &&
        !hasRenderedRef.current
      ) {
        hasRenderedRef.current = true;
        renderCaptcha(containerRef.current);
        onLoad?.();
      }
    }, [loadingState, renderCaptcha, onLoad]);

    if (loadingState === "error") {
      return (
        <div className={`${styles.recaptcha} ${styles.error}`}>
          <div className={styles.errorContent}>
            <span className={styles.errorIcon}>!</span>
            <p className={styles.errorMessage}>
              {error?.message || "Failed to load security verification"}
            </p>
            <button
              type="button"
              onClick={() => {
                hasRenderedRef.current = false;
                loadReCaptcha();
              }}
              className={styles.retryBtn}
            >
              Try again
            </button>
          </div>
        </div>
      );
    }

    if (loadingState === "loading" || loadingState === "idle") {
      return (
        <div className={`${styles.recaptcha} ${styles.loading}`}>
          <div className={styles.skeleton}>
            <div className={styles.skeletonCheckbox} />
            <div className={styles.skeletonText}>
              <div
                className={`${styles.skeletonLine} ${styles["skeletonLine--short"]}`}
              />
              <div
                className={`${styles.skeletonLine} ${styles["skeletonLine--long"]}`}
              />
            </div>
            <div className={styles.skeletonLogo} />
          </div>
        </div>
      );
    }

    return (
      <div className={`${styles.recaptcha} ${styles.ready}`}>
        <div ref={containerRef} className={styles.container} />
      </div>
    );
  },
);

export type { ReCaptchaProps, ReCaptchaRef } from "./ReCaptcha.types";
