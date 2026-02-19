'use client';

import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';
import { SUPPORTED_LANGUAGES } from '@/utils/constants';

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation('common');

  const toggleLanguage = () => {
    const currentIndex = SUPPORTED_LANGUAGES.indexOf(
      i18n.language as (typeof SUPPORTED_LANGUAGES)[number]
    );
    const nextIndex = (currentIndex + 1) % SUPPORTED_LANGUAGES.length;
    const nextLang = SUPPORTED_LANGUAGES[nextIndex];

    i18n.changeLanguage(nextLang);

    // Update document direction and lang attribute
    document.documentElement.lang = nextLang;
    document.documentElement.dir = nextLang === 'ar' ? 'rtl' : 'ltr';
  };

  const currentLang = i18n.language === 'ar' ? 'ar' : 'en';
  const switchToLang = currentLang === 'en' ? 'ar' : 'en';

  return (
    <button
      onClick={toggleLanguage}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium',
        'text-muted-foreground hover:text-foreground hover:bg-accent',
        'transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
      )}
      aria-label={t('language.switchTo')}
    >
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m10.5 21 5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 0 1 6-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 0 1-3.827-5.802"
        />
      </svg>
      <span>{t(`language.${switchToLang}`)}</span>
    </button>
  );
}
