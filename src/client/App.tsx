import { useEffect, useState } from 'react';
import { VerificationForm } from './components/VerificationForm';
import { useI18n } from './context/I18nContext';
import { parseQueryParams } from '@shared/validations/queryParams.schema';
import type { QueryParamsType } from '@shared/validations/queryParams.schema';

interface AppState {
  isLoading: boolean;
  error: string | null;
  queryParams: QueryParamsType | null;
}

export function App(): JSX.Element {
  const { t, locale } = useI18n();
  const [state, setState] = useState<AppState>({
    isLoading: true,
    error: null,
    queryParams: null,
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const params: Record<string, string> = {};

    urlParams.forEach((value, key) => {
      params[key] = value;
    });

    const result = parseQueryParams(params);

    if (!result.success && result.errors?.token) {
      setState({
        isLoading: false,
        error: t('errors.invalidToken'),
        queryParams: null,
      });
      return;
    }

    if (!result.data.token) {
      setState({
        isLoading: false,
        error: t('errors.missingToken'),
        queryParams: null,
      });
      return;
    }

    setState({
      isLoading: false,
      error: null,
      queryParams: result.data,
    });
  }, [t]);

  if (state.isLoading) {
    return (
      <div className="app app--loading">
        <div className="loading-spinner" aria-label={t('common.loading')}>
          {t('common.loading')}
        </div>
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="app app--error">
        <div className="error-container" role="alert">
          <h1>{t('errors.title')}</h1>
          <p>{state.error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app" data-locale={locale}>
      <header className="app-header">
        <a className="nav-logo" href="/">{t('common.logo')}</a>
      </header>

      <main className="app-main">
        {state.queryParams && (
          <VerificationForm
            token={state.queryParams.token}
            referrer={state.queryParams.referrer}
          />
        )}
      </main>
    </div>
  );
}
