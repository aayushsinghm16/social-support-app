'use client';

import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';
import { FORM_STEPS, TOTAL_STEPS } from '@/utils/constants';

export interface ProgressBarProps {
  /** Current step index (0-based) */
  currentStep: number;
  /** Steps that have been completed (indices) */
  completedSteps: number[];
  /** Additional className */
  className?: string;
}

export function ProgressBar({
  currentStep,
  completedSteps,
  className,
}: ProgressBarProps) {
  const { t } = useTranslation(['form']);
  const progressPercent = ((currentStep + 1) / TOTAL_STEPS) * 100;

  return (
    <div className={cn('w-full', className)} role="navigation" aria-label={t('form:wizard.progress')}>
      {/* Step counter text */}
      <p className="text-sm text-muted-foreground mb-3">
        {t('form:wizard.step', { current: currentStep + 1, total: TOTAL_STEPS })}
      </p>

      {/* Step indicators */}
      <div className="flex items-center gap-2 mb-2">
        {FORM_STEPS.map((step, index) => {
          const isCompleted = completedSteps.includes(index);
          const isCurrent = index === currentStep;

          return (
            <div key={step.id} className="flex flex-1 flex-col items-center gap-1.5">
              {/* Step dot */}
              <div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-colors',
                  isCompleted && 'bg-success text-success-foreground',
                  isCurrent && !isCompleted && 'bg-primary text-primary-foreground',
                  !isCurrent && !isCompleted && 'bg-muted text-muted-foreground'
                )}
                aria-current={isCurrent ? 'step' : undefined}
              >
                {isCompleted ? (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="3" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  index + 1
                )}
              </div>

              {/* Step label */}
              <span
                className={cn(
                  'text-xs text-center leading-tight hidden sm:block',
                  isCurrent ? 'text-foreground font-medium' : 'text-muted-foreground'
                )}
              >
                {t(step.labelKey)}
              </span>
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}>
        <div
          className="h-full rounded-full bg-primary transition-all duration-300 ease-in-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}
