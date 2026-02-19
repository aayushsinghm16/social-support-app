'use client';

import { useTranslation } from 'react-i18next';
import type { UseFormRegister, FieldErrors } from 'react-hook-form';
import type { PersonalInfoData } from '@/types/form';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

interface PersonalInfoStepProps {
  register: UseFormRegister<PersonalInfoData>;
  errors: FieldErrors<PersonalInfoData>;
}

export function PersonalInfoStep({ register, errors }: PersonalInfoStepProps) {
  const { t } = useTranslation('form');

  const genderOptions = [
    { value: 'male', label: t('personalInfo.genderOptions.male') },
    { value: 'female', label: t('personalInfo.genderOptions.female') },
    { value: 'other', label: t('personalInfo.genderOptions.other') },
  ];

  const countryOptions = [
    { value: 'SA', label: 'Saudi Arabia' },
    { value: 'AE', label: 'United Arab Emirates' },
    { value: 'KW', label: 'Kuwait' },
    { value: 'QA', label: 'Qatar' },
    { value: 'BH', label: 'Bahrain' },
    { value: 'OM', label: 'Oman' },
    { value: 'EG', label: 'Egypt' },
    { value: 'JO', label: 'Jordan' },
    { value: 'LB', label: 'Lebanon' },
    { value: 'IQ', label: 'Iraq' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-card-foreground">
          {t('personalInfo.title')}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          {t('personalInfo.subtitle')}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Full Name */}
        <FormField
          label={t('personalInfo.fullName')}
          htmlFor="fullName"
          error={errors.fullName?.message ? t(errors.fullName.message) : undefined}
          required
        >
          <Input
            id="fullName"
            placeholder={t('personalInfo.fullNamePlaceholder')}
            hasError={!!errors.fullName}
            aria-describedby={errors.fullName ? 'fullName-error' : undefined}
            {...register('fullName')}
          />
        </FormField>

        {/* National ID */}
        <FormField
          label={t('personalInfo.nationalId')}
          htmlFor="nationalId"
          error={errors.nationalId?.message ? t(errors.nationalId.message) : undefined}
          required
        >
          <Input
            id="nationalId"
            placeholder={t('personalInfo.nationalIdPlaceholder')}
            hasError={!!errors.nationalId}
            aria-describedby={errors.nationalId ? 'nationalId-error' : undefined}
            {...register('nationalId')}
          />
        </FormField>

        {/* Date of Birth */}
        <FormField
          label={t('personalInfo.dateOfBirth')}
          htmlFor="dateOfBirth"
          error={errors.dateOfBirth?.message ? t(errors.dateOfBirth.message) : undefined}
          required
        >
          <Input
            id="dateOfBirth"
            type="date"
            hasError={!!errors.dateOfBirth}
            aria-describedby={errors.dateOfBirth ? 'dateOfBirth-error' : undefined}
            {...register('dateOfBirth')}
          />
        </FormField>

        {/* Gender */}
        <FormField
          label={t('personalInfo.gender')}
          htmlFor="gender"
          error={errors.gender?.message ? t(errors.gender.message) : undefined}
          required
        >
          <Select
            id="gender"
            placeholder={t('personalInfo.genderPlaceholder')}
            options={genderOptions}
            hasError={!!errors.gender}
            aria-describedby={errors.gender ? 'gender-error' : undefined}
            {...register('gender')}
          />
        </FormField>

        {/* Address - full width */}
        <FormField
          label={t('personalInfo.address')}
          htmlFor="address"
          error={errors.address?.message ? t(errors.address.message) : undefined}
          required
          className="sm:col-span-2"
        >
          <Input
            id="address"
            placeholder={t('personalInfo.addressPlaceholder')}
            hasError={!!errors.address}
            aria-describedby={errors.address ? 'address-error' : undefined}
            {...register('address')}
          />
        </FormField>

        {/* City */}
        <FormField
          label={t('personalInfo.city')}
          htmlFor="city"
          error={errors.city?.message ? t(errors.city.message) : undefined}
          required
        >
          <Input
            id="city"
            placeholder={t('personalInfo.cityPlaceholder')}
            hasError={!!errors.city}
            aria-describedby={errors.city ? 'city-error' : undefined}
            {...register('city')}
          />
        </FormField>

        {/* State */}
        <FormField
          label={t('personalInfo.state')}
          htmlFor="state"
          error={errors.state?.message ? t(errors.state.message) : undefined}
          required
        >
          <Input
            id="state"
            placeholder={t('personalInfo.statePlaceholder')}
            hasError={!!errors.state}
            aria-describedby={errors.state ? 'state-error' : undefined}
            {...register('state')}
          />
        </FormField>

        {/* Country */}
        <FormField
          label={t('personalInfo.country')}
          htmlFor="country"
          error={errors.country?.message ? t(errors.country.message) : undefined}
          required
        >
          <Select
            id="country"
            placeholder={t('personalInfo.countryPlaceholder')}
            options={countryOptions}
            hasError={!!errors.country}
            aria-describedby={errors.country ? 'country-error' : undefined}
            {...register('country')}
          />
        </FormField>

        {/* Phone */}
        <FormField
          label={t('personalInfo.phone')}
          htmlFor="phone"
          error={errors.phone?.message ? t(errors.phone.message) : undefined}
          required
        >
          <Input
            id="phone"
            type="tel"
            placeholder={t('personalInfo.phonePlaceholder')}
            hasError={!!errors.phone}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
            {...register('phone')}
          />
        </FormField>

        {/* Email */}
        <FormField
          label={t('personalInfo.email')}
          htmlFor="email"
          error={errors.email?.message ? t(errors.email.message) : undefined}
          required
        >
          <Input
            id="email"
            type="email"
            placeholder={t('personalInfo.emailPlaceholder')}
            hasError={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')}
          />
        </FormField>
      </div>
    </div>
  );
}
