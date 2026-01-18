import { useEffect, useState, useCallback, useRef } from "react";

import { clientEnv } from "@client/config/env";
import { useForm } from "@client/hooks/useForm";
import { useI18n } from "@client/context/I18nContext";
import type { FormValues } from "@shared/types/form.types";
import { validateField } from "@shared/validations/form.schema";
import { ReCaptcha, type ReCaptchaRef } from "@client/components/ReCaptcha";

import type {
  VerificationFormProps,
  VerificationFormState,
  InitialFormData,
} from "./VerificationForm.types";

import styles from "./VerificationForm.module.scss";

const API_BASE_URL = clientEnv.API_BASE_URL;

const initialValues: FormValues = {
  fullname: "",
  countryId: "",
  address: "",
  captchaToken: "",
};

export function VerificationForm({
  token,
  referrer,
}: VerificationFormProps): JSX.Element {
  const { t, locale } = useI18n();
  const captchaRef = useRef<ReCaptchaRef>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [state, setState] = useState<VerificationFormState>({
    isLoading: true,
    isSubmitting: false,
    isSuccess: false,
    initialData: null,
    loadError: null,
  });

  const [captchaState, setCaptchaState] = useState({
    shouldLoad: false,
    isExpired: false,
    hasError: false,
  });

  const {
    values,
    errors,
    touched,
    isValid,
    handleChange,
    handleBlur,
    setFieldValue,
    setValues,
    validateForm,
  } = useForm<FormValues>({
    initialValues,
    validate: (vals) => {
      const fieldErrors: Partial<Record<keyof FormValues, string>> = {};

      const fullnameError = validateField("fullname", vals.fullname);
      if (fullnameError) fieldErrors.fullname = t(fullnameError);

      const countryError = validateField("countryId", vals.countryId);
      if (countryError) fieldErrors.countryId = t(countryError);

      const addressError = validateField("address", vals.address);
      if (addressError) fieldErrors.address = t(addressError);

      const captchaError = validateField("captchaToken", vals.captchaToken);
      if (captchaError) fieldErrors.captchaToken = t(captchaError);

      return fieldErrors;
    },
  });

  useEffect(() => {
    async function loadInitialData(): Promise<void> {
      try {
        const response = await fetch(
          `${API_BASE_URL}/meli-users?token=${encodeURIComponent(token)}`,
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.error?.message || "Failed to load form data",
          );
        }

        const result = await response.json();

        setValues({
          fullname: result.data.user.fullname,
          countryId: result.data.user.countryId,
          address: result.data.user.address,
          captchaToken: "",
        });

        setState((prev) => ({
          ...prev,
          isLoading: false,
          initialData: {
            countries: result.data.countries,
            captchaSiteKey: result.data.captchaSiteKey,
          },
        }));
      } catch (error) {
        setState((prev) => ({
          ...prev,
          isLoading: false,
          loadError: error instanceof Error ? error.message : "Unknown error",
        }));
      }
    }

    loadInitialData();
  }, []);

  useEffect(() => {
    if (state.initialData?.captchaSiteKey) {
      setCaptchaState((prev) => ({ ...prev, shouldLoad: true }));
    }
  }, [state.initialData?.captchaSiteKey]);

  const handleCaptchaVerify = useCallback(
    (captchaToken: string) => {
      setFieldValue("captchaToken", captchaToken);
      setCaptchaState((prev) => ({
        ...prev,
        isExpired: false,
        hasError: false,
      }));
    },
    [setFieldValue],
  );

  const handleCaptchaExpire = useCallback(() => {
    setFieldValue("captchaToken", "");
    setCaptchaState((prev) => ({ ...prev, isExpired: true }));
  }, [setFieldValue]);

  const handleCaptchaError = useCallback(() => {
    setFieldValue("captchaToken", "");
    setCaptchaState((prev) => ({ ...prev, hasError: true }));
  }, [setFieldValue]);

  const resetCaptcha = useCallback(() => {
    captchaRef.current?.reset();
    setFieldValue("captchaToken", "");
    setCaptchaState((prev) => ({ ...prev, isExpired: false, hasError: false }));
  }, [setFieldValue]);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();

    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      return;
    }

    setState((prev) => ({ ...prev, isSubmitting: true }));

    try {
      const response = await fetch(`${API_BASE_URL}/verification/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...values,
          token,
          referrer,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();

        if (errorData.error?.code === "CAPTCHA_FAILED") {
          resetCaptcha();
          throw new Error(t("validation.captcha.failed"));
        }

        throw new Error(errorData.error?.message || "Submission failed");
      }

      const result = await response.json();

      setState((prev) => ({
        ...prev,
        isSubmitting: false,
        isSuccess: true,
      }));

      if (result.data.redirectUrl) {
        setTimeout(() => {
          window.location.href = result.data.redirectUrl;
        }, 2000);
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isSubmitting: false,
      }));
      resetCaptcha();
      console.error("Submission error:", error);
    }
  };

  const getCaptchaLanguage = (): "es" | "pt" => {
    return locale === "pt-BR" ? "pt" : "es";
  };

  if (state.isLoading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}>{t("common.loading")}</div>
      </div>
    );
  }

  if (state.loadError) {
    return (
      <div className={styles.errorState}>
        <div className={styles.errorMessage} role="alert">
          <p>{state.loadError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className={styles.retryButton}
          >
            {t("common.retry")}
          </button>
        </div>
      </div>
    );
  }

  if (state.isSuccess) {
    return (
      <div className={styles.success}>
        <div className={styles.successMessage} role="status">
          <h2>{t("form.successTitle")}</h2>
          <p>{t("form.successMessage")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.formContainer}>
      <h1>{t("form.title")}</h1>
      <p>{t("form.subtitle")}</p>

      <form
        ref={formRef}
        className={styles.form}
        onSubmit={handleSubmit}
        noValidate
        aria-labelledby="form-title"
      >
        <div
          className={`${styles.field} ${errors.fullname && touched.fullname ? styles["field--error"] : ""}`}
        >
          <label htmlFor="fullname" className={styles.label}>
            {t("form.fullname.label")}
            <span className={styles.required}>*</span>
          </label>
          <input
            type="text"
            id="fullname"
            name="fullname"
            value={values.fullname}
            onChange={(e) => handleChange("fullname", e.target.value)}
            onBlur={() => handleBlur("fullname")}
            disabled={state.isSubmitting}
            placeholder={t("form.fullname.placeholder")}
            aria-required="true"
            aria-invalid={!!(errors.fullname && touched.fullname)}
            aria-describedby={errors.fullname ? "fullname-error" : undefined}
            className={styles.input}
          />
          {errors.fullname && touched.fullname && (
            <span id="fullname-error" className={styles.error} role="alert">
              {errors.fullname}
            </span>
          )}
        </div>

        <div
          className={`${styles.field} ${errors.countryId && touched.countryId ? styles["field--error"] : ""}`}
        >
          <label htmlFor="countryId" className={styles.label}>
            {t("form.country.label")}
            <span className={styles.required}>*</span>
          </label>
          <select
            id="countryId"
            name="countryId"
            value={values.countryId}
            onChange={(e) => handleChange("countryId", e.target.value)}
            onBlur={() => handleBlur("countryId")}
            disabled={state.isSubmitting}
            aria-required="true"
            aria-invalid={!!(errors.countryId && touched.countryId)}
            aria-describedby={errors.countryId ? "countryId-error" : undefined}
            className={styles.select}
          >
            <option value="">{t("form.country.placeholder")}</option>
            {state.initialData?.countries.map((country) => (
              <option key={country.id} value={country.id}>
                {country.name}
              </option>
            ))}
          </select>
          {errors.countryId && touched.countryId && (
            <span id="countryId-error" className={styles.error} role="alert">
              {errors.countryId}
            </span>
          )}
        </div>

        <div
          className={`${styles.field} ${errors.address && touched.address ? styles["field--error"] : ""}`}
        >
          <label htmlFor="address" className={styles.label}>
            {t("form.address.label")}
            <span className={styles.required}>*</span>
          </label>
          <input
            type="text"
            id="address"
            name="address"
            value={values.address}
            onChange={(e) => handleChange("address", e.target.value)}
            onBlur={() => handleBlur("address")}
            disabled={state.isSubmitting}
            placeholder={t("form.address.placeholder")}
            aria-required="true"
            aria-invalid={!!(errors.address && touched.address)}
            aria-describedby={errors.address ? "address-error" : undefined}
            className={styles.input}
          />
          {errors.address && touched.address && (
            <span id="address-error" className={styles.error} role="alert">
              {errors.address}
            </span>
          )}
        </div>

        <div
          className={`${styles.field} ${styles["field--captcha"]} ${errors.captchaToken && touched.captchaToken ? styles["field--error"] : ""}`}
        >
          <label className={styles.label}>
            {t("form.captcha.label")}
            <span className={styles.required}>*</span>
          </label>

          <ReCaptcha
            ref={captchaRef}
            siteKey={state.initialData?.captchaSiteKey}
            language={getCaptchaLanguage()}
            onVerify={handleCaptchaVerify}
            onExpire={handleCaptchaExpire}
            onError={handleCaptchaError}
            triggerLoad={captchaState.shouldLoad}
          />

          {values.captchaToken && !captchaState.isExpired && (
            <span className={styles.captchaSuccess}>
              {t("form.captcha.verified")}
            </span>
          )}

          {captchaState.isExpired && (
            <span className={styles.warning} role="alert">
              {t("validation.captcha.expired")}
            </span>
          )}

          {errors.captchaToken && touched.captchaToken && (
            <span className={styles.error} role="alert">
              {errors.captchaToken}
            </span>
          )}
        </div>

        <div className={styles.actions}>
          <button
            type="submit"
            disabled={state.isSubmitting || !isValid || !values.captchaToken}
            className={styles.submitButton}
          >
            {state.isSubmitting ? t("form.submitting") : t("form.submit")}
          </button>
        </div>
      </form>
    </div>
  );
}
