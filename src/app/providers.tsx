'use client';

import { type ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n/config';
import { ThemeProvider } from '@/context/ThemeContext';
import { ErrorBoundary } from '@/components/errors/ErrorBoundary';
import { GlobalErrorFallback } from '@/components/errors/GlobalErrorFallback';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nextProvider i18n={i18n}>
      <ThemeProvider>
        <ErrorBoundary
          fallback={(error, reset) => (
            <GlobalErrorFallback error={error} reset={reset} />
          )}
        >
          {children}
        </ErrorBoundary>
      </ThemeProvider>
    </I18nextProvider>
  );
}
