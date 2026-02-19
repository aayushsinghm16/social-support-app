/** Application-wide constants */

/** Form wizard step definitions */
export const FORM_STEPS = [
  { id: 'personal-info', labelKey: 'form:steps.personalInfo' },
  { id: 'family-financial', labelKey: 'form:steps.familyFinancial' },
  { id: 'situation-description', labelKey: 'form:steps.situationDescription' },
] as const;

/** Total number of wizard steps */
export const TOTAL_STEPS = FORM_STEPS.length;

/** Auto-save debounce delay in milliseconds */
export const AUTO_SAVE_DELAY_MS = 500;

/** localStorage key for saved form data */
export const STORAGE_KEY_FORM = 'social-support-form-data';

/** localStorage key for saved theme preference */
export const STORAGE_KEY_THEME = 'social-support-theme';

/** Supported languages */
export const SUPPORTED_LANGUAGES = ['en', 'ar'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

/** Responsive breakpoints (mirrors Tailwind defaults) */
export const BREAKPOINTS = {
  mobile: 375,
  tablet: 768,
  desktop: 1280,
} as const;

/** AI request timeout in milliseconds */
export const AI_REQUEST_TIMEOUT_MS = 10_000;

/** Minimum character count for situation description fields */
export const MIN_DESCRIPTION_LENGTH = 50;
