/** Dopo una pubblicazione una scheda aperta chiede ancora i file della versione vecchia: bisogna ricaricare. */
export function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return error.name === 'ChunkLoadError' || /Loading (CSS )?chunk/.test(error.message);
}
