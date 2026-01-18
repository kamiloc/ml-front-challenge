export interface Country {
  id: string;
  name: string;
  code: string;
  locale: string;
  currency: string;
  domain: string;
}

export interface CountryResponse {
  success: boolean;
  data: Country[];
  total: number;
}

export type SupportedLocale = 'es-AR' | 'pt-BR';

export const DOMAIN_LOCALE_MAP: Record<string, SupportedLocale> = {
  'mercadolibre.com.ar': 'es-AR',
  'mercadolivre.com.br': 'pt-BR',
} as const;

export const DEFAULT_LOCALE: SupportedLocale = 'es-AR';