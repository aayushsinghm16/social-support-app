/**
 * Form field types for the social support application wizard.
 */

/** Step 1: Personal Information */
export interface PersonalInfoData {
  fullName: string;
  nationalId: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other' | '';
  address: string;
  city: string;
  state: string;
  country: string;
  phone: string;
  email: string;
}

/** Step 2: Family & Financial Information */
export interface FamilyFinancialData {
  maritalStatus: 'single' | 'married' | 'divorced' | 'widowed' | '';
  numberOfDependents: number | '';
  employmentStatus:
    | 'employed'
    | 'unemployed'
    | 'self-employed'
    | 'retired'
    | 'student'
    | '';
  currency: string;
  monthlyIncome: number | '';
  housingStatus: 'own' | 'rent' | 'with-family' | 'homeless' | '';
}

/** Step 3: Situation Descriptions */
export interface SituationDescriptionData {
  currentFinancialSituation: string;
  employmentCircumstances: string;
  reasonForApplying: string;
}

/** Complete form data combining all steps */
export interface ApplicationFormData
  extends PersonalInfoData,
    FamilyFinancialData,
    SituationDescriptionData {}

/** Wizard step identifiers */
export type StepId =
  | 'personal-info'
  | 'family-financial'
  | 'situation-description';

/** Wizard state managed by FormWizardContext */
export interface WizardState {
  currentStep: number;
  completedSteps: number[];
  isSubmitting: boolean;
  isSubmitted: boolean;
}

/** Actions for wizard state reducer */
export type WizardAction =
  | { type: 'GO_TO_STEP'; payload: number }
  | { type: 'COMPLETE_STEP'; payload: number }
  | { type: 'SET_SUBMITTING'; payload: boolean }
  | { type: 'SET_SUBMITTED' }
  | { type: 'RESET' };
