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
import { deliverRecording, rememberText, type Delivery } from '@/lib/echo/deliver-recording';
import {
  createRecordingWriter,
  setRecordingBusy,
  type RecordingWriter,
} from '@/lib/echo/recording-store';
import { keepScreenAwake } from '@/lib/echo/screen-wake-lock';
import { transcriptionErrorText } from '@/lib/echo/voice-notice';
import { offerVoiceClip } from '@/lib/client/voice-clips';
import { transcribePart, type RecordingPart } from '@/lib/echo/transcribe-parts';
import { EchoTranscriptionError, LEFT_PAGE } from '@/lib/echo/whisper-stt';
import type { StoryContext } from '@/lib/story/draft';

export type EchoVoiceNotice = { kind: 'error' | 'info'; text: string };

/** Sotto questa durata una registrazione muta è un tocco per sbaglio: non si conserva. */
const ACCIDENTAL_TAP_SECONDS = 10;

/** Ciò che accompagna un testo trascritto. */
export interface TranscriptOrigin {
  /** C'è ancora una copia sul telefono: se la consegna fallisce, il racconto si riprende da lì. */
  saved: boolean;
  context?: StoryContext;
}

interface Recording {
  parts: RecordingPart[];
  savedId: string | null;
  seconds: number;
  context?: StoryContext;
}

