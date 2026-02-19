'use client';

import { useTranslation } from 'react-i18next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FormWizardProvider } from '@/context/FormWizardContext';
import { FormWizard } from '@/components/form-steps/FormWizard';

export default function ApplyPage() {
  const { t } = useTranslation(['common', 'form']);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="skip-to-content">
        {t('common:nav.skipToContent')}
      </a>

      <Header />

      <main
        id="main-content"
        className="flex-1 px-4 py-8 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-3xl">
          <FormWizardProvider>
            <FormWizard />
          </FormWizardProvider>
        </div>
      </main>

      <Footer />
    </div>
  );
}
