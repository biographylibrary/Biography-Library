'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { fetchAuthorModerationStatus } from '@/lib/client/moderation-status';

const COPY = {
  it: {
    hidden: 'La scheda non è nel catalogo pubblico.',
    resubmit: 'Ho finito, rimandala in revisione',
    appeal: 'Presenta ricorso',
    sent: 'Inviato.',
    failed: 'Non è riuscito. Riprova.',
    reason: 'Perché chiedi un ricorso',
    pending: 'Il ricorso è in esame.',
  },
  en: {
    hidden: 'This biography is not in the public catalog.',
    resubmit: 'I am done, send it back for review',
    appeal: 'File an appeal',
    sent: 'Sent.',
    failed: 'That did not work. Try again.',
    reason: 'Why you are appealing',
    pending: 'Your appeal is being reviewed.',
  },
  fr: {
    hidden: 'Cette fiche n’est pas dans le catalogue public.',
    resubmit: 'J’ai terminé, renvoyez-la en révision',
    appeal: 'Former un recours',
    sent: 'Envoyé.',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
    reason: 'Motif de votre recours',
    pending: 'Votre recours est en cours d’examen.',
  },
  de: {
    hidden: 'Diese Biografie ist nicht im öffentlichen Katalog.',
    resubmit: 'Ich bin fertig, zur Prüfung zurücksenden',
    appeal: 'Einspruch einlegen',
    sent: 'Gesendet.',
    failed: 'Das hat nicht geklappt. Bitte erneut versuchen.',
    reason: 'Grund für den Einspruch',
    pending: 'Ihr Einspruch wird geprüft.',
  },
} as const;

export function ReportDeadlineBanner({
  biographyId,
  status,
  language,
  onBeforeResubmit,
  onResubmitted,
}: {
  biographyId: string;
  status: string;
  language: string;
  /** Salva il testo aperto: si rimanda in revisione quello che si vede. */
  onBeforeResubmit?: () => Promise<unknown>;
  onResubmitted?: () => void;
}) {
  const copy = COPY[(language.split('-')[0] as keyof typeof COPY)] ?? COPY.en;
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const show = status === 'revision_requested' || status === 'revision_overdue' || status === 'suspended_pending_verification' || status === 'removed';
  const [appeal, setAppeal] = useState<'open' | 'pending' | 'closed'>('closed');

  useEffect(() => {
    if (!show) return;
    let active = true;
    void fetchAuthorModerationStatus(biographyId).then((info) => {
      if (active) setAppeal(info?.appealPending ? 'pending' : info?.canAppeal ? 'open' : 'closed');
    });
    return () => {
      active = false;
    };
  }, [biographyId, show, status]);

  if (!show) return null;

  async function post(path: string, body: Record<string, string>, onDone?: () => void) {
    setBusy(true);
    setNote('');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error('no_session');
      const res = await fetch(path, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('failed');
      setNote(copy.sent);
      onDone?.();
    } catch {
      setNote(copy.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="shrink-0 notice-bar tone-warning px-4 py-3">
      <div className="max-w-5xl mx-auto space-y-2">
        <p className="text-sm">{copy.hidden}</p>
        {status === 'revision_requested' && (
          <Button size="sm" disabled={busy} onClick={async () => {
            await onBeforeResubmit?.();
            await post('/api/moderation/resubmit', { biographyId }, onResubmitted);
          }}>
            {copy.resubmit}
          </Button>
        )}
        {appeal === 'pending' && <p className="text-sm">{copy.pending}</p>}
        {appeal === 'open' && (
          <>
            <Textarea
              aria-label={copy.reason}
              placeholder={copy.reason}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={2}
            />
            <Button
              size="sm"
              variant="outline"
              disabled={busy || !reason.trim()}
              onClick={() =>
                post('/api/moderation/appeal', { biographyId, reason: reason.trim() }, () => setAppeal('pending'))
              }
            >
              {copy.appeal}
            </Button>
          </>
        )}
        {note && <p role="status" className="text-xs text-muted-foreground">{note}</p>}
      </div>
    </div>
  );
}
