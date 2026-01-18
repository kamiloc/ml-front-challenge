import { z } from 'zod';

export const fullnameSchema = z
  .string()
  .min(1, 'validation.fullname.required')
  .min(2, 'validation.fullname.minLength')
  .max(100, 'validation.fullname.maxLength')
  .regex(/^[a-zA-ZÀ-ÿ\s'-]+$/, 'validation.fullname.invalidCharacters');

export const countryIdSchema = z
  .string()
  .min(1, 'validation.country.required');

export const addressSchema = z
  .string()
  .min(1, 'validation.address.required')
  .min(5, 'validation.address.minLength')
  .max(200, 'validation.address.maxLength');

export const captchaTokenSchema = z
  .string()
  .min(1, 'validation.captcha.required');

export const formSchema = z.object({
  fullname: fullnameSchema,
  countryId: countryIdSchema,
  address: addressSchema,
  captchaToken: captchaTokenSchema,
});

export const submitPayloadSchema = z.object({
  fullname: fullnameSchema,
  countryId: countryIdSchema,
  address: addressSchema,
  captchaToken: captchaTokenSchema,
  referrer: z.string(),
  token: z.string(),
});

export type FormSchemaType = z.infer<typeof formSchema>;
export type SubmitPayloadSchemaType = z.infer<typeof submitPayloadSchema>;

export function validateForm(values: unknown): {
  success: boolean;
  data?: FormSchemaType;
  errors?: Record<string, string>;
} {
  const result = formSchema.safeParse(values);

  if (result.success) {
    return { success: true, data: result.data };
  }

  const errors: Record<string, string> = {};
  result.error.errors.forEach((err) => {
    const path = err.path.join('.');
    if (path && !errors[path]) {
      errors[path] = err.message;
    }
  });

  return { success: false, errors };
}

export function validateField(
  field: keyof FormSchemaType,
  value: string
): string | undefined {
  const schemas = {
    fullname: fullnameSchema,
    countryId: countryIdSchema,
    address: addressSchema,
    captchaToken: captchaTokenSchema,
  };

  const result = schemas[field].safeParse(value);
  return result.success ? undefined : result.error.errors[0]?.message;
}
