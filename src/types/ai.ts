/**
 * AI integration types.
 */

/** Chat message format (OpenAI-compatible) */
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/** AI generation request sent from client to /api/ai/generate */
export interface AIGenerateRequest {
  field: AIAssistField;
  context: AIFieldContext;
  language: 'en' | 'ar';
}

/** AI generation response from /api/ai/generate */
export interface AIGenerateResponse {
  suggestion: string;
  suggestions?: string[];
  error?: string;
}

/** Fields that support AI writing assistance */
export type AIAssistField =
  | 'currentFinancialSituation'
  | 'employmentCircumstances'
  | 'reasonForApplying';

/** Context from form data used to generate AI prompts */
export interface AIFieldContext {
  employmentStatus: string;
  numberOfDependents: number | '';
  currency: string;
  monthlyIncome: number | '';
  housingStatus: string;
}

/** State for the AI assistant hook */
export interface AIAssistantState {
  isLoading: boolean;
  suggestion: string | null;
  suggestions: string[];
  error: string | null;
  isModalOpen: boolean;
}

/** Actions for AI suggestion modal */
export type SuggestionAction = 'accept' | 'edit' | 'discard';
