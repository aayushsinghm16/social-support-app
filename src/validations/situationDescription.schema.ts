import { z } from 'zod';
import { MIN_DESCRIPTION_LENGTH } from '@/utils/constants';

/**
 * Zod validation schema for Step 3: Situation Descriptions.
 */
export const situationDescriptionSchema = z.object({
  currentFinancialSituation: z
    .string()
    .min(1, 'form:validation.descriptionRequired')
    .min(MIN_DESCRIPTION_LENGTH, 'form:validation.descriptionMin'),
  employmentCircumstances: z
    .string()
    .min(1, 'form:validation.descriptionRequired')
    .min(MIN_DESCRIPTION_LENGTH, 'form:validation.descriptionMin'),
  reasonForApplying: z
    .string()
    .min(1, 'form:validation.descriptionRequired')
    .min(MIN_DESCRIPTION_LENGTH, 'form:validation.descriptionMin'),
});

export type SituationDescriptionSchema = z.infer<typeof situationDescriptionSchema>;
