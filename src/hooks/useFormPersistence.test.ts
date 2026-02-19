import { renderHook, act } from '@testing-library/react';
import { useForm } from 'react-hook-form';
import type { ApplicationFormData } from '@/types/form';
import { useFormPersistence } from './useFormPersistence';
import { STORAGE_KEY_FORM, AUTO_SAVE_DELAY_MS } from '@/utils/constants';

/* ---------- helpers ---------- */

const defaultValues: ApplicationFormData = {
  fullName: '',
  nationalId: '',
  dateOfBirth: '',
  gender: '',
  address: '',
  city: '',
  state: '',
  country: '',
  phone: '',
  email: '',
  maritalStatus: '',
  numberOfDependents: '' as unknown as number,
  employmentStatus: '',
  currency: '',
  monthlyIncome: '' as unknown as number,
  housingStatus: '',
  currentFinancialSituation: '',
  employmentCircumstances: '',
  reasonForApplying: '',
};

/** Render the hook inside a useForm wrapper */
function renderPersistenceHook() {
  return renderHook(() => {
    const form = useForm<ApplicationFormData>({ defaultValues });
    const persistence = useFormPersistence(form);
    return { form, persistence };
  });
}

/* ---------- setup ---------- */

beforeEach(() => {
  localStorage.clear();
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

/* ==================== initial state ==================== */

describe('initial state', () => {
  it('returns hasSavedData = false when localStorage is empty', () => {
    const { result } = renderPersistenceHook();
    expect(result.current.persistence.hasSavedData).toBe(false);
  });

  it('returns hasSavedData = true when localStorage has saved form data', () => {
    localStorage.setItem(
      STORAGE_KEY_FORM,
      JSON.stringify({ fullName: 'Alice' })
    );
    const { result } = renderPersistenceHook();
    // The effect runs synchronously in the initial render cycle with act
    expect(result.current.persistence.hasSavedData).toBe(true);
  });

  it('returns hasSavedData = false when localStorage has an empty object', () => {
    localStorage.setItem(STORAGE_KEY_FORM, JSON.stringify({}));
    const { result } = renderPersistenceHook();
    expect(result.current.persistence.hasSavedData).toBe(false);
  });
});

/* ==================== auto-save ==================== */

describe('auto-save', () => {
  it('saves form data to localStorage after the debounce delay', () => {
    const { result } = renderPersistenceHook();

    // Simulate a field change
    act(() => {
      result.current.form.setValue('fullName', 'Bob', { shouldDirty: true });
    });

    // Data should NOT be saved immediately
    expect(localStorage.getItem(STORAGE_KEY_FORM)).toBeNull();

    // Advance timers past the debounce delay
    act(() => {
      jest.advanceTimersByTime(AUTO_SAVE_DELAY_MS + 50);
    });

    // Now data should be persisted
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_FORM)!);
    expect(saved.fullName).toBe('Bob');
  });

  it('debounces rapid changes (only final value is saved)', () => {
    const { result } = renderPersistenceHook();

    act(() => {
      result.current.form.setValue('fullName', 'A');
    });
    act(() => {
      jest.advanceTimersByTime(100);
    });
    act(() => {
      result.current.form.setValue('fullName', 'AB');
    });
    act(() => {
      jest.advanceTimersByTime(100);
    });
    act(() => {
      result.current.form.setValue('fullName', 'ABC');
    });

    // Advance past debounce
    act(() => {
      jest.advanceTimersByTime(AUTO_SAVE_DELAY_MS + 50);
    });

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_FORM)!);
    expect(saved.fullName).toBe('ABC');
  });
});

/* ==================== restoreData ==================== */

describe('restoreData', () => {
  it('restores saved values into the form', () => {
    const savedData = { fullName: 'Charlie', city: 'Metropolis' };
    localStorage.setItem(STORAGE_KEY_FORM, JSON.stringify(savedData));

    const { result } = renderPersistenceHook();

    act(() => {
      result.current.persistence.restoreData();
    });

    expect(result.current.form.getValues('fullName')).toBe('Charlie');
    expect(result.current.form.getValues('city')).toBe('Metropolis');
    // Other fields keep defaults
    expect(result.current.form.getValues('email')).toBe('');
  });

  it('sets hasSavedData to false after restore', () => {
    localStorage.setItem(
      STORAGE_KEY_FORM,
      JSON.stringify({ fullName: 'X' })
    );
    const { result } = renderPersistenceHook();
    expect(result.current.persistence.hasSavedData).toBe(true);

    act(() => {
      result.current.persistence.restoreData();
    });
    expect(result.current.persistence.hasSavedData).toBe(false);
  });
});

/* ==================== discardData ==================== */

describe('discardData', () => {
  it('removes saved data from localStorage', () => {
    localStorage.setItem(
      STORAGE_KEY_FORM,
      JSON.stringify({ fullName: 'X' })
    );
    const { result } = renderPersistenceHook();

    act(() => {
      result.current.persistence.discardData();
    });

    expect(localStorage.getItem(STORAGE_KEY_FORM)).toBeNull();
  });

  it('sets hasSavedData to false', () => {
    localStorage.setItem(
      STORAGE_KEY_FORM,
      JSON.stringify({ fullName: 'X' })
    );
    const { result } = renderPersistenceHook();

    act(() => {
      result.current.persistence.discardData();
    });
    expect(result.current.persistence.hasSavedData).toBe(false);
  });
});

/* ==================== clearSavedData ==================== */

describe('clearSavedData', () => {
  it('removes form data from localStorage', () => {
    localStorage.setItem(
      STORAGE_KEY_FORM,
      JSON.stringify({ fullName: 'Y' })
    );
    const { result } = renderPersistenceHook();

    act(() => {
      result.current.persistence.clearSavedData();
    });

    expect(localStorage.getItem(STORAGE_KEY_FORM)).toBeNull();
  });

  it('sets hasSavedData to false', () => {
    localStorage.setItem(
      STORAGE_KEY_FORM,
      JSON.stringify({ fullName: 'Y' })
    );
    const { result } = renderPersistenceHook();

    act(() => {
      result.current.persistence.clearSavedData();
    });
    expect(result.current.persistence.hasSavedData).toBe(false);
  });
});
