'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { deliverRecording, type Delivery } from '@/lib/echo/deliver-recording';
import { formatEchoClock } from '@/lib/echo/recording-limits';
import {
  RECORDINGS_CHANGED_EVENT,
  deleteRecording,
  isSilentRecording,
  listRecoverable,
  loadRecordingParts,
  type StoredRecording,
} from '@/lib/echo/recording-store';
import { transcriptionErrorText } from '@/lib/echo/voice-notice';
import { LEFT_PAGE } from '@/lib/echo/whisper-stt';
import { useWorkInProgress } from '@/lib/work-in-progress';
import type { EchoVoiceNotice } from './EchoVoiceSession';

interface EchoSavedRecordingsProps {
  userId: string;
  biographyId: string;
  accessToken?: string;
  speechLanguage?: string | null;
  disabled?: boolean;
  /** Quali mostrare; assente = tutti quelli della biografia. */
  accepts?: (recording: StoredRecording) => boolean;
  /** Riparte da sola quando torna la rete. */
  autoResume?: boolean;
  /** Con `false` la copia resta dov'è. */
  onTranscript: (text: string, recording: StoredRecording) => Delivery;
  onNotice: (notice: EchoVoiceNotice | null) => void;
}

/** Racconti rimasti sul telefono senza trascrizione: si riprendono con un tocco. */
export function EchoSavedRecordings({
  userId,
  biographyId,
  accessToken,
  speechLanguage,
  disabled,
  accepts,
  autoResume = true,
  onTranscript,
  onNotice,
}: EchoSavedRecordingsProps) {
  const { t, language } = useTranslation();
  const [recordings, setRecordings] = useState<StoredRecording[]>([]);
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const workingRef = useRef<AbortController | null>(null);
  const accessTokenRef = useRef(accessToken);
  accessTokenRef.current = accessToken;

  useWorkInProgress(workingId !== null);
  useEffect(() => () => workingRef.current?.abort(LEFT_PAGE), []);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = async () => {
      clearTimeout(timer);
      try {
        const found = await listRecoverable(userId, biographyId);
        if (!active) return;
        setRecordings(found.recordings);
        if (found.recheckInMs !== null) timer = setTimeout(refresh, found.recheckInMs);
      } catch {
        /* memoria locale non disponibile: niente da riprendere */
      }
    };
    void refresh();
    window.addEventListener(RECORDINGS_CHANGED_EVENT, refresh);
    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener(RECORDINGS_CHANGED_EVENT, refresh);
    };
  }, [userId, biographyId]);

  const transcribe = useCallback(
    async (recording: StoredRecording) => {
      if (!accessToken || disabled || workingRef.current) return;
      const controller = new AbortController();
      workingRef.current = controller;
      setWorkingId(recording.id);
      onNotice(null);
      try {
        const saved = await loadRecordingParts(recording);
        await deliverRecording({
          // Chi riprova una registrazione risultata muta vuole che si ascolti di nuovo.
          parts: isSilentRecording(recording) ? saved.map(({ index, blob }) => ({ index, blob })) : saved,
          savedId: recording.id,
          speechLanguage,
          paragraphs: recording.fileName !== undefined,
          getAccessToken: () => accessTokenRef.current,
          signal: controller.signal,
          onText: (text) => onTranscript(text, recording),
        });
      } catch (err) {
        // Chi è già passato ad altro non deve leggere un errore che non riguarda ciò che fa.
        const text = controller.signal.aborted ? null : transcriptionErrorText(err, t);
        if (text) onNotice({ kind: 'error', text });
      } finally {
        workingRef.current = null;
        setWorkingId(null);
      }
    },
    [accessToken, disabled, onNotice, onTranscript, speechLanguage, t]
  );

  const shown = accepts ? recordings.filter(accepts) : recordings;
  // Appena torna la rete si riparte da soli, dal racconto più vecchio. Una correzione no:
  // cambierebbe schermata a chi sta facendo altro.
  const next = autoResume
    ? shown.find((recording) => !recording.context?.block && !isSilentRecording(recording))
    : undefined;
  useEffect(() => {
    if (!next) return;
    const onOnline = () => void transcribe(next);
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [next, transcribe]);

  if (!shown.length) return null;

  return (
    <div className="space-y-2" data-testid="echo-saved-recordings">
      {shown.map((recording) => {
        const working = workingId === recording.id;
        const confirming = confirmDeleteId === recording.id;
        const when = new Date(recording.startedAt).toLocaleString(language, {
          day: 'numeric',
          month: 'long',
          hour: '2-digit',
          minute: '2-digit',
        });
        return (
          <div
            key={recording.id}
            role="group"
            aria-label={t.echo.savedRecordingTitle}
            className="rounded-lg border border-border bg-card p-3 space-y-2"
          >
            <p className="text-base text-foreground">{t.echo.savedRecordingTitle}</p>
            <p className="text-sm text-muted-foreground">
              {confirming
                ? t.echo.savedRecordingDeleteConfirm
                : (recording.fileName ? t.echo.savedImportDetail : t.echo.savedRecordingDetail)
                    .replace('{when}', when)
                    .replace('{length}', formatEchoClock(recording.seconds))
                    .replace('{name}', () => recording.fileName ?? '')}
            </p>
            <div className="flex flex-wrap gap-2">
              {confirming ? (
                <>
                  <Button
                    type="button"
                    className="h-11"
                    onClick={() => setConfirmDeleteId(null)}
                  >
                    {t.echo.savedRecordingKeep}
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    className="h-11"
                    onClick={() => {
                      setConfirmDeleteId(null);
                      void deleteRecording(recording.id).catch(() => {});
                    }}
                  >
                    {t.echo.savedRecordingDelete}
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    type="button"
                    className="h-11"
                    disabled={disabled || !accessToken || workingId !== null}
                    onClick={() => void transcribe(recording)}
                  >
                    {working && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {working ? t.voice.transcribing : t.echo.voiceRetryTranscription}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-11"
                    disabled={working}
                    onClick={() => setConfirmDeleteId(recording.id)}
                  >
                    {t.echo.savedRecordingDelete}
                  </Button>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
