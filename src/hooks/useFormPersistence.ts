'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import type { ApplicationFormData } from '@/types/form';
import { getStorageItem, setStorageItem, removeStorageItem } from '@/services/storage';
import { STORAGE_KEY_FORM, AUTO_SAVE_DELAY_MS } from '@/utils/constants';

export interface UseFormPersistenceReturn {
  /** Whether previously saved data was found in localStorage */
  hasSavedData: boolean;
  /** Restore saved data into the form (call when user accepts restore prompt) */
  restoreData: () => void;
  /** Discard saved data from localStorage (call when user declines restore) */
  discardData: () => void;
  /** Clear saved data — call on successful submission */
  clearSavedData: () => void;
}

/**
 * Hook that auto-saves form data to localStorage with debouncing,
 * and provides restore / discard helpers for the "continue previous?" prompt.
 *
 * @param form - The react-hook-form instance
 */
export function useFormPersistence(
  form: UseFormReturn<ApplicationFormData>
): UseFormPersistenceReturn {
  const { watch, reset, getValues } = form;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hasSavedData, setHasSavedData] = useState(false);

  // Check once on mount whether saved data exists
  useEffect(() => {
    const saved = getStorageItem<Partial<ApplicationFormData>>(STORAGE_KEY_FORM);
    setHasSavedData(saved !== null && Object.keys(saved).length > 0);
  }, []);

  // Auto-save: subscribe to all form value changes with debounce
  useEffect(() => {
    const subscription = watch((values) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        setStorageItem(STORAGE_KEY_FORM, values);
      }, AUTO_SAVE_DELAY_MS);
    });

    return () => {
      subscription.unsubscribe();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [watch]);

  /** Restore saved data into the form */
  const restoreData = useCallback(() => {
    const saved = getStorageItem<Partial<ApplicationFormData>>(STORAGE_KEY_FORM);
    if (saved) {
      // Merge saved values with current defaults so every field is present
      const current = getValues();
      reset({ ...current, ...saved });
    }
    setHasSavedData(false);
  }, [getValues, reset]);

  /** Discard saved data (user chose "Start Fresh") */
  const discardData = useCallback(() => {
    removeStorageItem(STORAGE_KEY_FORM);
    setHasSavedData(false);
  }, []);

  /** Clear storage — call after successful submission */
  const clearSavedData = useCallback(() => {
    removeStorageItem(STORAGE_KEY_FORM);
    setHasSavedData(false);
  }, []);

  return {
    hasSavedData,
    restoreData,
    discardData,
    clearSavedData,
  };
}
