/**
 * POST /api/ai/generate
 *
 * Server-side proxy for AI completions. API keys never leave the server.
 * Accepts: { field, context, language }
 * Returns: { suggestion } or { error }
 */

import { NextResponse } from 'next/server';
import { getAIConfig } from '@/config/ai.config';
import { getAIAdapter, AIError } from '@/services/ai/adapter';
import { buildPromptMessages } from '@/services/ai/prompts';
import type { AIGenerateRequest, AIGenerateResponse } from '@/types/ai';

const VALID_FIELDS = [
  'currentFinancialSituation',
  'employmentCircumstances',
  'reasonForApplying',
] as const;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AIGenerateRequest;

    // Validate request
    if (!body.field || !VALID_FIELDS.includes(body.field)) {
      return NextResponse.json(
        { suggestion: '', error: 'Invalid field' } satisfies AIGenerateResponse,
        { status: 400 }
      );
    }

    const config = getAIConfig();

    // Check that an API key is configured
    if (!config.apiKey) {
      return NextResponse.json(
        {
          suggestion: '',
          error: 'AI provider not configured. Please set AI_API_KEY.',
        } satisfies AIGenerateResponse,
        { status: 503 }
      );
    }

    // Build prompt messages from field + form context
    const language = body.language === 'ar' ? 'ar' : 'en';
    const messages = buildPromptMessages(body.field, body.context ?? {}, language);

    // Get the correct adapter and generate
    const adapter = getAIAdapter(config.provider);
    const raw = await adapter.generateCompletion(messages, config);

    // Parse multiple suggestions separated by "---"
    const suggestions = raw
      .split('---')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    // Use first suggestion as the primary one for backward compatibility
    const suggestion = suggestions[0] || raw;

    return NextResponse.json({ suggestion, suggestions } satisfies AIGenerateResponse);
  } catch (err) {
    // Map known AI errors to user-friendly i18n keys
    if (err instanceof AIError) {
      const statusMap: Record<string, number> = {
        rate_limit: 429,
        empty_response: 200,
        api_error: 502,
        timeout: 504,
      };
      return NextResponse.json(
        {
          suggestion: '',
          error: err.code,
        } satisfies AIGenerateResponse,
        { status: statusMap[err.code] ?? 500 }
      );
    }

    // Handle fetch timeout (AbortError)
    if (err instanceof DOMException && err.name === 'AbortError') {
      return NextResponse.json(
        { suggestion: '', error: 'timeout' } satisfies AIGenerateResponse,
        { status: 504 }
      );
    }

    console.error('AI generate error:', err);
    return NextResponse.json(
      { suggestion: '', error: 'api_error' } satisfies AIGenerateResponse,
      { status: 500 }
    );
  }
}
