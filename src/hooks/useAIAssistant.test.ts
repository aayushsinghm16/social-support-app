import { renderHook, act } from '@testing-library/react';
import { useAIAssistant } from './useAIAssistant';
import type { AIFieldContext } from '@/types/ai';

/* ---------- helpers ---------- */

const mockContext: AIFieldContext = {
  employmentStatus: 'unemployed',
  numberOfDependents: 3,
  currency: 'USD',
  monthlyIncome: 500,
  housingStatus: 'renting',
};

beforeEach(() => {
  jest.restoreAllMocks();
});

describe('useAIAssistant', () => {
  it('starts with idle state', () => {
    const { result } = renderHook(() => useAIAssistant());
    expect(result.current.isLoading).toBe(false);
    expect(result.current.suggestion).toBeNull();
    expect(result.current.suggestions).toEqual([]);
    expect(result.current.error).toBeNull();
    expect(result.current.isModalOpen).toBe(false);
  });

  it('sets loading true on generateSuggestion', async () => {
    // Never-resolving fetch to keep it in loading state
    global.fetch = jest.fn().mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useAIAssistant());

    // Don't await — we want to check intermediate state
    act(() => {
      result.current.generateSuggestion(
        'currentFinancialSituation',
        mockContext,
        'en'
      );
    });

    expect(result.current.isLoading).toBe(true);
    expect(result.current.error).toBeNull();
    expect(result.current.suggestion).toBeNull();
  });

  it('sets suggestion and opens modal on success', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      json: () => Promise.resolve({ suggestion: 'AI wrote this' }),
    });

    const { result } = renderHook(() => useAIAssistant());

    await act(async () => {
      await result.current.generateSuggestion(
        'currentFinancialSituation',
        mockContext,
        'en'
      );
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.suggestion).toBe('AI wrote this');
    expect(result.current.suggestions).toEqual(['AI wrote this']);
    expect(result.current.isModalOpen).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it('stores multiple suggestions when API returns suggestions array', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      json: () =>
        Promise.resolve({
          suggestion: 'Option 1',
          suggestions: ['Option 1', 'Option 2', 'Option 3'],
        }),
    });

    const { result } = renderHook(() => useAIAssistant());

    await act(async () => {
      await result.current.generateSuggestion(
        'currentFinancialSituation',
        mockContext,
        'en'
      );
    });

    expect(result.current.suggestion).toBe('Option 1');
    expect(result.current.suggestions).toEqual(['Option 1', 'Option 2', 'Option 3']);
    expect(result.current.isModalOpen).toBe(true);
  });

  it('sets error when response has error field', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      json: () => Promise.resolve({ suggestion: '', error: 'rate_limit' }),
    });

    const { result } = renderHook(() => useAIAssistant());

    await act(async () => {
      await result.current.generateSuggestion(
        'currentFinancialSituation',
        mockContext,
        'en'
      );
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe('rate_limit');
    expect(result.current.suggestion).toBeNull();
    expect(result.current.isModalOpen).toBe(false);
  });

  it('sets error "empty_response" when suggestion is empty', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      json: () => Promise.resolve({ suggestion: '' }),
    });

    const { result } = renderHook(() => useAIAssistant());

    await act(async () => {
      await result.current.generateSuggestion(
        'currentFinancialSituation',
        mockContext,
        'en'
      );
    });

    expect(result.current.error).toBe('empty_response');
    expect(result.current.suggestion).toBeNull();
  });

  it('sets error "timeout" on fetch failure', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useAIAssistant());

    await act(async () => {
      await result.current.generateSuggestion(
        'currentFinancialSituation',
        mockContext,
        'en'
      );
    });

    expect(result.current.error).toBe('timeout');
    expect(result.current.suggestion).toBeNull();
  });

  it('closeModal sets isModalOpen to false', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      json: () => Promise.resolve({ suggestion: 'text' }),
    });

    const { result } = renderHook(() => useAIAssistant());

    await act(async () => {
      await result.current.generateSuggestion(
        'currentFinancialSituation',
        mockContext,
        'en'
      );
    });

    expect(result.current.isModalOpen).toBe(true);

    act(() => {
      result.current.closeModal();
    });

    expect(result.current.isModalOpen).toBe(false);
    // Suggestion should still be available
    expect(result.current.suggestion).toBe('text');
  });

  it('reset returns to initial state', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      json: () => Promise.resolve({ suggestion: 'text' }),
    });

    const { result } = renderHook(() => useAIAssistant());

    await act(async () => {
      await result.current.generateSuggestion(
        'currentFinancialSituation',
        mockContext,
        'en'
      );
    });

    act(() => {
      result.current.reset();
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.suggestion).toBeNull();
    expect(result.current.error).toBeNull();
    expect(result.current.isModalOpen).toBe(false);
  });

  it('sends correct POST body to /api/ai/generate', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      json: () => Promise.resolve({ suggestion: 'text' }),
    });

    const { result } = renderHook(() => useAIAssistant());

    await act(async () => {
      await result.current.generateSuggestion(
        'employmentCircumstances',
        mockContext,
        'ar'
      );
    });

    expect(fetch).toHaveBeenCalledWith('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        field: 'employmentCircumstances',
        context: mockContext,
        language: 'ar',
      }),
    });
  });
});
