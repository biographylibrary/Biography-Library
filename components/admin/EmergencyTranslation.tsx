'use client';

import { useCallback, useRef, useState } from 'react';
import { Languages, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { fetchWithAgentAuth } from '@/lib/auth-token';
import { useTranslation } from '@/lib/i18n/i18n-context';

export interface ReviewTranslation {
  /** Per «blocco:paragrafo», i pezzi tradotti in ordine. `null` = non tradotto. */
  paragraphs: Record<string, Array<string | null>>;
  passages: Array<{ text: string | null; reason: string | null }>;
}

type State =
  | { step: 'idle' }
  | { step: 'confirm'; readers: string[] }
  | { step: 'running'; done: number; total: number }
  | { step: 'stopped'; message: string }
  | { step: 'done' };

/**
 * Traduzione d'emergenza per chi rivede. Se c'è chi legge la lingua, prima lo dice e chiede
 * conferma. Traduce una parte alla volta e riprende da dove si è fermata.
 */
export function EmergencyTranslation({
  biographyId,
  onChange,
}: {
  biographyId: string;
  onChange: (translation: ReviewTranslation) => void;
}) {
  const { t, language } = useTranslation();
  const [state, setState] = useState<State>({ step: 'idle' });
  const result = useRef<ReviewTranslation>({ paragraphs: {}, passages: [] });
  const progress = useRef<{ next: number; total: number | null; target: string }>({ next: 0, total: null, target: language });

  const run = useCallback(
    async (confirmed: boolean) => {
      const job = progress.current;
      if (job.target !== language) {
        // Cambiata la lingua dell'interfaccia: si ricomincia in quella nuova.
        Object.assign(job, { next: 0, total: null, target: language });
        result.current = { paragraphs: {}, passages: [] };
      }
      const call = async (part?: number) => {
        const res = await fetchWithAgentAuth(`/api/admin/review/${biographyId}/translate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ target: job.target, confirmed, part }),
        });
        const body = await res.json().catch(() => null);
        if (!res.ok) throw Object.assign(new Error('translate'), { code: body?.error, readers: body?.readers });
        return body;
      };
      setState({ step: 'running', done: job.next, total: job.total ?? 0 });
      try {
        if (job.total === null) {
          const start = await call();
          job.total = start.parts as number;
          result.current = { ...result.current, passages: start.passages };
          onChange(result.current);
        }
        while (job.next < job.total) {
          setState({ step: 'running', done: job.next + 1, total: job.total });
          const { items } = (await call(job.next)) as {
            items: Array<{ block: number; paragraph: number; text: string | null }>;
          };
          const paragraphs = { ...result.current.paragraphs };
          for (const item of items) {
            const key = `${item.block}:${item.paragraph}`;
            paragraphs[key] = [...(paragraphs[key] ?? []), item.text];
          }
          result.current = { ...result.current, paragraphs };
          job.next += 1;
          onChange(result.current);
        }
        setState({ step: 'done' });
      } catch (err) {
        const { code, readers } = err as { code?: string; readers?: string[] };
        if (code === 'reader_available') setState({ step: 'confirm', readers: readers ?? [] });
        else setState({ step: 'stopped', message: code === 'no_open_case' ? t.admin.reviewTranslateNoCase : t.admin.reviewTranslateError });
      }
    },
    [biographyId, language, onChange, t]
  );

  const confirmedRef = useRef(false);
  const start = (confirmed: boolean) => {
    confirmedRef.current = confirmed || confirmedRef.current;
    void run(confirmedRef.current);
  };

  return (
    <section className="mb-8 notice tone-warning p-4 text-sm" aria-label={t.admin.reviewTranslate}>
      <h2 className="text-base mb-1">{t.admin.reviewTranslate}</h2>
      <p>{t.admin.reviewTranslateIntro}</p>
      <div className="mt-3" aria-live="polite">
        {state.step === 'confirm' && (
          <p className="mb-3">{t.admin.reviewTranslateReaders.replace('{names}', state.readers.join(', ') || '—')}</p>
        )}
        {state.step === 'stopped' && <p className="mb-3">{state.message}</p>}
        {state.step === 'done' && <p>{t.admin.reviewTranslateDone}</p>}
        {state.step === 'running' && (
          <p className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            {state.total > 0
              ? t.admin.reviewTranslateProgress.replace('{done}', String(state.done)).replace('{total}', String(state.total))
              : null}
          </p>
        )}
        {(state.step === 'idle' || state.step === 'confirm' || state.step === 'stopped') && (
          <Button type="button" variant="outline" onClick={() => start(state.step === 'confirm')}>
            <Languages className="h-4 w-4 mr-2" aria-hidden />
            {state.step === 'confirm'
              ? t.admin.reviewTranslateConfirm
              : state.step === 'stopped'
                ? t.admin.reviewTranslateRetry
                : t.admin.reviewTranslate}
          </Button>
        )}
      </div>
    </section>
  );
}
