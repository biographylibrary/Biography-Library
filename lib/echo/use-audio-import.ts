'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ImportAudioError, importAudioFile, type ImportStep } from '@/lib/echo/import-audio';
import { deleteRecording, saveRecordingText, setRecordingBusy } from '@/lib/echo/recording-store';
import { keepScreenAwake } from '@/lib/echo/screen-wake-lock';
import { transcribeParts } from '@/lib/echo/transcribe-parts';
import { transcriptionErrorText } from '@/lib/echo/voice-notice';
import { EchoTranscriptionError } from '@/lib/echo/whisper-stt';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { useWorkInProgress } from '@/lib/work-in-progress';

interface AudioImportOptions {
  userId?: string;
  biographyId: string;
  /** Lingua del testo della biografia (BCP 47); assente = la riconosce Whisper. */
  speechLanguage?: string | null;
  accessToken?: string;
  onText: (text: string, fileName: string) => void;
  onError: (text: string) => void;
}

/** Chi lascia la pagina non ha annullato: le parti già arrivate si ritrovano al ritorno. */
const LEFT = 'left';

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
  useEffect(() => () => controllerRef.current?.abort(LEFT), []);

  const start = async (file: File) => {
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
      const imported = await importAudioFile(file, { userId, biographyId, getAccessToken, onStep: show, signal });
      savedId = imported.savedId;
      const id = savedId;
      const { parts } = imported;
      const text = await transcribeParts(parts, {
        speechLanguage,
        paragraphs: true,
        // Senza accesso la trascrizione si ferma: è così che un annullamento non consuma altre parti.
        getAccessToken: () => (signal.aborted ? undefined : getAccessToken()),
        beforePart: async () => {
          show({ step: 'writing', done: parts.filter((p) => p.text !== undefined).length, total: parts.length });
          if (id) await setRecordingBusy(id, true).catch(() => {});
        },
        onPartText: async (part) => {
          if (id) await saveRecordingText(id, part.index, part.text ?? '');
        },
      });
      if (signal.aborted) throw new ImportAudioError('cancelled');
      onText(text, file.name);
      if (id) void deleteRecording(id).catch(() => {});
    } catch (err) {
      const cancelled = signal.aborted;
      const empty = err instanceof EchoTranscriptionError && err.code === 'empty';
      if (savedId) {
        // Chi annulla ha ancora il suo file; se invece manca la rete, le parti pronte restano qui.
        void ((cancelled && signal.reason !== LEFT) || empty ? deleteRecording(savedId) : setRecordingBusy(savedId, false)).catch(() => {});
      }
      if (!cancelled) {
        onError(
          err instanceof ImportAudioError
            ? t.audioImport.errors[err.code === 'cancelled' ? 'failed' : err.code]
            : savedId || empty
              ? transcriptionErrorText(err, t.echo)
              : t.audioImport.errors.failed
        );
      }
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
