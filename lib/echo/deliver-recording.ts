import {
  deleteRecording,
  saveRecordingText,
  setRecordingBusy,
} from '@/lib/echo/recording-store';
import { transcribeParts, type RecordingPart, type TranscribeOptions } from '@/lib/echo/transcribe-parts';
import { EchoTranscriptionError, LEFT_PAGE } from '@/lib/echo/whisper-stt';

/** `false`: il testo non è arrivato a destinazione. Nessuna risposta vale riuscito. */
export type Delivery = void | boolean | Promise<void | boolean>;

interface DeliverOptions extends Omit<TranscribeOptions, 'onPartText'> {
  parts: RecordingPart[];
  /** Copia sul telefono; `null` se non c'è. */
  savedId: string | null;
  /** Trascrizioni partite mentre si parlava ancora: si aspettano. */
  earlier?: Promise<void>;
  onText: (text: string) => Delivery;
  /** Vero se in quel caso la copia non serve più. Chi non lo dice la conserva sempre. */
  discardOn?: (why: 'empty' | 'cancelled') => boolean;
}

/** Meno di quanto dura il segno «occupata»: finché si lavora, nessun altro la riprende. */
const KEEP_BUSY_MS = 30_000;

/** Annota il testo di una parte nella copia sul telefono, se c'è. */
export const rememberText = (savedId: string | null) => async (part: RecordingPart) => {
  if (savedId) await saveRecordingText(savedId, part.index, part.text ?? '');
};

/**
 * L'unica strada dall'audio al testo, per registrazione, importazione e ripresa: trascrive,
 * consegna e solo dopo cancella la copia sul telefono. In ogni altro caso la copia torna libera,
 * con i testi già pronti. Restituisce se il testo è stato consegnato; lancia se non c'è testo.
 */
export async function deliverRecording({
  parts,
  savedId,
  earlier,
  onText,
  discardOn,
  ...options
}: DeliverOptions): Promise<boolean> {
  const busy = () => {
    if (savedId) void setRecordingBusy(savedId, true).catch(() => {});
  };
  busy();
  const timer = setInterval(busy, KEEP_BUSY_MS);
  let discard = false;
  try {
    await earlier;
    const text = await transcribeParts(parts, { ...options, onPartText: rememberText(savedId) });
    if (options.signal?.aborted) throw new EchoTranscriptionError('Interrupted', 'cancelled');
    discard = (await onText(text)) !== false;
    return discard;
  } catch (err) {
    const { signal } = options;
    const code = err instanceof EchoTranscriptionError ? err.code : null;
    const why =
      signal?.aborted && signal.reason !== LEFT_PAGE ? 'cancelled' : code === 'empty' ? 'empty' : null;
    discard = why !== null && (discardOn?.(why) ?? false);
    throw err;
  } finally {
    clearInterval(timer);
    // Un guasto della memoria locale non è una trascrizione fallita.
    if (savedId) await (discard ? deleteRecording(savedId) : setRecordingBusy(savedId, false)).catch(() => {});
  }
}
