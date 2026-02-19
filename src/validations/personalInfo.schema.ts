import { z } from 'zod';

/**
 * Zod validation schema for Step 1: Personal Information.
 * Message keys map to i18n form:validation.* translations.
 */
export const personalInfoSchema = z.object({
  fullName: z
    .string()
    .min(1, 'form:validation.fullNameRequired')
    .min(2, 'form:validation.fullNameMin'),
  nationalId: z
    .string()
    .min(1, 'form:validation.nationalIdRequired')
    .regex(/^[A-Za-z0-9-]{4,20}$/, 'form:validation.nationalIdFormat'),
  dateOfBirth: z
    .string()
    .min(1, 'form:validation.dateOfBirthRequired')
    .refine(
      (val) => {
        const birthDate = new Date(val);
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        const dayDiff = today.getDate() - birthDate.getDate();
        const actualAge =
          monthDiff < 0 || (monthDiff === 0 && dayDiff < 0) ? age - 1 : age;
        return actualAge >= 18;
      },
      { message: 'form:validation.dateOfBirthAge' }
    ),
  gender: z
    .string()
    .min(1, 'form:validation.genderRequired')
    .refine((val) => ['male', 'female', 'other'].includes(val), {
      message: 'form:validation.genderRequired',
    }),
  address: z.string().min(1, 'form:validation.addressRequired'),
  city: z.string().min(1, 'form:validation.cityRequired'),
  state: z.string().min(1, 'form:validation.stateRequired'),
  country: z.string().min(1, 'form:validation.countryRequired'),
  phone: z
    .string()
    .min(1, 'form:validation.phoneRequired')
    .regex(/^\+?[0-9\s()-]{7,20}$/, 'form:validation.phoneFormat'),
  email: z
    .string()
    .min(1, 'form:validation.emailRequired')
    .email('form:validation.emailFormat'),
});

export type PersonalInfoSchema = z.infer<typeof personalInfoSchema>;
