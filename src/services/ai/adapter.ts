/**
 * AI Provider Adapter Pattern
 *
 * Model-agnostic interface for AI completions. Swap providers by changing
 * env vars — no code changes needed.
 */

import type { ChatMessage } from '@/types/ai';
import type { AIProviderConfig } from '@/config/ai.config';

/** Common interface every AI provider must implement */
export interface AIAdapter {
  generateCompletion(
    messages: ChatMessage[],
    config: AIProviderConfig
  ): Promise<string>;
}

/* ==================== OpenAI Adapter ==================== */

export class OpenAIAdapter implements AIAdapter {
  async generateCompletion(
    messages: ChatMessage[],
    config: AIProviderConfig
  ): Promise<string> {
    const response = await fetch(config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        max_tokens: config.maxTokens,
        temperature: config.temperature,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      const status = response.status;
      if (status === 429) throw new AIError('rate_limit', 'Rate limit exceeded');
      throw new AIError('api_error', `OpenAI API error: ${status}`);
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content?.trim() ?? '';

    if (!text) throw new AIError('empty_response', 'No suggestion generated');
    return text;
  }
}

/* ==================== Anthropic Adapter ==================== */

export class AnthropicAdapter implements AIAdapter {
  async generateCompletion(
    messages: ChatMessage[],
    config: AIProviderConfig
  ): Promise<string> {
    // Separate system message from user/assistant messages (Anthropic API format)
    const systemMsg = messages.find((m) => m.role === 'system');
    const nonSystemMessages = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({ role: m.role, content: m.content }));

    const response = await fetch(config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: config.model,
        max_tokens: config.maxTokens,
        ...(systemMsg && { system: systemMsg.content }),
        messages: nonSystemMessages,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      const status = response.status;
      if (status === 429) throw new AIError('rate_limit', 'Rate limit exceeded');
      throw new AIError('api_error', `Anthropic API error: ${status}`);
    }

    const data = await response.json();
    const text = data?.content?.[0]?.text?.trim() ?? '';

    if (!text) throw new AIError('empty_response', 'No suggestion generated');
    return text;
  }
}

/* ==================== Custom Adapter ==================== */

/**
 * Generic adapter that sends an OpenAI-compatible payload to a custom endpoint.
 * Useful for local models (Ollama, LM Studio, etc.).
 */
export class CustomAdapter implements AIAdapter {
  async generateCompletion(
    messages: ChatMessage[],
    config: AIProviderConfig
  ): Promise<string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (config.apiKey) {
      headers['Authorization'] = `Bearer ${config.apiKey}`;
    }

    const response = await fetch(config.endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: config.model,
        messages,
        max_tokens: config.maxTokens,
        temperature: config.temperature,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      throw new AIError('api_error', `Custom API error: ${response.status}`);
    }

    const data = await response.json();
    // Support both OpenAI-style and plain { text } responses
    const text =
      data?.choices?.[0]?.message?.content?.trim() ??
      data?.text?.trim() ??
      '';

    if (!text) throw new AIError('empty_response', 'No suggestion generated');
    return text;
  }
}

/* ==================== Factory ==================== */

/**
 * Return the correct adapter for the configured provider.
 */
export function getAIAdapter(provider: string): AIAdapter {
  switch (provider) {
    case 'openai':
      return new OpenAIAdapter();
    case 'anthropic':
      return new AnthropicAdapter();
    case 'custom':
      return new CustomAdapter();
    default:
      return new OpenAIAdapter();
  }
}

/* ==================== Error class ==================== */

export type AIErrorCode = 'timeout' | 'rate_limit' | 'api_error' | 'empty_response';

export class AIError extends Error {
  constructor(
    public readonly code: AIErrorCode,
    message: string
  ) {
    super(message);
    this.name = 'AIError';
  }
}
