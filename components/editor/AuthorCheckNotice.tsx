'use client';

import { useEffect, useState } from 'react';
import { Loader2, TriangleAlert } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { fetchWithAgentAuth } from '@/lib/auth-token';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { photoLabel } from '@/lib/review/highlight';

interface Passage {
  text: string;
  section_key: string | null;
  reason: string;
}

/**
 * I dubbi lievi del controllo automatico, mostrati all'autore finché può scrivere: corregge e
 * invia di nuovo, oppure chiede che decida una persona.
 */
export function AuthorCheckNotice({
  biographyId,
  active,
  onBeforeAsk,
  onResend,
  onAsked,
}: {
  biographyId: string;
  /** Vero quando la biografia è nelle mani dell'autore. Ogni volta che torna vero si rilegge. */
  active: boolean;
  /** Salva il testo aperto prima di chiedere la revisione. */
  onBeforeAsk: () => Promise<void>;
  onResend: () => void;
  onAsked: () => void;
}) {
  const { t } = useTranslation();
  const [passages, setPassages] = useState<Passage[]>([]);
  const [asking, setAsking] = useState(false);
  /** Chiuso, lascia lo spazio al testo da correggere. */
  const [open, setOpen] = useState(true);

  useEffect(() => {
    setPassages([]);
    if (!active) return;
    let current = true;
    void fetchWithAgentAuth(`/api/review/author-check?biographyId=${encodeURIComponent(biographyId)}`)
      .then(async (res) => (res.ok ? ((await res.json()) as { passages?: Passage[] }) : null))
      .then((body) => {
        if (current) setPassages(body?.passages ?? []);
      })
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [active, biographyId]);

  if (!active || passages.length === 0) return null;

  const ask = async () => {
    setAsking(true);
    try {
      await onBeforeAsk();
      const res = await fetchWithAgentAuth('/api/review/author-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ biographyId }),
      });
      if (res.ok) {
        toast.success(t.editor.authorCheck.asked);
        onAsked();
        return;
      }
      const body = (await res.json().catch(() => null)) as { error?: string } | null;
      if (body?.error === 'text_changed') toast.info(t.editor.authorCheck.textChanged);
      else if (res.status === 429) toast.error(t.toast.tooManyRequests);
      else toast.error(t.toast.requestFailed);
    } catch {
      toast.error(t.toast.requestFailed);
    } finally {
      setAsking(false);
    }
  };

  const place = (key: string | null) =>
    photoLabel(key, { photo: t.editor.authorCheck.photo, cover: t.editor.authorCheck.cover }) ??
    (t.admin.reviewBlocks as Record<string, string>)[key ?? ''] ??
    (t.sectionTitles as Record<string, string>)[key ?? ''] ??
    null;

  return (
    <section
      className="shrink-0 notice-bar tone-warning px-4 py-3"
      aria-label={t.editor.authorCheck.title}
      data-testid="author-check"
    >
      <div className="max-w-5xl mx-auto flex items-start gap-3">
        <TriangleAlert className="h-5 w-5 shrink-0 mt-0.5" aria-hidden />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-base">{t.editor.authorCheck.title}</h2>
            <button
              type="button"
              className="min-h-[44px] -my-2 px-2 shrink-0 text-sm underline"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? t.editor.authorCheck.hide : t.editor.authorCheck.show}
            </button>
          </div>
          {open && (
            <>
              <div className="max-h-[30vh] overflow-y-auto">
                <p className="text-sm mt-1">{t.editor.authorCheck.intro}</p>
                <ul className="mt-3 space-y-3 text-sm">
                  {passages.map((p, i) => (
                    <li key={i}>
                      {place(p.section_key) && <strong>{place(p.section_key)}: </strong>}
                      {p.text && <q className="italic">{p.text}</q>}
                      <span className="block">{p.reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 flex flex-col sm:flex-row gap-2">
                <Button type="button" onClick={onResend} disabled={asking}>
                  {t.editor.authorCheck.resend}
                </Button>
                <Button type="button" variant="outline" onClick={() => void ask()} disabled={asking}>
                  {asking && <Loader2 className="h-4 w-4 mr-2 animate-spin" aria-hidden />}
                  {t.editor.authorCheck.ask}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
