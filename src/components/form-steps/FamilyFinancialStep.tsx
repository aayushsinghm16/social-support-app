'use client';

import { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { UseFormRegister, FieldErrors, UseFormWatch, UseFormSetValue, UseFormGetValues } from 'react-hook-form';
import type { FamilyFinancialData } from '@/types/form';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

/** Format a number with commas: 12345 → "12,345" */
function formatWithCommas(value: string): string {
  const cleaned = value.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.length > 1 ? `${parts[0]}.${parts[1]}` : parts[0];
}

/** Strip commas and parse to number */
function parseFormattedNumber(value: string): number {
  const cleaned = value.replace(/,/g, '');
  return cleaned === '' ? NaN : Number(cleaned);
}

/** Map currency codes to their symbols */
const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '\u20AC',
  GBP: '\u00A3',
  SAR: '\uFDFC',
  AED: '\u062F.\u0625',
  EGP: 'E\u00A3',
  INR: '\u20B9',
};

interface FamilyFinancialStepProps {
  register: UseFormRegister<FamilyFinancialData>;
  errors: FieldErrors<FamilyFinancialData>;
  watch?: UseFormWatch<FamilyFinancialData>;
  setValue?: UseFormSetValue<FamilyFinancialData>;
  getValues?: UseFormGetValues<FamilyFinancialData>;
}

