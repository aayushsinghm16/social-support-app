import {
  OpenAIAdapter,
  AnthropicAdapter,
  CustomAdapter,
  getAIAdapter,
  AIError,
} from './adapter';
import type { ChatMessage } from '@/types/ai';
import type { AIProviderConfig } from '@/config/ai.config';

/* ---------- helpers ---------- */

const mockConfig: AIProviderConfig = {
  provider: 'openai',
  model: 'gpt-3.5-turbo',
  endpoint: 'https://api.openai.com/v1/chat/completions',
  apiKey: 'test-key',
  maxTokens: 300,
  temperature: 0.7,
};

const mockMessages: ChatMessage[] = [
  { role: 'system', content: 'You are a helpful assistant.' },
  { role: 'user', content: 'Help me write...' },
];

beforeEach(() => {
  jest.restoreAllMocks();
});

/* ==================== OpenAIAdapter ==================== */

describe('OpenAIAdapter', () => {
  const adapter = new OpenAIAdapter();

  it('returns the completion text on success', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          choices: [{ message: { content: 'AI suggestion text' } }],
        }),
    });

    const result = await adapter.generateCompletion(mockMessages, mockConfig);
    expect(result).toBe('AI suggestion text');
    expect(fetch).toHaveBeenCalledWith(
      mockConfig.endpoint,
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('sends correct headers with Bearer token', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          choices: [{ message: { content: 'text' } }],
        }),
    });

    await adapter.generateCompletion(mockMessages, mockConfig);

    const fetchCall = (fetch as jest.Mock).mock.calls[0];
    const headers = fetchCall[1].headers;
    expect(headers['Authorization']).toBe('Bearer test-key');
    expect(headers['Content-Type']).toBe('application/json');
  });

  it('throws AIError with rate_limit code on 429', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 429 });

    await expect(
      adapter.generateCompletion(mockMessages, mockConfig)
    ).rejects.toThrow(AIError);

    try {
      await adapter.generateCompletion(mockMessages, mockConfig);
    } catch (err) {
      expect((err as AIError).code).toBe('rate_limit');
    }
  });

  it('throws AIError with api_error code on non-429 errors', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });

    await expect(
      adapter.generateCompletion(mockMessages, mockConfig)
    ).rejects.toThrow(AIError);

    try {
      await adapter.generateCompletion(mockMessages, mockConfig);
    } catch (err) {
      expect((err as AIError).code).toBe('api_error');
    }
  });

  it('throws AIError with empty_response when content is empty', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ choices: [{ message: { content: '' } }] }),
    });

    await expect(
      adapter.generateCompletion(mockMessages, mockConfig)
    ).rejects.toThrow(AIError);

    try {
      await adapter.generateCompletion(mockMessages, mockConfig);
    } catch (err) {
      expect((err as AIError).code).toBe('empty_response');
    }
  });
});

/* ==================== AnthropicAdapter ==================== */

describe('AnthropicAdapter', () => {
  const adapter = new AnthropicAdapter();
  const anthropicConfig = {
    ...mockConfig,
    provider: 'anthropic' as const,
    endpoint: 'https://api.anthropic.com/v1/messages',
  };

  it('returns text from Anthropic response format', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          content: [{ text: 'Anthropic suggestion' }],
        }),
    });

    const result = await adapter.generateCompletion(mockMessages, anthropicConfig);
    expect(result).toBe('Anthropic suggestion');
  });

  it('sends system message separately and uses x-api-key header', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({ content: [{ text: 'text' }] }),
    });

    await adapter.generateCompletion(mockMessages, anthropicConfig);

    const fetchCall = (fetch as jest.Mock).mock.calls[0];
    const headers = fetchCall[1].headers;
    const body = JSON.parse(fetchCall[1].body);

    expect(headers['x-api-key']).toBe('test-key');
    expect(headers['anthropic-version']).toBe('2023-06-01');
    expect(body.system).toBe('You are a helpful assistant.');
    expect(body.messages).toEqual([
      { role: 'user', content: 'Help me write...' },
    ]);
  });

  it('throws AIError on rate limit (429)', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 429 });

    try {
      await adapter.generateCompletion(mockMessages, anthropicConfig);
    } catch (err) {
      expect((err as AIError).code).toBe('rate_limit');
    }
  });
});

/* ==================== CustomAdapter ==================== */

describe('CustomAdapter', () => {
  const adapter = new CustomAdapter();

  it('handles OpenAI-style responses', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          choices: [{ message: { content: 'Custom text' } }],
        }),
    });

    const result = await adapter.generateCompletion(mockMessages, mockConfig);
    expect(result).toBe('Custom text');
  });

  it('handles plain { text } responses', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ text: 'Plain text response' }),
    });

    const result = await adapter.generateCompletion(mockMessages, mockConfig);
    expect(result).toBe('Plain text response');
  });

  it('omits Authorization header when apiKey is empty', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ text: 'text' }),
    });

    await adapter.generateCompletion(mockMessages, { ...mockConfig, apiKey: '' });

    const headers = (fetch as jest.Mock).mock.calls[0][1].headers;
    expect(headers['Authorization']).toBeUndefined();
  });
});

/* ==================== getAIAdapter factory ==================== */

describe('getAIAdapter', () => {
  it('returns OpenAIAdapter for "openai"', () => {
    expect(getAIAdapter('openai')).toBeInstanceOf(OpenAIAdapter);
  });

  it('returns AnthropicAdapter for "anthropic"', () => {
    expect(getAIAdapter('anthropic')).toBeInstanceOf(AnthropicAdapter);
  });

  it('returns CustomAdapter for "custom"', () => {
    expect(getAIAdapter('custom')).toBeInstanceOf(CustomAdapter);
  });

  it('defaults to OpenAIAdapter for unknown provider', () => {
    expect(getAIAdapter('unknown')).toBeInstanceOf(OpenAIAdapter);
  });
});

/* ==================== AIError ==================== */

describe('AIError', () => {
  it('has correct name, code, and message', () => {
    const err = new AIError('rate_limit', 'Too many requests');
    expect(err.name).toBe('AIError');
    expect(err.code).toBe('rate_limit');
    expect(err.message).toBe('Too many requests');
    expect(err).toBeInstanceOf(Error);
  });
});
