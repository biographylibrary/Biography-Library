'use client';

import { useTranslation } from '@/lib/i18n/i18n-context';

const ASSOCIATION_EMAIL = 'support@biographylibrary.org';

/** Segnaposto: donazioni e iscrizioni si rifiniscono nell'ultima fase (docs/PIANO-AUDIO.md). */
export default function SupportUsPage() {
  const { t } = useTranslation();
  const s = t.supportPage;

  return (
    <main className="max-w-2xl mx-auto px-4 py-12 sm:py-16 space-y-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-serif tracking-tight">{s.title}</h1>
        <p className="text-lg leading-relaxed">{s.lead}</p>
      </header>

      <p role="note" className="notice tone-info p-4 text-base leading-relaxed">
        {s.inPreparation}
      </p>

      <section className="space-y-2">
        <h2 className="text-xl font-serif tracking-tight">{s.donateTitle}</h2>
        <p className="text-base leading-relaxed">{s.donateBody}</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-serif tracking-tight">{s.memberTitle}</h2>
        <p className="text-base leading-relaxed">{s.memberBody}</p>
      </section>

      <p className="text-base leading-relaxed">
        {s.contact}{' '}
        <a className="text-primary hover:underline" href={`mailto:${ASSOCIATION_EMAIL}`}>
          {ASSOCIATION_EMAIL}
        </a>
      </p>
    </main>
  );
}
