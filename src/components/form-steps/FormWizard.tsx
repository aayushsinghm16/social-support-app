'use client';

import { useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import type { ApplicationFormData } from '@/types/form';
import { useFormWizard } from '@/context/FormWizardContext';
import { useFormPersistence } from '@/hooks/useFormPersistence';
import { personalInfoSchema } from '@/validations/personalInfo.schema';
import { familyFinancialSchema } from '@/validations/familyFinancial.schema';
import { situationDescriptionSchema } from '@/validations/situationDescription.schema';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { PersonalInfoStep } from './PersonalInfoStep';
import { FamilyFinancialStep } from './FamilyFinancialStep';
import { SituationDescriptionStep } from './SituationDescriptionStep';
import { StepNavigation } from './StepNavigation';
import { RestorePrompt } from './RestorePrompt';
import { ErrorBoundary } from '@/components/errors/ErrorBoundary';
import { FormErrorFallback } from '@/components/errors/FormErrorFallback';
import { saveApplication } from '@/services/db';

/** Per-step validation schemas */
const stepSchemas = [
  personalInfoSchema,
  familyFinancialSchema,
  situationDescriptionSchema,
] as const;

export function FormWizard() {
  const router = useRouter();
  const {
    currentStep,
    completedSteps,
    isSubmitting,
    nextStep,
    prevStep,
    completeStep,
    setSubmitting,
    setSubmitted,
  } = useFormWizard();

  const form = useForm<ApplicationFormData>({
    mode: 'onTouched',
    defaultValues: {
      fullName: '',
      nationalId: '',
      dateOfBirth: '',
      gender: '',
      address: '',
      city: '',
      state: '',
      country: '',
      phone: '',
      email: '',
      maritalStatus: '',
      numberOfDependents: '' as unknown as number,
      employmentStatus: '',
      currency: '',
      monthlyIncome: '' as unknown as number,
      housingStatus: '',
      currentFinancialSituation: '',
      employmentCircumstances: '',
      reasonForApplying: '',
    },
  });

  // Persistence: auto-save + restore/discard/clear helpers
  const { hasSavedData, restoreData, discardData, clearSavedData } =
    useFormPersistence(form);

  const {
    register,
    watch,
    getValues,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = form;

  /** Get the field names for a given step index */
  const getStepFields = useCallback(
    (step: number): (keyof ApplicationFormData)[] => {
      switch (step) {
        case 0:
          return [
            'fullName',
            'nationalId',
            'dateOfBirth',
            'gender',
            'address',
            'city',
            'state',
            'country',
            'phone',
            'email',
          ];
        case 1:
          return [
            'maritalStatus',
            'numberOfDependents',
            'employmentStatus',
            'currency',
            'monthlyIncome',
            'housingStatus',
          ];
        case 2:
          return [
            'currentFinancialSituation',
            'employmentCircumstances',
            'reasonForApplying',
          ];
        default:
          return [];
      }
    },
    []
  );

  /** Validate current step and proceed to next */
  const handleNext = useCallback(async () => {
    const fields = getStepFields(currentStep);
    const schema = stepSchemas[currentStep];

    // Get values for current step fields
    const values = getValues();
    const stepValues: Record<string, unknown> = {};
    fields.forEach((f) => {
      stepValues[f] = values[f];
    });

    // Clear previous errors for these fields
    fields.forEach((f) => clearErrors(f));

    // Validate against Zod schema
    const result = schema.safeParse(stepValues);

    if (!result.success) {
      // Manually set RHF errors from Zod issues
      result.error.issues.forEach((issue) => {
        const fieldName = issue.path[0] as keyof ApplicationFormData;
        if (fields.includes(fieldName)) {
          setError(fieldName, { type: 'manual', message: issue.message });
        }
      });
      return;
    }

    completeStep(currentStep);
    nextStep();
  }, [currentStep, getStepFields, getValues, clearErrors, setError, completeStep, nextStep]);

  /** Handle form submission on the last step */
  const handleSubmit = useCallback(async () => {
    const fields = getStepFields(currentStep);
    const values = getValues();
    const stepValues: Record<string, unknown> = {};
    fields.forEach((f) => {
      stepValues[f] = values[f];
    });

    // Clear previous errors for these fields
    fields.forEach((f) => clearErrors(f));

    const schema = stepSchemas[currentStep];
    const result = schema.safeParse(stepValues);

    if (!result.success) {
      // Manually set RHF errors from Zod issues
      result.error.issues.forEach((issue) => {
        const fieldName = issue.path[0] as keyof ApplicationFormData;
        if (fields.includes(fieldName)) {
          setError(fieldName, { type: 'manual', message: issue.message });
        }
      });
      return;
    }

    completeStep(currentStep);
    setSubmitting(true);

    try {
      const allData = getValues();

      // Save to IndexedDB
      await saveApplication(allData);

      // Clear saved form data on successful submission
      clearSavedData();

      setSubmitted();
      router.push('/success');
    } catch {
      setSubmitting(false);
    }
  }, [
    currentStep,
    getStepFields,
    getValues,
    clearErrors,
    setError,
    completeStep,
    setSubmitting,
    setSubmitted,
    clearSavedData,
    router,
  ]);

  /** Render the current step component */
  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <PersonalInfoStep
            register={register as unknown as Parameters<typeof PersonalInfoStep>[0]['register']}
            errors={errors}
          />
        );
      case 1:
        return (
          <FamilyFinancialStep
            register={register as unknown as Parameters<typeof FamilyFinancialStep>[0]['register']}
            errors={errors}
            watch={watch as unknown as Parameters<typeof FamilyFinancialStep>[0]['watch']}
            setValue={setValue as unknown as Parameters<typeof FamilyFinancialStep>[0]['setValue']}
            getValues={getValues as unknown as Parameters<typeof FamilyFinancialStep>[0]['getValues']}
          />
        );
      case 2:
        return (
          <SituationDescriptionStep
            register={register as unknown as Parameters<typeof SituationDescriptionStep>[0]['register']}
            errors={errors}
            setValue={setValue as unknown as Parameters<typeof SituationDescriptionStep>[0]['setValue']}
            getValues={getValues as unknown as Parameters<typeof SituationDescriptionStep>[0]['getValues']}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Restore Prompt — shown when saved data is detected */}
      {hasSavedData && (
        <RestorePrompt onRestore={restoreData} onDiscard={discardData} />
      )}

      {/* Progress Bar */}
      <ProgressBar currentStep={currentStep} completedSteps={completedSteps} />

      {/* Step Content */}
      <div className="rounded-xl border bg-card p-6 sm:p-8 shadow-sm">
        <ErrorBoundary
          fallback={(error, reset) => (
            <FormErrorFallback error={error} reset={reset} />
          )}
        >
          {renderStep()}
        </ErrorBoundary>

        {/* Navigation */}
        <StepNavigation
          currentStep={currentStep}
          isSubmitting={isSubmitting}
          onPrev={prevStep}
          onNext={handleNext}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
