/**
 * Shared/common types used across the application.
 */

/** Theme modes */
export type Theme = 'light' | 'dark' | 'system';

/** Resolved theme (what's actually applied) */
export type ResolvedTheme = 'light' | 'dark';

/** Language direction */
export type Direction = 'ltr' | 'rtl';

/** Generic component size variants */
export type Size = 'sm' | 'md' | 'lg';

/** Generic component style variants */
export type Variant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'destructive'
  | 'outline'
  | 'ghost';

/** Base props for components with className support */
export interface BaseComponentProps {
  className?: string;
}

/** Props for components that accept children */
export interface WithChildren {
  children: React.ReactNode;
}

/** API error response shape */
export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}
