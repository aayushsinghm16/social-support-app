/**
 * AI Provider Configuration
 *
 * Model-agnostic AI configuration loaded from environment variables.
 * To switch providers, update .env.local — no code changes needed.
 *
 * Default: OpenAI gpt-3.5-turbo
 */

export type AIProvider = 'openai' | 'anthropic' | 'custom';

export interface AIProviderConfig {
  /** AI provider identifier */
  provider: AIProvider;
  /** Model name (e.g., 'gpt-3.5-turbo', 'claude-3-haiku-20240307') */
  model: string;
  /** API endpoint URL */
  endpoint: string;
  /** API key (server-side only — never exposed to client) */
  apiKey: string;
  /** Maximum tokens in AI response */
  maxTokens: number;
  /** Temperature for response randomness (0-1) */
  temperature: number;
}

/**
 * Returns the AI provider configuration from environment variables.
 * This function should only be called server-side (API routes).
 */
export function getAIConfig(): AIProviderConfig {
  return {
    provider: (process.env.AI_PROVIDER as AIProvider) || 'openai',
    model: process.env.AI_MODEL || 'gpt-3.5-turbo',
    endpoint:
      process.env.AI_ENDPOINT ||
      'https://api.openai.com/v1/chat/completions',
    apiKey: process.env.AI_API_KEY || '',
    maxTokens: Number(process.env.AI_MAX_TOKENS) || 300,
    temperature: Number(process.env.AI_TEMPERATURE) || 0.7,
  };
}
