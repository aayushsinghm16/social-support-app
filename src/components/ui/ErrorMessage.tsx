'use client';

import { cn } from '@/utils/cn';

export interface ErrorMessageProps {
  /** The error message to display */
  message: string;
  /** HTML id for aria-describedby linking */
  id?: string;
  /** Additional className */
  className?: string;
}

export function ErrorMessage({ message, id, className }: ErrorMessageProps) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className={cn('text-sm text-destructive', className)}
    >
      {message}
    </p>
  );
}
