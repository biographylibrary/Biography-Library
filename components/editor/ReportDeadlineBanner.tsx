'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { fetchAuthorModerationStatus } from '@/lib/client/moderation-status';
import { postBiographyAction, type BiographyActionResponse } from '@/lib/editor/biography-api';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { publicationErrorMessage } from '@/lib/publication-errors';

export function ReportDeadlineBanner({
  biographyId,
  status,
  frozenNotice,
  onBeforeResubmit,
  onResubmitted,
}: {
  biographyId: string;
  status: string;
  /** Perché è bloccata: per una pausa dei 6 mesi non è una scelta dello staff. */
  frozenNotice?: string;
  /** Salva il testo aperto: si rimanda in revisione quello che si vede. */
  onBeforeResubmit?: () => Promise<unknown>;
  onResubmitted?: () => void;
}) {
  const { t } = useTranslation();
  const copy = t.editor.moderation;
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const show = status === 'revision_requested' || status === 'revision_overdue' || status === 'suspended_pending_verification' || status === 'removed';
  const [appeal, setAppeal] = useState<'open' | 'pending' | 'closed'>('closed');
  const [documentNeeded, setDocumentNeeded] = useState<boolean | null>(null);

  useEffect(() => {
    if (!show) return;
    let active = true;
    void fetchAuthorModerationStatus(biographyId).then((info) => {
      if (!active) return;
      setAppeal(info?.appealPending ? 'pending' : info?.canAppeal ? 'open' : 'closed');
      setDocumentNeeded(info?.documentNeeded ?? null);
    });
    return () => {
      active = false;
    };
  }, [biographyId, show, status]);

  if (!show) return null;

  const refusal = (response: BiographyActionResponse) =>
    publicationErrorMessage(response, t, {
      cover: t.toast.requestFailed,
      frozen: frozenNotice ?? t.admin.frozenBannerMessage,
    });

  async function send(action: () => Promise<BiographyActionResponse>, onAnswer: (response: BiographyActionResponse) => string) {
    setBusy(true);
    setNote('');
    try {
      setNote(onAnswer(await action()));
    } catch {
      setNote(t.toast.requestFailed);
    } finally {
      setBusy(false);
    }
  }

  const resubmit = () =>
    send(
      async () => {
        await onBeforeResubmit?.();
        return postBiographyAction('/api/moderation/resubmit', { biographyId });
      },
      (response) => {
        if (!response.ok) return refusal(response);
        onResubmitted?.();
        return copy.sent;
      }
    );

  const fileAppeal = () =>
    send(
      () => postBiographyAction('/api/moderation/appeal', { biographyId, reason: reason.trim() }),
      (response) => {
        // 409: il ricorso c'è già, magari inviato da un'altra finestra.
        if (response.ok || response.status === 409) {
          setAppeal('pending');
          return response.ok ? copy.sent : '';
        }
        if (response.error === 'appeal_window_closed') {
          setAppeal('closed');
          return copy.appealClosed;
        }
        return refusal(response);
      }
    );

  return (
    <div className="shrink-0 notice-bar tone-warning px-4 py-3">
      <div className="max-w-5xl mx-auto space-y-2">
        <p className="text-sm">{copy.hidden}</p>
        {status === 'suspended_pending_verification' && documentNeeded !== null && (
          <p className="text-sm">{documentNeeded ? copy.sendDocument : copy.underCheck}</p>
        )}
        {status === 'revision_requested' && (
          <Button
            size="sm"
            disabled={busy}
            onClick={() => void resubmit()}
          >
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
              onClick={() => void fileAppeal()}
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
