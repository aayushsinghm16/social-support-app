'use client';

import { useCallback, useReducer } from 'react';
import type {
  AIAssistField,
  AIFieldContext,
  AIAssistantState,
  AIGenerateResponse,
} from '@/types/ai';

/* ==================== State ==================== */

type Action =
  | { type: 'REQUEST_START' }
  | { type: 'REQUEST_SUCCESS'; payload: { suggestion: string; suggestions: string[] } }
  | { type: 'REQUEST_ERROR'; payload: string }
  | { type: 'OPEN_MODAL' }
  | { type: 'CLOSE_MODAL' }
  | { type: 'RESET' };

const initialState: AIAssistantState = {
  isLoading: false,
  suggestion: null,
  suggestions: [],
  error: null,
  isModalOpen: false,
};

function reducer(state: AIAssistantState, action: Action): AIAssistantState {
  switch (action.type) {
    case 'REQUEST_START':
      return { ...state, isLoading: true, error: null, suggestion: null, suggestions: [] };
    case 'REQUEST_SUCCESS':
      return {
        ...state,
        isLoading: false,
        suggestion: action.payload.suggestion,
        suggestions: action.payload.suggestions,
        isModalOpen: true,
      };
    case 'REQUEST_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    case 'OPEN_MODAL':
      return { ...state, isModalOpen: true };
    case 'CLOSE_MODAL':
      return { ...state, isModalOpen: false };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

/* ==================== Hook ==================== */

export interface UseAIAssistantReturn extends AIAssistantState {
  /** Request an AI suggestion for the given field */
  generateSuggestion: (
    field: AIAssistField,
    context: AIFieldContext,
    language: 'en' | 'ar'
  ) => Promise<void>;
  /** Close the suggestion modal */
  closeModal: () => void;
  /** Reset all AI state */
  reset: () => void;
}

/**
 * Hook managing the AI writing-assistant lifecycle:
 * request → loading → suggestions/error → modal → accept/edit/discard
 */
export function useAIAssistant(): UseAIAssistantReturn {
  const [state, dispatch] = useReducer(reducer, initialState);

  const generateSuggestion = useCallback(
    async (
      field: AIAssistField,
      context: AIFieldContext,
      language: 'en' | 'ar'
    ) => {
      dispatch({ type: 'REQUEST_START' });

      try {
        const res = await fetch('/api/ai/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ field, context, language }),
        });

        const data: AIGenerateResponse = await res.json();

        if (data.error) {
          dispatch({ type: 'REQUEST_ERROR', payload: data.error });
          return;
        }

        if (!data.suggestion) {
          dispatch({ type: 'REQUEST_ERROR', payload: 'empty_response' });
          return;
        }

        dispatch({
          type: 'REQUEST_SUCCESS',
          payload: {
            suggestion: data.suggestion,
            suggestions: data.suggestions || [data.suggestion],
          },
        });
      } catch {
        dispatch({ type: 'REQUEST_ERROR', payload: 'timeout' });
      }
    },
    []
  );

  const closeModal = useCallback(() => {
    dispatch({ type: 'CLOSE_MODAL' });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  return {
    ...state,
    generateSuggestion,
    closeModal,
    reset,
  };
}
