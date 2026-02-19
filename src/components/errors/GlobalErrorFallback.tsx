'use client';

import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';

export interface GlobalErrorFallbackProps {
  error: Error;
  reset: () => void;
}

export function GlobalErrorFallback({ error, reset }: GlobalErrorFallbackProps) {
  const { t } = useTranslation('common');

  return (
    <div className="flex min-h-screen items-center justify-center px-4" role="alert">
      <div className="text-center space-y-4 max-w-md">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
          <svg className="h-8 w-8 text-destructive" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-foreground">{t('status.error')}</h2>
        <p className="text-muted-foreground">{t('errors.generic')}</p>
        {process.env.NODE_ENV === 'development' && (
          <pre className="mt-2 max-h-32 overflow-auto rounded-md bg-muted p-3 text-start text-xs text-muted-foreground">
            {error.message}
          </pre>
        )}
        <Button onClick={reset} variant="primary">
          {t('actions.retry')}
        </Button>
      </div>
    </div>
  );
}