export function FamilyFinancialStep({ register, errors, watch, setValue, getValues }: FamilyFinancialStepProps) {
  const { t } = useTranslation('form');

  const maritalStatusOptions = [
    { value: 'single', label: t('familyFinancial.maritalStatusOptions.single') },
    { value: 'married', label: t('familyFinancial.maritalStatusOptions.married') },
    { value: 'divorced', label: t('familyFinancial.maritalStatusOptions.divorced') },
    { value: 'widowed', label: t('familyFinancial.maritalStatusOptions.widowed') },
  ];

  const employmentStatusOptions = [
    { value: 'employed', label: t('familyFinancial.employmentStatusOptions.employed') },
    { value: 'unemployed', label: t('familyFinancial.employmentStatusOptions.unemployed') },
    { value: 'self-employed', label: t('familyFinancial.employmentStatusOptions.self-employed') },
    { value: 'retired', label: t('familyFinancial.employmentStatusOptions.retired') },
    { value: 'student', label: t('familyFinancial.employmentStatusOptions.student') },
  ];

  const currencyOptions = [
    { value: 'USD', label: t('familyFinancial.currencyOptions.USD') },
    { value: 'EUR', label: t('familyFinancial.currencyOptions.EUR') },
    { value: 'GBP', label: t('familyFinancial.currencyOptions.GBP') },
    { value: 'SAR', label: t('familyFinancial.currencyOptions.SAR') },
    { value: 'AED', label: t('familyFinancial.currencyOptions.AED') },
    { value: 'EGP', label: t('familyFinancial.currencyOptions.EGP') },
    { value: 'INR', label: t('familyFinancial.currencyOptions.INR') },
  ];

  const selectedCurrency = watch ? watch('currency') : '';
  const currencySymbol = selectedCurrency ? CURRENCY_SYMBOLS[selectedCurrency] ?? '' : '';

  // Controlled income field: display formatted text, store raw number in RHF
  const [incomeDisplay, setIncomeDisplay] = useState(() => {
    const raw = getValues ? getValues('monthlyIncome') : '';
    return raw !== '' && !Number.isNaN(Number(raw)) ? formatWithCommas(String(raw)) : '';
  });

  // Sync display if form value changes externally (e.g. restore from localStorage)
  const rawIncome = watch ? watch('monthlyIncome') : '';
  useEffect(() => {
    const num = Number(rawIncome);
    if (rawIncome !== '' && !Number.isNaN(num)) {
      const formatted = formatWithCommas(String(num));
      setIncomeDisplay((prev) => {
        // Only update if the numeric value actually changed (avoid cursor jumping)
        const prevNum = parseFormattedNumber(prev);
        return prevNum !== num ? formatted : prev;
      });
    } else if (rawIncome === '' || (typeof rawIncome === 'number' && Number.isNaN(rawIncome))) {
      setIncomeDisplay('');
    }
  }, [rawIncome]);

  const handleIncomeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value.replace(/[^0-9.,]/g, '');
      const formatted = formatWithCommas(raw);
      setIncomeDisplay(formatted);

      const numericValue = parseFormattedNumber(raw);
      if (setValue) {
        setValue('monthlyIncome', Number.isNaN(numericValue) ? ('' as unknown as number) : numericValue, {
          shouldDirty: true,
          shouldValidate: false,
        });
      }
    },
    [setValue]
  );

  const housingStatusOptions = [
    { value: 'own', label: t('familyFinancial.housingStatusOptions.own') },
    { value: 'rent', label: t('familyFinancial.housingStatusOptions.rent') },
    { value: 'with-family', label: t('familyFinancial.housingStatusOptions.with-family') },
    { value: 'homeless', label: t('familyFinancial.housingStatusOptions.homeless') },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-card-foreground">
          {t('familyFinancial.title')}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          {t('familyFinancial.subtitle')}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Marital Status */}
        <FormField
          label={t('familyFinancial.maritalStatus')}
          htmlFor="maritalStatus"
          error={errors.maritalStatus?.message ? t(errors.maritalStatus.message) : undefined}
          required
        >
          <Select
            id="maritalStatus"
            placeholder={t('familyFinancial.maritalStatusPlaceholder')}
            options={maritalStatusOptions}
            hasError={!!errors.maritalStatus}
            aria-describedby={errors.maritalStatus ? 'maritalStatus-error' : undefined}
            {...register('maritalStatus')}
          />
        </FormField>

        {/* Number of Dependents */}
        <FormField
          label={t('familyFinancial.numberOfDependents')}
          htmlFor="numberOfDependents"
          error={
            errors.numberOfDependents?.message
              ? t(errors.numberOfDependents.message)
              : undefined
          }
          required
        >
          <Input
            id="numberOfDependents"
            type="number"
            min={0}
            placeholder={t('familyFinancial.numberOfDependentsPlaceholder')}
            hasError={!!errors.numberOfDependents}
            aria-describedby={
              errors.numberOfDependents ? 'numberOfDependents-error' : undefined
            }
            {...register('numberOfDependents', { valueAsNumber: true })}
          />
        </FormField>

        {/* Employment Status */}
        <FormField
          label={t('familyFinancial.employmentStatus')}
          htmlFor="employmentStatus"
          error={
            errors.employmentStatus?.message
              ? t(errors.employmentStatus.message)
              : undefined
          }
          required
        >
          <Select
            id="employmentStatus"
            placeholder={t('familyFinancial.employmentStatusPlaceholder')}
            options={employmentStatusOptions}
            hasError={!!errors.employmentStatus}
            aria-describedby={errors.employmentStatus ? 'employmentStatus-error' : undefined}
            {...register('employmentStatus')}
          />
        </FormField>

        {/* Housing Status */}
        <FormField
          label={t('familyFinancial.housingStatus')}
          htmlFor="housingStatus"
          error={
            errors.housingStatus?.message ? t(errors.housingStatus.message) : undefined
          }
          required
        >
          <Select
            id="housingStatus"
            placeholder={t('familyFinancial.housingStatusPlaceholder')}
            options={housingStatusOptions}
            hasError={!!errors.housingStatus}
            aria-describedby={errors.housingStatus ? 'housingStatus-error' : undefined}
            {...register('housingStatus')}
          />
        </FormField>

        {/* Currency + Monthly Income */}
        <div className="sm:col-span-2 grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <FormField
            label={t('familyFinancial.currency')}
            htmlFor="currency"
            error={errors.currency?.message ? t(errors.currency.message) : undefined}
            required
          >
            <Select
              id="currency"
              placeholder={t('familyFinancial.currencyPlaceholder')}
              options={currencyOptions}
              hasError={!!errors.currency}
              aria-describedby={errors.currency ? 'currency-error' : undefined}
              {...register('currency')}
            />
          </FormField>

          <FormField
            label={t('familyFinancial.monthlyIncome')}
            htmlFor="monthlyIncome"
            error={
              errors.monthlyIncome?.message ? t(errors.monthlyIncome.message) : undefined
            }
            required
          >
            <div className="relative">
              {currencySymbol && (
                <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-muted-foreground text-sm">
                  {currencySymbol}
                </span>
              )}
              <Input
                id="monthlyIncome"
                type="text"
                inputMode="decimal"
                placeholder={t('familyFinancial.monthlyIncomePlaceholder')}
                hasError={!!errors.monthlyIncome}
                aria-describedby={errors.monthlyIncome ? 'monthlyIncome-error' : undefined}
                className={currencySymbol ? 'ps-8' : ''}
                value={incomeDisplay}
                onChange={handleIncomeChange}
              />
              {/* Hidden registered field to keep RHF in sync for validation */}
              <input type="hidden" {...register('monthlyIncome', { valueAsNumber: true })} />
            </div>
          </FormField>
        </div>
      </div>
    </div>
  );
}
