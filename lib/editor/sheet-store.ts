import { isAuthorFinalTextStatus } from '@/lib/publication-state';
import { supabase } from '@/lib/supabase';

/** Il foglio letto dal server, con i due numeri che dicono se nel frattempo è cambiato. */
export interface StoredSheet {
  sheet: string;
  /** Cresce solo con i racconti di «Racconta». */
  rev: number;
  /** Cambia a ogni scrittura della riga, da qualunque parte arrivi. */
  updatedAt: string;
}

const SHEET_COLUMNS = 'status, content_freeflow, final_version, stories_rev, updated_at';

interface SheetRow {
  status?: string | null;
  content_freeflow?: string | null;
  final_version?: string | null;
  stories_rev?: number | null;
  updated_at?: string | null;
}

/** In versione finale e bozza PDF il foglio e il testo finale sono la stessa cosa. */
export function storedSheet(row: SheetRow): StoredSheet {
  return {
    sheet:
      (isAuthorFinalTextStatus(row.status) && row.final_version?.trim()
        ? row.final_version
        : row.content_freeflow) || '',
    rev: row.stories_rev ?? 0,
    updatedAt: row.updated_at ?? '',
  };
}

export async function readSheet(biographyId: string): Promise<StoredSheet | null> {
  const { data, error } = await supabase
    .from('biographies')
    .select(SHEET_COLUMNS)
    .eq('id', biographyId)
    .maybeSingle();
  return error || !data ? null : storedSheet(data as SheetRow);
}

/**
 * Scrive solo se la riga è ancora quella conosciuta; `null` se è cambiata. Alla chiusura della pagina basta che
 * non sia arrivato un racconto: un cambio di visibilità o di copertina non deve far perdere le ultime parole.
 */
export async function writeSheet(
  biographyId: string,
  payload: Record<string, unknown>,
  known: StoredSheet,
  leaving: boolean
): Promise<StoredSheet | null> {
  const update = supabase.from('biographies').update(payload).eq('id', biographyId);
  const { data, error } = await (leaving || !known.updatedAt
    ? update.eq('stories_rev', known.rev)
    : update.eq('updated_at', known.updatedAt)
  ).select('stories_rev, updated_at');
  if (error) throw new Error(error.message);
  const row = data?.[0] as SheetRow | undefined;
  return row
    ? {
        sheet: String(payload.content_freeflow ?? ''),
        rev: row.stories_rev ?? 0,
        updatedAt: row.updated_at ?? '',
      }
    : null;
}
