import { useState, useCallback, useMemo } from 'react';

export interface UseFormOptions<T extends Record<string, unknown>> {
  initialValues: T;
  validate?: (values: T) => Partial<Record<keyof T, string>>;
  onSubmit?: (values: T) => Promise<void> | void;
}

export interface UseFormReturn<T extends Record<string, unknown>> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isValid: boolean;
  isDirty: boolean;
  isSubmitting: boolean;
  handleChange: (name: keyof T, value: T[keyof T]) => void;
  handleBlur: (name: keyof T) => void;
  setFieldValue: (name: keyof T, value: T[keyof T]) => void;
  setValues: (values: Partial<T>) => void;
  setFieldError: (name: keyof T, error: string | undefined) => void;
  validateForm: () => Partial<Record<keyof T, string>>;
  validateField: (name: keyof T) => string | undefined;
  reset: () => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
}

export function useForm<T extends Record<string, unknown>>({
  initialValues,
  validate,
  onSubmit,
}: UseFormOptions<T>): UseFormReturn<T> {
  const [values, setValuesState] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isDirty = useMemo(() => {
    return Object.keys(initialValues).some(
      (key) => values[key as keyof T] !== initialValues[key as keyof T]
    );
  }, [values, initialValues]);

  const isValid = useMemo(() => {
    if (!validate) return true;
    const validationErrors = validate(values);
    return Object.keys(validationErrors).length === 0;
  }, [values, validate]);

  const validateForm = useCallback((): Partial<Record<keyof T, string>> => {
    if (!validate) return {};

    const validationErrors = validate(values);
    setErrors(validationErrors);

    const allTouched = Object.keys(values).reduce(
      (acc, key) => ({ ...acc, [key]: true }),
      {} as Partial<Record<keyof T, boolean>>
    );
    setTouched(allTouched);

    return validationErrors;
  }, [values, validate]);

  const validateFieldFn = useCallback(
    (name: keyof T): string | undefined => {
      if (!validate) return undefined;

      const validationErrors = validate(values);
      const fieldError = validationErrors[name];

      setErrors((prev) => ({
        ...prev,
        [name]: fieldError,
      }));

      return fieldError;
    },
    [values, validate]
  );

  const handleChange = useCallback(
    (name: keyof T, value: T[keyof T]) => {
      setValuesState((prev) => ({
        ...prev,
        [name]: value,
      }));

      if (errors[name]) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[name];
          return newErrors;
        });
      }
    },
    []
  );

  const handleBlur = useCallback(
    (name: keyof T) => {
      setTouched((prev) => ({
        ...prev,
        [name]: true,
      }));

      validateFieldFn(name);
    },
    [validateFieldFn]
  );

  const setFieldValue = useCallback((name: keyof T, value: T[keyof T]) => {
    setValuesState((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  const setValues = useCallback((newValues: Partial<T>) => {
    setValuesState((prev) => ({
      ...prev,
      ...newValues,
    }));
  }, []);

  const setFieldError = useCallback((name: keyof T, error: string | undefined) => {
    if (error) {
      setErrors((prev) => ({
        ...prev,
        [name]: error,
      }));
    } else {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  }, []);

  const reset = useCallback(() => {
    setValuesState(initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
  }, [initialValues]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      const validationErrors = validateForm();

      if (Object.keys(validationErrors).length > 0) {
        return;
      }

      if (!onSubmit) return;

      setIsSubmitting(true);

      try {
        await onSubmit(values);
      } finally {
        setIsSubmitting(false);
      }
    },
    [values, validateForm, onSubmit]
  );

  return {
    values,
    errors,
    touched,
    isValid,
    isDirty,
    isSubmitting,
    handleChange,
    handleBlur,
    setFieldValue,
    setValues,
    setFieldError,
    validateForm,
    validateField: validateFieldFn,
    reset,
    handleSubmit,
  };
}
