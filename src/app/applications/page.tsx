'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { getAllApplications, deleteApplication } from '@/services/db';
import type { SavedApplication } from '@/services/db';

/** Currency symbols for display */
const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$', EUR: '\u20AC', GBP: '\u00A3', SAR: '\uFDFC',
  AED: '\u062F.\u0625', EGP: 'E\u00A3', INR: '\u20B9',
};

function formatIncome(amount: number | '', currency: string): string {
  if (amount === '' || Number.isNaN(Number(amount))) return '—';
  const symbol = CURRENCY_SYMBOLS[currency] || '';
  const formatted = Number(amount).toLocaleString();
  return symbol ? `${symbol}${formatted}` : formatted;
}

export default function ApplicationsPage() {
  const { t } = useTranslation('common');
  const [applications, setApplications] = useState<SavedApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const loadApplications = useCallback(async () => {
    const data = await getAllApplications();
    setApplications(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(t('applications.deleteConfirm'));
    if (!confirmed) return;
    await deleteApplication(id);
    setApplications((prev) => prev.filter((a) => a.id !== id));
  };

  const toggleExpand = (id: number) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 flex items-center justify-between">
            <h1 className="text-3xl font-bold text-foreground">
              {t('applications.title')}
            </h1>
            <Link href="/apply">
              <Button variant="primary" size="sm">
                {t('nav.apply')}
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-16 text-muted-foreground">
              {t('status.loading')}
            </div>
          ) : applications.length === 0 ? (
            <div className="rounded-xl border bg-card p-12 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted/50">
                <svg
                  className="h-8 w-8 text-muted-foreground"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                  />
                </svg>
              </div>
              <p className="text-lg text-muted-foreground">
                {t('applications.empty')}
              </p>
              <Link href="/apply" className="mt-4 inline-block">
                <Button variant="primary">{t('nav.apply')}</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="rounded-xl border bg-card shadow-sm overflow-hidden"
                >
                  {/* Summary row */}
                  <button
                    type="button"
                    onClick={() => toggleExpand(app.id)}
                    className="w-full cursor-pointer px-6 py-4 text-start flex items-center justify-between hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h2 className="text-lg font-semibold text-foreground truncate">
                          {app.data.fullName || '—'}
                        </h2>
                        <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                          {app.data.employmentStatus || '—'}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-4 text-sm text-muted-foreground">
                        <span>
                          {t('applications.submittedAt')}{' '}
                          {new Date(app.submittedAt).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <span>•</span>
                        <span>
                          {formatIncome(app.data.monthlyIncome, app.data.currency)}{' '}
                          {app.data.currency ? `${app.data.currency}/mo` : ''}
                        </span>
                      </div>
                    </div>
                    <svg
                      className={`h-5 w-5 text-muted-foreground transition-transform ${expandedId === app.id ? 'rotate-180' : ''}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="2"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                    </svg>
                  </button>

                  {/* Expanded details */}
                  {expandedId === app.id && (
                    <div className="border-t px-6 py-5 space-y-6">
                      {/* Personal Info */}
                      <section>
                        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                          {t('applications.personalInfo')}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
                          <Detail label={t('applications.fields.name')} value={app.data.fullName} />
                          <Detail label={t('applications.fields.nationalId')} value={app.data.nationalId} />
                          <Detail label={t('applications.fields.dob')} value={app.data.dateOfBirth} />
                          <Detail label={t('applications.fields.gender')} value={app.data.gender} />
                          <Detail label={t('applications.fields.email')} value={app.data.email} />
                          <Detail label={t('applications.fields.phone')} value={app.data.phone} />
                          <Detail label={t('applications.fields.address')} value={`${app.data.address}, ${app.data.city}, ${app.data.state}, ${app.data.country}`} />
                        </div>
                      </section>

                      {/* Financial Info */}
                      <section>
                        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                          {t('applications.financialInfo')}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
                          <Detail label={t('applications.fields.maritalStatus')} value={app.data.maritalStatus} />
                          <Detail label={t('applications.fields.dependents')} value={String(app.data.numberOfDependents)} />
                          <Detail label={t('applications.fields.employment')} value={app.data.employmentStatus} />
                          <Detail label={t('applications.fields.income')} value={formatIncome(app.data.monthlyIncome, app.data.currency)} />
                          <Detail label={t('applications.fields.housing')} value={app.data.housingStatus} />
                        </div>
                      </section>

                      {/* Situation */}
                      <section>
                        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                          {t('applications.situationInfo')}
                        </h3>
                        <div className="space-y-3 text-sm">
                          <DetailBlock label={t('applications.fields.financialSituation')} value={app.data.currentFinancialSituation} />
                          <DetailBlock label={t('applications.fields.employmentCircumstances')} value={app.data.employmentCircumstances} />
                          <DetailBlock label={t('applications.fields.reason')} value={app.data.reasonForApplying} />
                        </div>
                      </section>

                      {/* Delete button */}
                      <div className="flex justify-end pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(app.id)}
                          className="text-red-600 hover:text-red-700 hover:border-red-300"
                        >
                          {t('applications.delete')}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

/** Inline key-value detail */
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <span className="font-medium text-muted-foreground">{label}:</span>
      <span className="text-foreground">{value || '—'}</span>
    </div>
  );
}

/** Block detail for long text */
function DetailBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="font-medium text-muted-foreground">{label}</span>
      <p className="mt-1 text-foreground whitespace-pre-wrap rounded-lg bg-muted/30 p-3">
        {value || '—'}
      </p>
    </div>
  );
}
