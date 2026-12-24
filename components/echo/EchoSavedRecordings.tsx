'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { formatEchoClock } from '@/lib/echo/recording-limits';
import {
  RECORDINGS_CHANGED_EVENT,
  deleteRecording,
  listRecoverable,
  loadRecordingParts,
  saveRecordingText,
  setRecordingBusy,
  type StoredRecording,
} from '@/lib/echo/recording-store';
import { transcriptionErrorText } from '@/lib/echo/voice-notice';
import { transcribeParts } from '@/lib/echo/transcribe-parts';
import type { EchoVoiceNotice } from './EchoVoiceSession';

interface EchoSavedRecordingsProps {
  userId: string;
  biographyId: string;
  accessToken?: string;
  speechLanguage?: string | null;
  disabled?: boolean;
  onTranscript: (text: string) => void;
  onNotice: (notice: EchoVoiceNotice | null) => void;
}

/** Racconti rimasti sul telefono senza trascrizione: si riprendono con un tocco. */
export function EchoSavedRecordings({
  userId,
  biographyId,
  accessToken,
  speechLanguage,
  disabled,
  onTranscript,
  onNotice,
}: EchoSavedRecordingsProps) {
  const { t, language } = useTranslation();
  const [recordings, setRecordings] = useState<StoredRecording[]>([]);
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const workingRef = useRef(false);
  const accessTokenRef = useRef(accessToken);
  accessTokenRef.current = accessToken;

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
      workingRef.current = true;
      setWorkingId(recording.id);
      onNotice(null);
      try {
        await setRecordingBusy(recording.id, true);
        const text = await transcribeParts(await loadRecordingParts(recording), {
          speechLanguage,
          getAccessToken: () => accessTokenRef.current,
          beforePart: () => setRecordingBusy(recording.id, true),
          onPartText: (part) => saveRecordingText(recording.id, part.index, part.text ?? ''),
        });
        onTranscript(text);
        await deleteRecording(recording.id);
      } catch (err) {
        onNotice({ kind: 'error', text: transcriptionErrorText(err, t.echo) });
        await setRecordingBusy(recording.id, false).catch(() => {});
      } finally {
        workingRef.current = false;
        setWorkingId(null);
      }
    },
    [accessToken, disabled, onNotice, onTranscript, speechLanguage, t]
  );

  // Appena torna la rete si riparte da soli, dal racconto più vecchio.
  const next = recordings[0];
  useEffect(() => {
    if (!next) return;
    const onOnline = () => void transcribe(next);
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [next, transcribe]);

  if (!recordings.length) return null;

  return (
    <div className="space-y-2" data-testid="echo-saved-recordings">
      {recordings.map((recording) => {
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
                : t.echo.savedRecordingDetail
                    .replace('{when}', when)
                    .replace('{length}', formatEchoClock(recording.seconds))}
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