export interface VoiceRecorderOptions {
  /** Con entrambi, la registrazione si salva sul telefono mentre si parla. */
  userId?: string;
  biographyId?: string;
  /** Lingua del testo della biografia (BCP 47); assente = la riconosce Whisper. */
  speechLanguage?: string | null;
  accessToken?: string;
  disabled?: boolean;
  /** Con `false` la registrazione si conserva e si può riprovare. */
  onTranscript: (text: string, origin: TranscriptOrigin) => Delivery;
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
  /** Vero mentre si aspetta il permesso del microfono. */
  const [starting, setStarting] = useState(false);
  const startingRef = useRef(false);
  /** Registrazione senza copia sul telefono, non arrivata: resta qui per riprovare. */
  const [failed, setFailed] = useState<Recording | null>(null);
  /** Copia sul telefono di ciò che si sta trascrivendo: c'è, quindi si può rimandare. */
  const [canPostpone, setCanPostpone] = useState(false);
  const [paused, setPaused] = useState(false);
  /** Ora in cui è iniziata la pausa in corso, e tempo già passato in pausa. */
  const pauseRef = useRef({ since: null as number | null, total: 0 });
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const limitHitRef = useRef(false);
  const releaseScreenRef = useRef<(() => void) | null>(null);
  const unmountedRef = useRef(false);
  /** Interrompe le trascrizioni del racconto in corso. */
  const controllerRef = useRef<AbortController | null>(null);
  /** Falso se la copia sul telefono non è riuscita: allora chi lascia la pagina riceve lo stesso il testo. */
  const copyRef = useRef(true);
  // In un racconto lungo l'accesso si rinnova: serve sempre quello del momento.
  const accessTokenRef = useRef(accessToken);
  accessTokenRef.current = accessToken;
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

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
      if (copyRef.current) controllerRef.current?.abort(LEFT_PAGE);
      clearTimer();
      releaseScreenRef.current?.();
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== 'inactive') recorder.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, [clearTimer]);

  const transcribeOptions = useCallback(
    (controller: AbortController) => ({
      speechLanguage,
      getAccessToken: () => accessTokenRef.current,
      signal: controller.signal,
    }),
    [speechLanguage]
  );

  const deliver = useCallback(
    async (recording: Recording, controller: AbortController, earlier?: Promise<void>) => {
      const { parts, savedId, seconds, context } = recording;
      setPhase('transcribing');
      copyRef.current = savedId !== null;
      setCanPostpone(savedId !== null);
      try {
        const delivered = await deliverRecording({
          ...transcribeOptions(controller),
          parts,
          savedId,
          earlier,
          onText: (text) => {
            setCanPostpone(false);
            return onTranscriptRef.current(text, { saved: savedId !== null, context });
          },
          discardOn: (why) => why === 'empty' && seconds < ACCIDENTAL_TAP_SECONDS,
        });
        if (!delivered) {
          if (!savedId) setFailed(recording);
          return;
        }
        void offerVoiceClip({
          userId,
          accessToken: accessTokenRef.current,
          recording: parts[0].blob,
          seconds,
        });
      } catch (err) {
        // Con la copia sul telefono il racconto ricompare in EchoSavedRecordings, con «riprova».
        const code = err instanceof EchoTranscriptionError ? err.code : 'server';
        if (!savedId && code !== 'empty' && code !== 'too_large') setFailed(recording);
        const text = transcriptionErrorText(err, t);
        if (text) onNotice?.({ kind: 'error', text });
      } finally {
        setCanPostpone(false);
        setPhase('idle');
      }
    },
    [onNotice, t, transcribeOptions, userId]
  );

  const stopRecording = useCallback(() => {
    clearTimer();
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
    mediaRecorderRef.current = null;
  }, [clearTimer]);

  const startRecording = useCallback(async (context?: StoryContext) => {
    // Un secondo tocco mentre si aspetta il permesso aprirebbe un altro microfono, che nessuno chiude.
    if (!accessToken || disabled || phase !== 'idle' || startingRef.current) return;

    onNotice?.(null);
    setFailed(null);

    let stream: MediaStream;
    startingRef.current = true;
    setStarting(true);
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      onNotice?.({ kind: 'error', text: t.echo.voiceErrorPermission });
      return;
    } finally {
      startingRef.current = false;
      setStarting(false);
    }
    const closeMicrophone = () => stream.getTracks().forEach((track) => track.stop());
    // Pagina lasciata mentre si aspettava il permesso.
    if (unmountedRef.current) return closeMicrophone();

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
    const microphoneFailed = () => {
      closeMicrophone();
      streamRef.current = null;
      onNotice?.({ kind: 'error', text: t.echo.voiceErrorMicrophone });
    };
    let firstRecorder: MediaRecorder;
    try {
      firstRecorder = newRecorder();
    } catch {
      return microphoneFailed();
    }
    const recordedType = firstRecorder.mimeType || mimeType || 'audio/webm';

    pauseRef.current = { since: null, total: 0 };
    setPaused(false);
    /** Orologio del racconto: si ferma durante le pause. */
    const now = () => (pauseRef.current.since ?? Date.now()) - pauseRef.current.total;
    const startedAt = now();
    const elapsedSeconds = () => (now() - startedAt) / 1000;
    const writer: RecordingWriter | null =
      userId && biographyId
        ? createRecordingWriter({ userId, biographyId, mimeType: recordedType, context })
        : null;
    const pauses = createPauseDetector(stream);
    const controller = new AbortController();
    controllerRef.current = controller;
    copyRef.current = true;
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
      closeMicrophone();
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
      void deliver({ parts, savedId, seconds, context }, controller, earlier);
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
              if (controller.signal.aborted) return;
              // Se fallisce si riprova alla fine del racconto, senza disturbare chi parla.
              await transcribePart(part, {
                ...transcribeOptions(controller),
                onPartText: rememberText(writer?.id ?? null),
              }).catch(() => {});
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

    try {
      openPart(firstRecorder, 0);
    } catch {
      pauses.close();
      return microphoneFailed();
    }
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
    deliver,
    disabled,
    onNotice,
    onRecordingElapsed,
    phase,
    stopRecording,
    t,
    transcribeOptions,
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
    if (!failed || phase !== 'idle') return;
    onNotice?.(null);
    setFailed(null);
    controllerRef.current = new AbortController();
    void deliver(failed, controllerRef.current);
  };

  return {
    phase,
    starting,
    paused,
    supported,
    /** C'è un racconto non salvato sul telefono la cui trascrizione è fallita. */
    canRetry: failed !== null && phase === 'idle',
    start: startRecording,
    stop: stopRecording,
    togglePause,
    retryFailed,
    canPostpone,
    /** Lascia il racconto tra quelli salvati sul telefono, da riprendere dopo. */
    postpone: () => controllerRef.current?.abort(),
  };
}
