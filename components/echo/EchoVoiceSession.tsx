'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Mic, RotateCw, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { IconHint } from '@/components/ui/icon-hint';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { cn } from '@/lib/utils';
import { echoOrbStateFromMic } from '@/lib/echo/echo-playback';
import {
  ECHO_MAX_RECORDING_SECONDS,
  ECHO_PART_MIN_SECONDS,
  ECHO_RECORDING_BITS_PER_SECOND,
  echoPartShouldSplit,
  echoRecordingLimitReached,
} from '@/lib/echo/recording-limits';
import { useWorkInProgress } from '@/lib/work-in-progress';
import { createPauseDetector } from '@/lib/echo/pause-detector';
import {
  createRecordingWriter,
  deleteRecording,
  saveRecordingText,
  setRecordingBusy,
  type RecordingWriter,
} from '@/lib/echo/recording-store';
import { keepScreenAwake } from '@/lib/echo/screen-wake-lock';
import { transcriptionErrorText } from '@/lib/echo/voice-notice';
import { transcribePart, transcribeParts, type RecordingPart } from '@/lib/echo/transcribe-parts';
import { EchoTranscriptionError } from '@/lib/echo/whisper-stt';
import type { EchoOrbState } from './EchoOrb';

export type EchoVoiceNotice = { kind: 'error' | 'info'; text: string };

/** Sotto questa durata una registrazione muta è un tocco per sbaglio: non si conserva. */
const ACCIDENTAL_TAP_SECONDS = 10;

interface EchoVoiceSessionProps {
  /** Con entrambi, la registrazione si salva sul telefono mentre si parla. */
  userId?: string;
  biographyId?: string;
  /** Lingua del testo della biografia (BCP 47); assente = la riconosce Whisper. */
  speechLanguage?: string | null;
  accessToken?: string;
  disabled?: boolean;
  onTranscript: (text: string) => void;
  onOrbStateChange?: (state: EchoOrbState) => void;
  /** Secondi trascorsi mentre si registra, `null` quando non si registra. */
  onRecordingElapsed?: (seconds: number | null) => void;
  /** Errori e avvisi già tradotti, da mostrare all'utente. */
  onNotice?: (notice: EchoVoiceNotice | null) => void;
  className?: string;
}

function isMediaRecorderSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return !!(window.MediaRecorder && navigator.mediaDevices?.getUserMedia);
}

