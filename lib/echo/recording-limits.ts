/** Tetto di sicurezza, per il telefono dimenticato acceso: allo scadere si ferma e si invia. */
export const ECHO_MAX_RECORDING_SECONDS = 60 * 60;

/**
 * Chi parla non se ne accorge, ma l'audio si divide in parti che la trascrizione
 * regge: da 4 minuti in poi alla prima pausa, a 5 minuti in ogni caso.
 */
export const ECHO_PART_SPLIT_FROM_SECONDS = 4 * 60;
export const ECHO_PART_MAX_SECONDS = 5 * 60;
/** Una coda più corta di così, dopo un taglio, non contiene parole e Whisper la rifiuta. */
export const ECHO_PART_MIN_SECONDS = 0.5;

/** Da quanti secondi dalla fine compare l'avviso. */
export const ECHO_RECORDING_WARNING_SECONDS = 30;

/**
 * Bitrate di registrazione: 32 kbit/s bastano per il parlato e tengono una parte
 * attorno a 1,2 MB (il predefinito di Chrome, 128 kbit/s, ne farebbe 4,8).
 */
export const ECHO_RECORDING_BITS_PER_SECOND = 32_000;

/**
 * Tetto di peso accettato dalla Edge Function (MAX_AUDIO_BYTES, un test li confronta): ampio
 * margine sopra i 5 minuti anche a 128 kbit/s (4,8 MB), per i browser che ignorano il bitrate
 * richiesto.
 */
export const ECHO_MAX_AUDIO_BYTES = 12 * 1024 * 1024;

export function echoRecordingRemainingSeconds(elapsedSeconds: number): number {
  return Math.max(0, ECHO_MAX_RECORDING_SECONDS - Math.floor(elapsedSeconds));
}

export function echoRecordingLimitReached(elapsedSeconds: number): boolean {
  return elapsedSeconds >= ECHO_MAX_RECORDING_SECONDS;
}

export function echoRecordingWarningActive(elapsedSeconds: number): boolean {
  const remaining = echoRecordingRemainingSeconds(elapsedSeconds);
  return remaining > 0 && remaining <= ECHO_RECORDING_WARNING_SECONDS;
}

/** Vero se conviene chiudere la parte in corso e aprirne un'altra. */
export function echoPartShouldSplit(partSeconds: number, isPause: boolean): boolean {
  return (
    partSeconds >= ECHO_PART_MAX_SECONDS || (isPause && partSeconds >= ECHO_PART_SPLIT_FROM_SECONDS)
  );
}

/** m:ss, per il cronometro. */
export function formatEchoClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
