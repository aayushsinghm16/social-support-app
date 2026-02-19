'use client';

import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { UseFormRegister, FieldErrors, UseFormSetValue, UseFormGetValues } from 'react-hook-form';
import type { SituationDescriptionData } from '@/types/form';
import type { AIAssistField, AIFieldContext } from '@/types/ai';
import { FormField } from '@/components/ui/FormField';
import { Textarea } from '@/components/ui/Textarea';
import { HelpMeWriteButton } from '@/components/ai-assistant/HelpMeWriteButton';
import { SuggestionModal } from '@/components/ai-assistant/SuggestionModal';
import { useAIAssistant } from '@/hooks/useAIAssistant';
import { ErrorBoundary } from '@/components/errors/ErrorBoundary';
import { AIErrorFallback } from '@/components/errors/AIErrorFallback';
import { MIN_DESCRIPTION_LENGTH } from '@/utils/constants';

interface SituationDescriptionStepProps {
  register: UseFormRegister<SituationDescriptionData>;
  errors: FieldErrors<SituationDescriptionData>;
  /** Set a field value programmatically (for AI accept) */
  setValue?: UseFormSetValue<SituationDescriptionData>;
  /** Get current form values (for AI context) */
  getValues?: UseFormGetValues<Record<string, unknown>>;
}

export function SituationDescriptionStep({
  register,
  errors,
  setValue,
  getValues,
}: SituationDescriptionStepProps) {
  const { t, i18n } = useTranslation(['form', 'ai']);
  const ai = useAIAssistant();
  const [activeField, setActiveField] = useState<AIAssistField | null>(null);

  const fields: {
    name: keyof SituationDescriptionData & AIAssistField;
    label: string;
    placeholder: string;
  }[] = [
    {
      name: 'currentFinancialSituation',
      label: t('form:situationDescription.currentFinancialSituation'),
      placeholder: t('form:situationDescription.currentFinancialSituationPlaceholder'),
    },
    {
      name: 'employmentCircumstances',
      label: t('form:situationDescription.employmentCircumstances'),
      placeholder: t('form:situationDescription.employmentCircumstancesPlaceholder'),
    },
    {
      name: 'reasonForApplying',
      label: t('form:situationDescription.reasonForApplying'),
      placeholder: t('form:situationDescription.reasonForApplyingPlaceholder'),
    },
  ];

  /** Build AI context from Step 2 form values */
  const getAIContext = useCallback((): AIFieldContext => {
    if (!getValues) {
      return {
        employmentStatus: '',
        numberOfDependents: '',
        currency: '',
        monthlyIncome: '',
        housingStatus: '',
      };
    }
    const values = getValues();
    return {
      employmentStatus: (values.employmentStatus as string) || '',
      numberOfDependents: (values.numberOfDependents as number) ?? '',
      currency: (values.currency as string) || '',
      monthlyIncome: (values.monthlyIncome as number) ?? '',
      housingStatus: (values.housingStatus as string) || '',
    };
  }, [getValues]);

  /** Handle "Help Me Write" click for a specific field */
  const handleHelpMeWrite = useCallback(
    (field: AIAssistField) => {
      setActiveField(field);
      const context = getAIContext();
      const language = i18n.language === 'ar' ? 'ar' : 'en';
      ai.generateSuggestion(field, context, language);
    },
    [ai, getAIContext, i18n.language]
  );

  /** Handle accepting a suggestion (original or edited) */
  const handleAccept = useCallback(
    (text: string) => {
      if (activeField && setValue) {
        setValue(activeField, text, { shouldDirty: true, shouldValidate: true });
      }
      ai.closeModal();
      setActiveField(null);
    },
    [activeField, setValue, ai]
  );

  /** Handle discarding a suggestion */
  const handleDiscard = useCallback(() => {
    ai.closeModal();
    setActiveField(null);
  }, [ai]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-card-foreground">
          {t('form:situationDescription.title')}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          {t('form:situationDescription.subtitle')}
        </p>
      </div>

      <div className="space-y-5">
        {fields.map((field) => (
          <FormField
            key={field.name}
            label={field.label}
            htmlFor={field.name}
            error={
              errors[field.name]?.message
                ? t(errors[field.name]?.message as string)
                : undefined
            }
            required
            hint={t('form:validation.descriptionMin', {
              defaultValue: `Minimum ${MIN_DESCRIPTION_LENGTH} characters`,
            })}
          >
            <Textarea
              id={field.name}
              placeholder={field.placeholder}
              hasError={!!errors[field.name]}
              aria-describedby={errors[field.name] ? `${field.name}-error` : `${field.name}-hint`}
              {...register(field.name)}
            />
            {/* AI "Help Me Write" button */}
            <ErrorBoundary
              fallback={(error, reset) => (
                <AIErrorFallback error={error} reset={reset} />
              )}
            >
              <div className="mt-2 flex items-center gap-2">
                <HelpMeWriteButton
                  isLoading={ai.isLoading && activeField === field.name}
                  onClick={() => handleHelpMeWrite(field.name)}
                  disabled={ai.isLoading && activeField !== field.name}
                />
                {/* Inline error message for this field's AI request */}
                {ai.error && activeField === field.name && (
                  <p className="text-xs text-destructive" role="alert">
                    {t(`ai:errors.${ai.error}`, { defaultValue: t('ai:errors.apiError') })}
                  </p>
                )}
              </div>
            </ErrorBoundary>
          </FormField>
        ))}
      </div>

      {/* Suggestion Modal — shared across all fields */}
      {ai.suggestion && (
        <SuggestionModal
          isOpen={ai.isModalOpen}
          suggestion={ai.suggestion}
          suggestions={ai.suggestions}
          onAccept={handleAccept}
          onDiscard={handleDiscard}
        />
      )}
    </div>
  );
}
