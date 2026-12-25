'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from '@/lib/i18n/i18n-context';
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
import { offerVoiceClip } from '@/lib/client/voice-clips';
import { transcribePart, transcribeParts, type RecordingPart } from '@/lib/echo/transcribe-parts';
import { EchoTranscriptionError } from '@/lib/echo/whisper-stt';

export type EchoVoiceNotice = { kind: 'error' | 'info'; text: string };

/** Sotto questa durata una registrazione muta è un tocco per sbaglio: non si conserva. */
const ACCIDENTAL_TAP_SECONDS = 10;

export interface VoiceRecorderOptions {
  /** Con entrambi, la registrazione si salva sul telefono mentre si parla. */
  userId?: string;
  biographyId?: string;
  /** Lingua del testo della biografia (BCP 47); assente = la riconosce Whisper. */
  speechLanguage?: string | null;
  accessToken?: string;
  disabled?: boolean;
  onTranscript: (text: string) => void;
  /** Secondi trascorsi mentre si registra, `null` quando non si registra. */
  onRecordingElapsed?: (seconds: number | null) => void;
  /** Errori e avvisi già tradotti, da mostrare all'utente. */
  onNotice?: (notice: EchoVoiceNotice | null) => void;
}

function isMediaRecorderSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return !!(window.MediaRecorder && navigator.mediaDevices?.getUserMedia);
}

/** Registra, mette al sicuro sul telefono, divide e trascrive. La grafica è di chi lo usa. */
export function useVoiceRecorder({
  userId,
  biographyId,
  speechLanguage,
  accessToken,
  disabled,
  onTranscript,
  onRecordingElapsed,
  onNotice,
}: VoiceRecorderOptions) {
  const { t } = useTranslation();
  const [phase, setPhase] = useState<'idle' | 'recording' | 'transcribing'>('idle');
  const [supported, setSupported] = useState(false);
  /** Registrazione la cui trascrizione è fallita: resta qui per riprovare. */
  const [failedParts, setFailedParts] = useState<RecordingPart[] | null>(null);
  const [paused, setPaused] = useState(false);
  /** Ora in cui è iniziata la pausa in corso, e tempo già passato in pausa. */
  const pauseRef = useRef({ since: null as number | null, total: 0 });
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
        void offerVoiceClip({
          userId,
          accessToken: accessTokenRef.current,
          recording: parts[0].blob,
          seconds,
        });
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
    [onNotice, onTranscript, partOptions, t, userId]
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

    pauseRef.current = { since: null, total: 0 };
    setPaused(false);
    /** Orologio del racconto: si ferma durante le pause. */
    const now = () => (pauseRef.current.since ?? Date.now()) - pauseRef.current.total;
    const startedAt = now();
    const elapsedSeconds = () => (now() - startedAt) / 1000;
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
      setPaused(false);
      setPhase('transcribing');
      if (savedId) await setRecordingBusy(savedId, true).catch(() => {});
      await earlier;
      void transcribe(parts, savedId, seconds);
    };

    /** Ogni parte ha il suo registratore: così è un file completo, apribile da solo. */
    const openPart = (recorder: MediaRecorder, index: number) => {
      const opened = { recorder, startedAt: now(), continues: false };
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (!e.data.size) return;
        const tooShort = (now() - opened.startedAt) / 1000 < ECHO_PART_MIN_SECONDS;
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
      if (pauseRef.current.since !== null) return;
      const elapsed = elapsedSeconds();
      onRecordingElapsed?.(elapsed);
      const isPause = pauses.isPause();
      if (echoRecordingLimitReached(elapsed)) {
        limitHitRef.current = true;
        stopRecording();
      } else if (echoPartShouldSplit((now() - current.startedAt) / 1000, isPause)) {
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

  const togglePause = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;
    const { since, total } = pauseRef.current;
    if (since === null) {
      if (recorder.state !== 'recording') return;
      recorder.pause();
      pauseRef.current = { since: Date.now(), total };
      setPaused(true);
    } else {
      pauseRef.current = { since: null, total: total + Date.now() - since };
      recorder.resume();
      setPaused(false);
    }
  }, []);

  const retryFailed = () => {
    if (!failedParts || phase !== 'idle') return;
    onNotice?.(null);
    void transcribe(failedParts, null, 0);
  };

  return {
    phase,
    paused,
    supported,
    /** C'è un racconto non salvato sul telefono la cui trascrizione è fallita. */
    canRetry: failedParts !== null && phase === 'idle',
    start: startRecording,
    stop: stopRecording,
    togglePause,
    retryFailed,
  };
}
