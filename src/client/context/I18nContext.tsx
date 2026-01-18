import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import type { SupportedLocale } from '@shared/types/country.types';
import { DOMAIN_LOCALE_MAP, DEFAULT_LOCALE } from '@shared/types/country.types';

// TODO: Load translations dynamically in production
import esAR from '../i18n/es-AR.json';
import ptBR from '../i18n/pt-BR.json';

type TranslationDict = Record<string, string | Record<string, unknown>>;

const translations: Record<SupportedLocale, TranslationDict> = {
  'es-AR': esAR as TranslationDict,
  'pt-BR': ptBR as TranslationDict,
};

interface I18nContextValue {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  availableLocales: SupportedLocale[];
}

const I18nContext = createContext<I18nContextValue | null>(null);

function getLocaleFromDomain(): SupportedLocale {
  const hostname = window.location.hostname;

  for (const [domain, locale] of Object.entries(DOMAIN_LOCALE_MAP)) {
    if (hostname.includes(domain)) {
      return locale;
    }
  }

  if (hostname.endsWith('.br') || hostname.includes('.com.br')) {
    return 'pt-BR';
  }

  if (hostname.endsWith('.ar') || hostname.includes('.com.ar')) {
    return 'es-AR';
  }

  return DEFAULT_LOCALE;
}

function getNestedValue(obj: TranslationDict, path: string): string | undefined {
  const keys = path.split('.');
  let current: unknown = obj;

  for (const key of keys) {
    if (current === null || current === undefined) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[key];
  }

  return typeof current === 'string' ? current : undefined;
}

function interpolate(
  template: string,
  params: Record<string, string | number>
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    return String(params[key] ?? `{{${key}}}`);
  });
}

interface I18nProviderProps {
  children: ReactNode;
  initialLocale?: SupportedLocale;
}

export function I18nProvider({
  children,
  initialLocale,
}: I18nProviderProps): JSX.Element {
  const [locale, setLocaleState] = useState<SupportedLocale>(
    initialLocale || getLocaleFromDomain()
  );

  const setLocale = useCallback((newLocale: SupportedLocale) => {
    setLocaleState(newLocale);
    document.documentElement.lang = newLocale;
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const translation = getNestedValue(translations[locale], key);

      if (!translation) {
        console.warn(`[I18n] Missing translation for key: ${key} in locale: ${locale}`);
        return key;
      }

      if (params) {
        return interpolate(translation, params);
      }

      return translation;
    },
    [locale]
  );

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value: I18nContextValue = {
    locale,
    setLocale,
    t,
    availableLocales: ['es-AR', 'pt-BR'],
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }

  return context;
}
