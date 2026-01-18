export interface FormValues extends Record<string, unknown> {
  fullname: string;
  countryId: string;
  address: string;
  captchaToken: string;
}

export interface FormErrors {
  fullname?: string;
  countryId?: string;
  address?: string;
  captchaToken?: string;
  general?: string;
}

export interface FormTouched {
  fullname: boolean;
  countryId: boolean;
  address: boolean;
  captchaToken: boolean;
}

export interface SubmitPayload {
  fullname: string;
  countryId: string;
  address: string;
  captchaToken: string;
  referrer: string;
  token: string;
}

export interface SubmitResult {
  success: boolean;
  redirectUrl?: string;
  errors?: FormErrors;
}

export interface FormState {
  values: FormValues;
  errors: FormErrors;
  touched: FormTouched;
  isSubmitting: boolean;
  isValid: boolean;
}

export const INITIAL_FORM_VALUES: FormValues = {
  fullname: '',
  countryId: '',
  address: '',
  captchaToken: '',
};

export const INITIAL_TOUCHED: FormTouched = {
  fullname: false,
  countryId: false,
  address: false,
  captchaToken: false,
};