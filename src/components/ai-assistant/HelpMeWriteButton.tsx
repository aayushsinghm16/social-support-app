'use client';

import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

interface HelpMeWriteButtonProps {
  /** Whether the AI request is in progress */
  isLoading: boolean;
  /** Click handler to trigger AI generation */
  onClick: () => void;
  /** Whether the button is disabled (e.g. other request in flight) */
  disabled?: boolean;
}

/**
 * "Help Me Write" button shown next to AI-assisted textarea fields.
 * Displays a sparkle icon and loading state.
 */
export function HelpMeWriteButton({
  isLoading,
  onClick,
  disabled,
}: HelpMeWriteButtonProps) {
  const { t } = useTranslation('ai');

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={onClick}
      disabled={isLoading || disabled}
      className="gap-1.5"
    >
      {isLoading ? (
        <>
          <LoadingSpinner size="sm" />
          <span>{t('generating')}</span>
        </>
      ) : (
        <>
          {/* Sparkle icon */}
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z"
            />
          </svg>
          <span>{t('helpMeWrite')}</span>
        </>
      )}
    </Button>
  );
}
