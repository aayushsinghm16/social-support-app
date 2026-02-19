/**
 * Context-aware prompt templates for each AI-assisted form field.
 *
 * Each template receives form context and returns a ChatMessage array
 * ready to send to any AI provider via the adapter.
 */

import type { ChatMessage, AIAssistField, AIFieldContext } from '@/types/ai';

const SYSTEM_PROMPT_EN =
  'You are a helpful assistant for a government social support application form. ' +
  'Write clear, sincere, and professional text in first person. ' +
  'Provide exactly 3 different suggestion options, each 2-3 sentences. ' +
  'Separate each option with the delimiter "---". ' +
  'Do not number the options. Do not include any greeting or sign-off.';

const SYSTEM_PROMPT_AR =
  'أنت مساعد مفيد لنموذج طلب الدعم الاجتماعي الحكومي. ' +
  'اكتب نصاً واضحاً وصادقاً ومهنياً بصيغة المتكلم. ' +
  'قدم بالضبط 3 خيارات اقتراح مختلفة، كل منها من 2-3 جمل. ' +
  'افصل بين كل خيار بالفاصل "---". ' +
  'لا ترقم الخيارات. لا تضف أي تحية أو خاتمة.';

/** Build the user prompt for a specific field */
function buildUserPrompt(
  field: AIAssistField,
  context: AIFieldContext,
  language: 'en' | 'ar'
): string {
  const lang = language === 'ar' ? 'Arabic' : 'English';
  const employment = context.employmentStatus || 'not specified';
  const dependents = context.numberOfDependents ?? 'not specified';
  const currency = context.currency || '';
  const rawIncome = context.monthlyIncome ?? 'not specified';
  const income = rawIncome !== 'not specified' && currency ? `${rawIncome} ${currency}` : String(rawIncome);
  const housing = context.housingStatus || 'not specified';

  switch (field) {
    case 'currentFinancialSituation':
      return (
        `Help me write about my current financial situation for a social support application. ` +
        `Context: I am ${employment}, with ${dependents} dependent(s), ` +
        `earning ${income} monthly, and my housing status is "${housing}". ` +
        `Write in first person, 2-3 sentences, professional tone. ` +
        `Respond in ${lang}.`
      );

    case 'employmentCircumstances':
      return (
        `Help me describe my employment circumstances for a social support application. ` +
        `Context: My employment status is "${employment}". ` +
        `I have ${dependents} dependent(s) and earn ${income} monthly. ` +
        `Write in first person, 2-3 sentences, explaining my work situation. ` +
        `Respond in ${lang}.`
      );

    case 'reasonForApplying':
      return (
        `Help me explain why I am applying for social support assistance. ` +
        `Context: I am ${employment}, with ${dependents} dependent(s), ` +
        `housing status "${housing}", earning ${income} monthly. ` +
        `Write in first person, 2-3 sentences, sincere and professional tone. ` +
        `Respond in ${lang}.`
      );

    default:
      return `Help me write a response for a social support application in ${lang}.`;
  }
}

/**
 * Build the full ChatMessage array for an AI completion request.
 */
export function buildPromptMessages(
  field: AIAssistField,
  context: AIFieldContext,
  language: 'en' | 'ar'
): ChatMessage[] {
  const systemPrompt = language === 'ar' ? SYSTEM_PROMPT_AR : SYSTEM_PROMPT_EN;

  return [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: buildUserPrompt(field, context, language) },
  ];
}
