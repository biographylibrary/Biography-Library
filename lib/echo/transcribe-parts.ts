import { EchoTranscriptionError, transcribeAudioWithWhisper } from '@/lib/echo/whisper-stt';

/** Un pezzo di racconto, apribile da solo. `text` c'è solo se è già stato trascritto. */
export interface RecordingPart {
  index: number;
  blob: Blob;
  text?: string;
}

interface TranscribeOptions {
  speechLanguage?: string | null;
  /** Letto a ogni parte: in un racconto lungo l'accesso si rinnova a metà. */
  getAccessToken: () => string | undefined;
  beforePart?: () => Promise<void>;
  /** Un file lungo è un muro di testo: si va a capo dove una parte finisce con una frase. */
  paragraphs?: boolean;
  onPartText?: (part: RecordingPart) => Promise<void>;
}

/** Trascrive una parte e ne annota il testo. Una parte muta vale testo vuoto, non un errore. */
export async function transcribePart(part: RecordingPart, options: TranscribeOptions): Promise<void> {
  if (part.text !== undefined) return;
  const token = options.getAccessToken();
  if (!token) throw new EchoTranscriptionError('Session expired', 'unauthorized');
  await options.beforePart?.().catch(() => {});
  try {
    part.text = await transcribeAudioWithWhisper(part.blob, options.speechLanguage, token);
  } catch (err) {
    if (!(err instanceof EchoTranscriptionError) || err.code !== 'empty') throw err;
    part.text = '';
  }
  if (part.text) await options.onPartText?.(part).catch(() => {});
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
  for (const part of ordered) await transcribePart(part, options);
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
