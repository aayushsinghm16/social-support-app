'use client';

import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';

export interface AIErrorFallbackProps {
  error: Error;
  reset: () => void;
}

export function AIErrorFallback({ error, reset }: AIErrorFallbackProps) {
  const { t } = useTranslation('ai');

  return (
    <div
      className="rounded-lg border border-warning/30 bg-warning/5 p-4 space-y-2"
      role="alert"
    >
      <p className="text-sm text-warning-foreground">{t('errors.unavailable')}</p>
      {process.env.NODE_ENV === 'development' && (
        <pre className="text-xs text-muted-foreground overflow-auto">{error.message}</pre>
      )}
      <Button onClick={reset} variant="ghost" size="sm">
        {t('errors.apiError')}
      </Button>
    </div>
  );
}
