'use client';

import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';

interface RestorePromptProps {
  onRestore: () => void;
  onDiscard: () => void;
}

/**
 * Banner that appears when saved form data is detected in localStorage.
 * Lets the user choose to continue or start fresh.
 */
export function RestorePrompt({ onRestore, onDiscard }: RestorePromptProps) {
  const { t } = useTranslation('common');

  return (
    <div
      role="alert"
      className="rounded-xl border border-primary/30 bg-primary/5 p-6 shadow-sm"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Text content */}
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-foreground">
            {t('persistence.restoreTitle')}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t('persistence.restoreMessage')}
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 shrink-0">
          <Button variant="outline" size="sm" onClick={onDiscard}>
            {t('persistence.restoreNo')}
          </Button>
          <Button variant="primary" size="sm" onClick={onRestore}>
            {t('persistence.restoreYes')}
          </Button>
        </div>
      </div>
    </div>
  );
}
