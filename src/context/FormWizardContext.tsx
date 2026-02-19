'use client';

import {
  createContext,
  useCallback,
  useContext,
  useReducer,
  type ReactNode,
} from 'react';
import type { WizardState, WizardAction } from '@/types/form';
import { TOTAL_STEPS } from '@/utils/constants';

interface FormWizardContextValue extends WizardState {
  goToStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  completeStep: (step: number) => void;
  setSubmitting: (isSubmitting: boolean) => void;
  setSubmitted: () => void;
  resetWizard: () => void;
}

const FormWizardContext = createContext<FormWizardContextValue | undefined>(undefined);

const initialState: WizardState = {
  currentStep: 0,
  completedSteps: [],
  isSubmitting: false,
  isSubmitted: false,
};

function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'GO_TO_STEP':
      return {
        ...state,
        currentStep: Math.max(0, Math.min(action.payload, TOTAL_STEPS - 1)),
      };
    case 'COMPLETE_STEP':
      return {
        ...state,
        completedSteps: state.completedSteps.includes(action.payload)
          ? state.completedSteps
          : [...state.completedSteps, action.payload],
      };
    case 'SET_SUBMITTING':
      return { ...state, isSubmitting: action.payload };
    case 'SET_SUBMITTED':
      return { ...state, isSubmitted: true, isSubmitting: false };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export function FormWizardProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(wizardReducer, initialState);

  const goToStep = useCallback((step: number) => {
    dispatch({ type: 'GO_TO_STEP', payload: step });
  }, []);

  const nextStep = useCallback(() => {
    dispatch({ type: 'GO_TO_STEP', payload: state.currentStep + 1 });
  }, [state.currentStep]);

  const prevStep = useCallback(() => {
    dispatch({ type: 'GO_TO_STEP', payload: state.currentStep - 1 });
  }, [state.currentStep]);

  const completeStep = useCallback((step: number) => {
    dispatch({ type: 'COMPLETE_STEP', payload: step });
  }, []);

  const setSubmitting = useCallback((isSubmitting: boolean) => {
    dispatch({ type: 'SET_SUBMITTING', payload: isSubmitting });
  }, []);

  const setSubmitted = useCallback(() => {
    dispatch({ type: 'SET_SUBMITTED' });
  }, []);

  const resetWizard = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  return (
    <FormWizardContext.Provider
      value={{
        ...state,
        goToStep,
        nextStep,
        prevStep,
        completeStep,
        setSubmitting,
        setSubmitted,
        resetWizard,
      }}
    >
      {children}
    </FormWizardContext.Provider>
  );
}

export function useFormWizard(): FormWizardContextValue {
  const context = useContext(FormWizardContext);
  if (!context) {
    throw new Error('useFormWizard must be used within a FormWizardProvider');
  }
  return context;
}
