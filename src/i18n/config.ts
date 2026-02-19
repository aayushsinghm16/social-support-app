'use client';

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// English translations
import commonEn from '../../public/locales/en/common.json';
import formEn from '../../public/locales/en/form.json';
import aiEn from '../../public/locales/en/ai.json';

// Arabic translations
import commonAr from '../../public/locales/ar/common.json';
import formAr from '../../public/locales/ar/form.json';
import aiAr from '../../public/locales/ar/ai.json';

export const defaultNS = 'common';
export const resources = {
  en: {
    common: commonEn,
    form: formEn,
    ai: aiEn,
  },
  ar: {
    common: commonAr,
    form: formAr,
    ai: aiAr,
  },
} as const;

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    defaultNS,
    fallbackLng: 'en',
    supportedLngs: ['en', 'ar'],
    interpolation: {
      escapeValue: false, // React already escapes
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

export default i18n;
