/**
 * Regole della trascrizione, senza dipendenze da Deno: si provano con vitest
 * (`lib/__tests__/audio-transcription-rules.test.ts`).
 */

/** Trascrizioni riuscite in 24 ore: a 4-5 minuti per parte sono almeno 4 ore di racconto. */
export const TRANSCRIPTIONS_PER_DAY = 60;

/** Richieste al minuto, riuscite o no: ferma i cicli di richieste, non chi racconta. */
export const TRANSCRIPTIONS_PER_MINUTE = 10;

export type TranscriptionLimit = "transcription_limit_burst" | "transcription_limit_daily";

export interface TranscriptionCount {
  /** Istante ISO da cui contare. */
  since: string;
  /** True: conta solo le trascrizioni riuscite. */
  onlyOk: boolean;
}

/**
 * Dice se l'autore ha superato un limite. Se il registro non si legge (`null`)
 * si lascia passare, come per i tetti in token: un guasto nostro non deve
 * impedire a qualcuno di raccontare.
 */
export async function transcriptionLimitReached(
  count: (query: TranscriptionCount) => Promise<number | null>,
  now: number = Date.now()
): Promise<TranscriptionLimit | null> {
  const [lastMinute, lastDay] = await Promise.all([
    count({ since: new Date(now - 60_000).toISOString(), onlyOk: false }),
    count({ since: new Date(now - 24 * 60 * 60_000).toISOString(), onlyOk: true }),
  ]);
  if (lastDay != null && lastDay >= TRANSCRIPTIONS_PER_DAY) return "transcription_limit_daily";
  if (lastMinute != null && lastMinute >= TRANSCRIPTIONS_PER_MINUTE) {
    return "transcription_limit_burst";
  }
  return null;
}

/** Nome dell'errore senza messaggio: quello di JSON.parse cita un pezzo del testo letto. */
export function errorName(err: unknown): string {
  return err instanceof Error ? err.name : "unknown";
}
