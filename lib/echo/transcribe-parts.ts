import { abortableWait } from '@/lib/echo/abortable-wait';
import { EchoTranscriptionError, transcribeAudioWithWhisper } from '@/lib/echo/whisper-stt';

/** Un pezzo di racconto, apribile da solo. `text` c'è solo se è già stato trascritto. */
export interface RecordingPart {
  index: number;
  blob: Blob;
  text?: string;
}

export interface TranscribeOptions {
  speechLanguage?: string | null;
  /** Letto a ogni parte: in un racconto lungo l'accesso si rinnova a metà. */
  getAccessToken: () => string | undefined;
  /** Un file lungo è un muro di testo: si va a capo dove una parte finisce con una frase. */
  paragraphs?: boolean;
  onPartText?: (part: RecordingPart) => Promise<void>;
  /** Parti già pronte, prima di cominciarne un'altra. */
  onProgress?: (done: number, total: number) => void;
  signal?: AbortSignal;
}

/** Il limite al minuto è del server: le parti di un racconto lungo aspettano il loro turno. */
const BURST_WAIT_MS = 20_000;
const BURST_WAITS = 5;

/** Trascrive una parte e ne annota il testo. Una parte muta vale testo vuoto, non un errore. */
export async function transcribePart(part: RecordingPart, options: TranscribeOptions): Promise<void> {
  if (part.text !== undefined) return;
  const token = options.getAccessToken();
  if (!token) throw new EchoTranscriptionError('Session expired', 'unauthorized');
  try {
    part.text = await transcribeAudioWithWhisper(part.blob, options.speechLanguage, token, options.signal);
  } catch (err) {
    if (!(err instanceof EchoTranscriptionError) || err.code !== 'empty') throw err;
    part.text = '';
  }
  await options.onPartText?.(part).catch(() => {});
}

async function transcribeInTurn(part: RecordingPart, options: TranscribeOptions): Promise<void> {
  for (let waits = 0; ; waits += 1) {
    if (options.signal?.aborted) throw new EchoTranscriptionError('Interrupted', 'cancelled');
    try {
      return await transcribePart(part, options);
    } catch (err) {
      const burst = err instanceof EchoTranscriptionError && err.code === 'limit_burst';
      if (!burst || waits >= BURST_WAITS) throw err;
      await abortableWait(BURST_WAIT_MS, options.signal);
    }
  }
}

/**
 * Un solo testo da tutte le parti, in ordine. Si ferma al primo errore: le parti
 * già trascritte tengono il loro testo e al nuovo tentativo non si rimandano.
 */
export async function transcribeParts(
  parts: RecordingPart[],
  options: TranscribeOptions
): Promise<string> {
  const ordered = [...parts].sort((a, b) => a.index - b.index);
  for (const part of ordered) {
    options.onProgress?.(ordered.filter((p) => p.text !== undefined).length, ordered.length);
    await (ordered.length > 1 ? transcribeInTurn : transcribePart)(part, options);
  }
  const text = ordered
    .map((part) => part.text)
    .filter(Boolean)
    .reduce<string>((all, next) => {
      if (!all) return next ?? '';
      const newParagraph = options.paragraphs && /[.!?…»”"]$/.test(all);
      return `${all}${newParagraph ? '\n\n' : ' '}${next}`;
    }, '');
  if (!text) throw new EchoTranscriptionError('No speech detected', 'empty');
  return text;
}
