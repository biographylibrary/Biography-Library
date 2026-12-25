import { isAuthorFinalTextStatus } from '@/lib/publication-state';
import type { AnyClient } from '@/lib/server/service-client';

/**
 * File definitivi di una scheda. Valgono solo per il testo pubblicato: quando la scheda
 * lascia lo stato pubblicato, o viene inviata di nuovo, le colonne si svuotano.
 */
export const CLEARED_FILE_COLUMNS = {
  final_pdf_url: null,
  export_txt_url: null,
  export_docx_url: null,
  listing_cover_url: null,
} as const;

/**
 * Un testo solo: `content_freeflow` (il foglio) e `final_version` devono essere uguali quando
 * la scheda parte per il controllo. In versione finale e in bozza PDF l'autore legge e corregge
 * `final_version`, quindi vale quello; in ogni altro stato vale il foglio.
 * Le vecchie schede a sezioni, e quelle col foglio vuoto, hanno solo `final_version`: non si toccano.
 */
export function unifiedTextPatch(
  row: { biography_mode?: string | null; content_freeflow?: string | null; final_version?: string | null },
  statusBefore: string | null | undefined
): { final_version?: string; content_freeflow?: string } {
  const sheet = row.content_freeflow ?? '';
  const final = row.final_version ?? '';
  if (row.biography_mode === 'sections' || !sheet.trim() || sheet === final) return {};
  if (isAuthorFinalTextStatus(statusBefore) && final.trim()) return { content_freeflow: final };
  return { final_version: sheet };
}

/**
 * Da chiamare quando lo stato è già cambiato e il testo non è più scrivibile dall'autore.
 * Allinea il testo e toglie i file del testo precedente. Restituisce il messaggio dell'errore.
 */
export async function prepareSubmittedText(
  client: AnyClient,
  biographyId: string,
  statusBefore: string | null | undefined
): Promise<string | null> {
  const { data, error } = await client
    .from('biographies')
    .select('biography_mode, content_freeflow, final_version')
    .eq('id', biographyId)
    .maybeSingle();
  if (error || !data) return error?.message ?? 'biography_not_found';
  const { error: updateError } = await client
    .from('biographies')
    .update({ ...CLEARED_FILE_COLUMNS, ...unifiedTextPatch(data as Parameters<typeof unifiedTextPatch>[0], statusBefore) })
    .eq('id', biographyId);
  return updateError?.message ?? null;
}
