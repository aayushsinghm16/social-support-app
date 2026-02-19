'use client';

import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { TOTAL_STEPS } from '@/utils/constants';

interface StepNavigationProps {
  currentStep: number;
  isSubmitting: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSubmit: () => void;
}

export function StepNavigation({
  currentStep,
  isSubmitting,
  onPrev,
  onNext,
  onSubmit,
}: StepNavigationProps) {
  const { t } = useTranslation('common');
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === TOTAL_STEPS - 1;

  return (
    <div className="flex items-center justify-between pt-6 border-t border-border mt-6">
      {/* Previous button */}
      <Button
        type="button"
        variant="outline"
        onClick={onPrev}
        disabled={isFirstStep || isSubmitting}
        className={isFirstStep ? 'invisible' : ''}
      >
        {t('actions.previous')}
      </Button>

      {/* Next / Submit button */}
      {isLastStep ? (
        <Button
          type="button"
          variant="primary"
          onClick={onSubmit}
          isLoading={isSubmitting}
          disabled={isSubmitting}
        >
          {isSubmitting ? t('status.submitting') : t('actions.submit')}
        </Button>
      ) : (
        <Button type="button" variant="primary" onClick={onNext}>
          {t('actions.next')}
        </Button>
      )}
    </div>
  );
}
