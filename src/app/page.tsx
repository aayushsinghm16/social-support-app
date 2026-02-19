'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function HomePage() {
  const { t } = useTranslation('common');

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="skip-to-content">
        {t('nav.skipToContent')}
      </a>

      <Header />

      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-4 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-2xl text-center space-y-8 py-16">
          {/* Hero icon */}
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
            <svg
              className="h-10 w-10 text-primary"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"
              />
            </svg>
          </div>

          {/* Title */}
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            {t('app.title')}
          </h1>

          {/* Description */}
          <p className="text-lg leading-8 text-muted-foreground">
            {t('app.description')}
          </p>

          {/* CTA */}
          <Link href="/apply">
            <Button size="lg" variant="primary" className="mt-4">
              {t('nav.apply')}
            </Button>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
