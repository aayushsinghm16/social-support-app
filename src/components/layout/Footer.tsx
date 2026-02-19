'use client';

import { useTranslation } from 'react-i18next';

export function Footer() {
  const { t } = useTranslation('common');
  const year = new Date().getFullYear();

  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto flex flex-col items-center gap-2 px-4 py-6 text-center text-sm text-muted-foreground sm:flex-row sm:justify-between sm:px-6 lg:px-8">
        <p>
          &copy; {year} {t('footer.copyright')}
        </p>
        <div className="flex gap-4">
          <a href="#" className="hover:text-foreground transition-colors">
            {t('footer.privacy')}
          </a>
          <a href="#" className="hover:text-foreground transition-colors">
            {t('footer.terms')}
          </a>
        </div>
      </div>
    </footer>
  );
}
