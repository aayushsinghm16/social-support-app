'use client';

import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';

export interface FormErrorFallbackProps {
  error: Error;
  reset: () => void;
}

export function FormErrorFallback({ error, reset }: FormErrorFallbackProps) {
  const { t } = useTranslation('common');

  return (
    <div
      className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-center space-y-3"
      role="alert"
    >
      <p className="font-medium text-destructive">{t('errors.formError')}</p>
      {process.env.NODE_ENV === 'development' && (
        <pre className="text-xs text-muted-foreground overflow-auto">{error.message}</pre>
      )}
      <Button onClick={reset} variant="outline" size="sm">
        {t('actions.retry')}
      </Button>
    </div>
  );
}