export function EchoVoiceSession({
  userId,
  biographyId,
  speechLanguage,
  accessToken,
  disabled,
  onTranscript,
  onOrbStateChange,
  onRecordingElapsed,
  onNotice,
  className,
}: EchoVoiceSessionProps) {
  const { t } = useTranslation();
  const [phase, setPhase] = useState<'idle' | 'recording' | 'transcribing'>('idle');
  const [supported, setSupported] = useState(false);
  /** Registrazione la cui trascrizione è fallita: resta qui per riprovare. */
  const [failedParts, setFailedParts] = useState<RecordingPart[] | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const limitHitRef = useRef(false);
  const releaseScreenRef = useRef<(() => void) | null>(null);
  const unmountedRef = useRef(false);
  // In un racconto lungo l'accesso si rinnova: serve sempre quello del momento.
  const accessTokenRef = useRef(accessToken);
  accessTokenRef.current = accessToken;

  useEffect(() => {
    setSupported(isMediaRecorderSupported());
  }, []);

  useWorkInProgress(phase !== 'idle');

  useEffect(() => {
    onOrbStateChange?.(echoOrbStateFromMic(phase));
  }, [phase, onOrbStateChange]);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      clearTimer();
      releaseScreenRef.current?.();
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== 'inactive') recorder.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, [clearTimer]);

  const partOptions = useCallback(
    (savedId: string | null) => ({
      speechLanguage,
      getAccessToken: () => accessTokenRef.current,
      beforePart: async () => {
        if (savedId) await setRecordingBusy(savedId, true);
      },
      onPartText: async (part: RecordingPart) => {
        if (savedId) await saveRecordingText(savedId, part.index, part.text ?? '');
      },
    }),
    [speechLanguage]
  );

  const transcribe = useCallback(
    async (parts: RecordingPart[], savedId: string | null, seconds: number) => {
      setPhase('transcribing');
      try {
        const text = await transcribeParts(parts, partOptions(savedId));
        setFailedParts(null);
        onTranscript(text);
        if (savedId) void deleteRecording(savedId).catch(() => {});
      } catch (err) {
        const code = err instanceof EchoTranscriptionError ? err.code : 'server';
        if (savedId) {
          // La copia sul telefono ricompare in EchoSavedRecordings, con «riprova».
          const discard = code === 'empty' && seconds < ACCIDENTAL_TAP_SECONDS;
          void (discard ? deleteRecording(savedId) : setRecordingBusy(savedId, false)).catch(
            () => {}
          );
        } else {
          setFailedParts(code === 'empty' || code === 'too_large' ? null : parts);
        }
        onNotice?.({ kind: 'error', text: transcriptionErrorText(err, t.echo) });
      } finally {
        setPhase('idle');
      }
    },
    [onNotice, onTranscript, partOptions, t]
  );

  const stopRecording = useCallback(() => {
    clearTimer();
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
    mediaRecorderRef.current = null;
  }, [clearTimer]);

  const startRecording = useCallback(async () => {
    if (!accessToken || disabled || phase !== 'idle') return;

    onNotice?.(null);
    setFailedParts(null);

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      onNotice?.({ kind: 'error', text: t.echo.voiceErrorPermission });
      return;
    }

    streamRef.current = stream;
    limitHitRef.current = false;

    // Formato chiesto per nome: Safari dichiara il proprio solo a registrazione avviata,
    // troppo tardi per etichettare la copia sul telefono.
    const mimeType =
      ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((type) =>
        MediaRecorder.isTypeSupported(type)
      ) ?? '';

    const newRecorder = () =>
      new MediaRecorder(stream, {
        ...(mimeType ? { mimeType } : {}),
        audioBitsPerSecond: ECHO_RECORDING_BITS_PER_SECOND,
      });
    const firstRecorder = newRecorder();
    const recordedType = firstRecorder.mimeType || mimeType || 'audio/webm';

    const startedAt = Date.now();
    const elapsedSeconds = () => (Date.now() - startedAt) / 1000;
    const writer: RecordingWriter | null =
      userId && biographyId
        ? createRecordingWriter({ userId, biographyId, mimeType: recordedType })
        : null;
    const pauses = createPauseDetector(stream);
    const parts: RecordingPart[] = [];
    let current: { recorder: MediaRecorder; startedAt: number; continues: boolean };
    /** Trascrizioni già partite mentre si continua a parlare, una alla volta. */
    let earlier: Promise<void> = Promise.resolve();

    // Prima che l'app vada in secondo piano si mette al sicuro anche l'ultimo pezzo.
    const flushWhenHidden = () => {
      if (document.visibilityState === 'hidden' && current.recorder.state === 'recording') {
        current.recorder.requestData();
      }
    };

    const finish = async () => {
      const seconds = elapsedSeconds();
      clearTimer();
      pauses.close();
      document.removeEventListener('visibilitychange', flushWhenHidden);
      releaseScreenRef.current?.();
      releaseScreenRef.current = null;
      onRecordingElapsed?.(null);
      stream.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      mediaRecorderRef.current = null;

      const savedId = writer && (await writer.flush()) ? writer.id : null;
      if (unmountedRef.current) {
        // Pagina lasciata a metà racconto: lo si ritrova alla prossima apertura.
        if (savedId) void setRecordingBusy(savedId, false).catch(() => {});
        return;
      }
      if (!parts.length) {
        setPhase('idle');
        return;
      }
      if (limitHitRef.current) {
        onNotice?.({
          kind: 'info',
          text: t.echo.recordingLimitReached.replace(
            '{minutes}',
            String(Math.round(ECHO_MAX_RECORDING_SECONDS / 60))
          ),
        });
      }
      setPhase('transcribing');
      if (savedId) await setRecordingBusy(savedId, true).catch(() => {});
      await earlier;
      void transcribe(parts, savedId, seconds);
    };

    /** Ogni parte ha il suo registratore: così è un file completo, apribile da solo. */
    const openPart = (recorder: MediaRecorder, index: number) => {
      const opened = { recorder, startedAt: Date.now(), continues: false };
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (!e.data.size) return;
        const tooShort = (Date.now() - opened.startedAt) / 1000 < ECHO_PART_MIN_SECONDS;
        if (index > 0 && !chunks.length && tooShort) return;
        chunks.push(e.data);
        writer?.append(e.data, elapsedSeconds(), index);
      };
      recorder.onstop = () => {
        if (chunks.length) {
          const part: RecordingPart = { index, blob: new Blob(chunks, { type: recordedType }) };
          parts.push(part);
          if (opened.continues) {
            earlier = earlier.then(async () => {
              if (unmountedRef.current) return;
              // Se fallisce si riprova alla fine del racconto, senza disturbare chi parla.
              await transcribePart(part, partOptions(writer?.id ?? null)).catch(() => {});
            });
          }
        }
        if (!opened.continues) void finish();
      };
      recorder.start(1000);
      current = opened;
      mediaRecorderRef.current = recorder;
    };

    const splitPart = () => {
      const closing = current;
      const next = newRecorder();
      closing.continues = true;
      closing.recorder.stop();
      try {
        openPart(next, partCount);
        partCount += 1;
      } catch {
        // Il browser non riparte: si chiude qui e si invia quello che c'è.
        closing.continues = false;
      }
    };
    let partCount = 1;

    // Microfono scollegato o permesso revocato: si invia quello che c'è.
    stream.getAudioTracks().forEach((track) => {
      track.onended = () => stopRecording();
    });

    openPart(firstRecorder, 0);
    document.addEventListener('visibilitychange', flushWhenHidden);
    releaseScreenRef.current = keepScreenAwake();
    onRecordingElapsed?.(0);
    // Si misura con l'orologio, non contando i tick: una scheda in secondo piano
    // rallenta i timer ma non deve allungare i limiti.
    timerRef.current = setInterval(() => {
      const elapsed = elapsedSeconds();
      onRecordingElapsed?.(elapsed);
      const isPause = pauses.isPause();
      if (echoRecordingLimitReached(elapsed)) {
        limitHitRef.current = true;
        stopRecording();
      } else if (echoPartShouldSplit((Date.now() - current.startedAt) / 1000, isPause)) {
        splitPart();
      }
    }, 250);

    setPhase('recording');
  }, [
    accessToken,
    biographyId,
    clearTimer,
    disabled,
    onNotice,
    onRecordingElapsed,
    partOptions,
    phase,
    stopRecording,
    t,
    transcribe,
    userId,
  ]);

  const toggle = () => {
    if (phase === 'recording') stopRecording();
    else if (phase === 'idle') void startRecording();
  };

  const recording = phase === 'recording';
  const micDisabled = disabled || !supported || !accessToken || phase === 'transcribing';

  return (
    <>
      <IconHint label={recording ? t.echo.recordingStopSend : t.echo.microphone}>
        <Button
          type="button"
          variant={recording ? 'destructive' : 'outline'}
          size="icon"
          className={cn(
            'rounded-full h-11 w-11 shrink-0',
            recording && 'animate-pulse ring-4 ring-destructive/30',
            className
          )}
          disabled={micDisabled}
          onClick={toggle}
          aria-pressed={recording}
          aria-label={recording ? t.echo.recordingStopSend : t.echo.microphone}
          title={
            !supported
              ? 'Voice input needs a modern browser with microphone support'
              : !accessToken
                ? 'Sign in to use voice'
                : recording
                  ? t.echo.recordingStopSend
                  : phase === 'transcribing'
                    ? t.voice.transcribing
                    : t.echo.microphone
          }
        >
          {phase === 'transcribing' ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : recording ? (
            <Square className="h-4 w-4 fill-current" />
          ) : (
            <Mic className="h-5 w-5" />
          )}
        </Button>
      </IconHint>
      {failedParts && phase === 'idle' && (
        <IconHint label={t.echo.voiceRetryTranscription}>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className={cn('rounded-full h-11 w-11 shrink-0', className)}
            disabled={disabled || !accessToken}
            aria-label={t.echo.voiceRetryTranscription}
            onClick={() => {
              onNotice?.(null);
              void transcribe(failedParts, null, 0);
            }}
          >
            <RotateCw className="h-4 w-4" />
          </Button>
        </IconHint>
      )}
    </>
  );
}

export { stopEchoSpeech, speakEchoReply, isEchoTtsAvailable } from '@/lib/echo/echo-playback';
