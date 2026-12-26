'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ImportAudioError, importAudioFile, type ImportStep } from '@/lib/echo/import-audio';
import { deliverRecording, type Delivery } from '@/lib/echo/deliver-recording';
import { keepScreenAwake } from '@/lib/echo/screen-wake-lock';
import { transcriptionErrorText } from '@/lib/echo/voice-notice';
import { EchoTranscriptionError, LEFT_PAGE } from '@/lib/echo/whisper-stt';
import type { StoryContext } from '@/lib/story/draft';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { useWorkInProgress } from '@/lib/work-in-progress';

interface AudioImportOptions {
  userId?: string;
  biographyId: string;
  /** Lingua del testo della biografia (BCP 47); assente = la riconosce Whisper. */
  speechLanguage?: string | null;
  accessToken?: string;
  onText: (text: string, fileName: string, context?: StoryContext) => Delivery;
  onError: (text: string) => void;
}

type Step = ImportStep | { step: 'writing'; done: number; total: number };

/** Un file registrato fuori dall'app diventa testo. La grafica è di chi lo usa. */
export function useAudioImport({
  userId,
  biographyId,
  speechLanguage,
  accessToken,
  onText,
  onError,
}: AudioImportOptions) {
  const { t } = useTranslation();
  const [step, setStep] = useState<Step | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const accessTokenRef = useRef(accessToken);
  accessTokenRef.current = accessToken;

  useWorkInProgress(step !== null);

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setStep(null);
  }, []);
  // Chi lascia la pagina non ha annullato: le parti già arrivate si ritrovano al ritorno.
  useEffect(() => () => controllerRef.current?.abort(LEFT_PAGE), []);

  const start = async (file: File, context?: StoryContext) => {
    if (controllerRef.current || !userId) return;
    const controller = new AbortController();
    controllerRef.current = controller;
    const { signal } = controller;
    const show = (next: Step | null) => {
      if (!signal.aborted) setStep(next);
    };
    const release = keepScreenAwake();
    const getAccessToken = () => accessTokenRef.current;
    let savedId: string | null = null;
    show({ step: 'sending', percent: 0 });
    try {
      const imported = await importAudioFile(file, {
        userId,
        biographyId,
        context,
        getAccessToken,
        onStep: show,
        signal,
      });
      savedId = imported.savedId;
      await deliverRecording({
        parts: imported.parts,
        savedId,
        speechLanguage,
        paragraphs: true,
        getAccessToken,
        signal,
        onProgress: (done, total) => show({ step: 'writing', done, total }),
        onText: (text) => onText(text, file.name, context),
        // Chi annulla ha ancora il suo file; se invece manca la rete, le parti pronte restano qui.
        discardOn: () => true,
      });
    } catch (err) {
      if (signal.aborted) return;
      const empty = err instanceof EchoTranscriptionError && err.code === 'empty';
      onError(
        (err instanceof ImportAudioError
          ? err.code !== 'cancelled' && t.audioImport.errors[err.code]
          : // «Conservata, premi riprova» vale solo se la copia c'è.
            (savedId || empty) && transcriptionErrorText(err, t)) || t.audioImport.errors.failed
      );
    } finally {
      release();
      if (controllerRef.current === controller) controllerRef.current = null;
      show(null);
    }
  };

  const copy = t.audioImport;
  return {
    busy: step !== null,
    /** A che punto si è, già tradotto. */
    status:
      step === null
        ? null
        : step.step === 'sending'
          ? copy.sending.replace('{percent}', String(step.percent))
          : step.step === 'preparing'
            ? copy.preparing
            : step.total > 1
              ? copy.writingPart
                  .replace('{n}', String(Math.min(step.done + 1, step.total)))
                  .replace('{total}', String(step.total))
              : copy.writing,
    start,
    cancel,
  };
}
