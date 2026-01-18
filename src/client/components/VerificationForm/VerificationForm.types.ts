import type { FormValues } from '@shared/types/form.types';
import type { Country } from '@shared/types/country.types';

export interface VerificationFormProps {
  token: string;
  referrer: string;
}

export interface InitialFormData {
  countries: Country[];
  captchaSiteKey: string;
}

export interface VerificationFormState {
  isLoading: boolean;
  isSubmitting: boolean;
  isSuccess: boolean;
  initialData: InitialFormData | null;
  loadError: string | null;
}

export interface FormFieldProps {
  id: string;
  name: keyof FormValues;
  label: string;
  value: string;
  error?: string;
  touched: boolean;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  onChange: (name: keyof FormValues, value: string) => void;
  onBlur: (name: keyof FormValues) => void;
}

export interface SelectFieldProps extends Omit<FormFieldProps, 'placeholder'> {
  options: Array<{ id: string; name: string }>;
  placeholder?: string;
}

export type SubmitHandler = (values: FormValues) => Promise<void>;
export type FieldChangeHandler = (name: keyof FormValues, value: string) => void;
export type FieldBlurHandler = (name: keyof FormValues) => void;
export type CaptchaCallback = (token: string | null) => void;
