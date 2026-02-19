'use client';

import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { ErrorMessage } from './ErrorMessage';

export interface FormFieldProps {
  /** The form field label text */
  label: string;
  /** HTML id for the input (used to link label + aria-describedby) */
  htmlFor: string;
  /** Validation error message */
  error?: string;
  /** Whether the field is required */
  required?: boolean;
  /** Optional hint text below the field */
  hint?: string;
  /** The form input element */
  children: ReactNode;
  /** Additional className */
  className?: string;
}

export function FormField({
  label,
  htmlFor,
  error,
  required,
  hint,
  children,
  className,
}: FormFieldProps) {
  const errorId = `${htmlFor}-error`;
  const hintId = `${htmlFor}-hint`;

  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div className={cn('space-y-1.5', className)}>
      <label
        htmlFor={htmlFor}
        className="block text-sm font-medium text-foreground"
      >
        {label}
        {required && (
          <span className="text-destructive ms-1" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div aria-describedby={describedBy}>{children}</div>

      {hint && !error && (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}

      {error && <ErrorMessage id={errorId} message={error} />}
    </div>
  );
}
