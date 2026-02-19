import { z } from 'zod';

/**
 * Helper: accept number input from HTML (which yields NaN for empty fields
 * when `valueAsNumber` is true) and produce a friendly i18n error key.
 * Uses superRefine for early exit — if the value isn't a valid number,
 * only the "required" message shows (not the "min" message).
 */
function numericField(requiredMsg: string, minMsg: string, min = 0) {
  return z.any().superRefine((val, ctx) => {
    if (typeof val !== 'number' || Number.isNaN(val)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: requiredMsg });
      return;
    }
    if (val < min) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: minMsg });
    }
  });
}

/**
 * Zod validation schema for Step 2: Family & Financial Information.
 */
export const familyFinancialSchema = z.object({
  maritalStatus: z
    .string()
    .min(1, 'form:validation.maritalStatusRequired')
    .refine(
      (val) => ['single', 'married', 'divorced', 'widowed'].includes(val),
      { message: 'form:validation.maritalStatusRequired' }
    ),
  numberOfDependents: numericField(
    'form:validation.numberOfDependentsRequired',
    'form:validation.numberOfDependentsMin',
    0
  ),
  employmentStatus: z
    .string()
    .min(1, 'form:validation.employmentStatusRequired')
    .refine(
      (val) =>
        ['employed', 'unemployed', 'self-employed', 'retired', 'student'].includes(val),
      { message: 'form:validation.employmentStatusRequired' }
    ),
  currency: z
    .string()
    .min(1, 'form:validation.currencyRequired'),
  monthlyIncome: numericField(
    'form:validation.monthlyIncomeRequired',
    'form:validation.monthlyIncomeMin',
    0
  ),
  housingStatus: z
    .string()
    .min(1, 'form:validation.housingStatusRequired')
    .refine(
      (val) => ['own', 'rent', 'with-family', 'homeless'].includes(val),
      { message: 'form:validation.housingStatusRequired' }
    ),
});

export type FamilyFinancialSchema = z.infer<typeof familyFinancialSchema>;
