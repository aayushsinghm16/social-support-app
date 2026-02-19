/**
 * Application-level configuration
 */
export const appConfig = {
  /** Application name */
  name: 'Social Support Portal',
  /** Application description */
  description:
    'Government social support portal for financial assistance applications',
  /** Base URL (client-side) */
  baseUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  /** Mock API base URL */
  apiBaseUrl:
    process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api',
} as const;
