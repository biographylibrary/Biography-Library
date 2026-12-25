/** Limiti dell'importazione di un file audio, uguali nel browser e sul server. */
export const AUDIO_IMPORT_MAX_BYTES = 300 * 1024 * 1024;
export const AUDIO_IMPORT_MAX_SECONDS = 2 * 60 * 60;

/**
 * Il file viaggia a pezzi: se la rete cade si riprende da dove si era, e ogni invio resta
 * sotto 1 MB, il massimo di nginx quando nessuno lo ha alzato.
 */
export const AUDIO_IMPORT_CHUNK_BYTES = 900 * 1024;

/** Formati dei registratori di telefoni e computer, compresi i messaggi vocali. */
export const AUDIO_IMPORT_EXTENSIONS = [
  'm4a', 'mp3', 'aac', 'wav', 'ogg', 'oga', 'opus', 'amr', '3gp', '3ga', 'caf', 'aif', 'aiff', 'flac', 'wma', 'webm',
] as const;

export const AUDIO_IMPORT_ACCEPT = ['audio/*', ...AUDIO_IMPORT_EXTENSIONS.map((e) => `.${e}`)].join(',');

export function isAudioFile(file: { name: string; type: string }): boolean {
  const extension = file.name.toLowerCase().split('.').pop() ?? '';
  return file.type.startsWith('audio/') || (AUDIO_IMPORT_EXTENSIONS as readonly string[]).includes(extension);
}

export type AudioImportError = 'not_audio' | 'too_long' | 'too_big' | 'busy' | 'failed';

export type AudioImportState =
  | { state: 'working' }
  | { state: 'failed'; error: AudioImportError }
  /** Secondi di ogni parte, in ordine. */
  | { state: 'ready'; parts: number[] };
