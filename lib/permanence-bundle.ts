import type { SupabaseClient } from '@supabase/supabase-js';
import {
  BOOK_STRUCTURE_SELECT,
  selectBookParts,
  type BookPart,
  type BookStructureRow,
} from '@/lib/book-parts';
import type {
  PermanenceExportBiography,
  PermanenceExportEvent,
  PermanenceExportRelation,
} from '@/lib/permanence-text-export';
import { resolveEditionIdentity, type EditionIdentityClient } from '@/lib/edition-identity';
import { loadLifeFactsForExport, type LifeFactsClient } from '@/lib/edition-life-facts';

/**
 * Lettura unica della scheda permanente per PDF, testo, Word e pacchetto d'archivio.
 * Usabile da browser e server: il client lo passa chi chiama.
 */

type AnyClient = SupabaseClient<any, any, any>;

const RECORD_COLUMNS = [
  'um_id',
  'translation_of',
  'schema_version',
  'record_language_tag',
  'record_script',
  'record_direction',
  'record_language_endonym',
  'name_as_written',
  'name_romanized',
  'title',
  'author_name',
  'subject_name',
  'biography_type',
  'published_at_iso',
  'published_um_year',
  'rights_statement_uri',
];

const TEXT_COLUMNS = ['content_freeflow', 'final_version', 'biography_mode', 'content', 'status'];

/** Errore se l'identificativo dell'originale di un'edizione non si riesce a leggere. */
export class EditionIdentityUnavailableError extends Error {
  constructor(message = 'edition_identity_unavailable') {
    super(message);
    this.name = 'EditionIdentityUnavailableError';
  }
}

/** Errore se la scheda o le parti del libro non si riescono a leggere: meglio nessun file che uno incompleto. */
class PermanenceSourceUnavailableError extends Error {
  constructor(source: 'biography' | 'book_parts', reason: string) {
    super(`${source}_unavailable: ${reason}`);
    this.name = 'PermanenceSourceUnavailableError';
  }
}

export type PermanenceRecord = {
  bio: PermanenceExportBiography;
  events: PermanenceExportEvent[];
  relations: PermanenceExportRelation[];
};

export type PermanenceExportBundle = PermanenceRecord & {
  bookParts: { front: BookPart[]; back: BookPart[] };
};

/** Scheda, fatti di vita e identificativo (dell'originale, per un'edizione). Null solo se la scheda non esiste. */
export async function loadPermanenceRecord(
  client: AnyClient,
  biographyId: string,
  { withText = false }: { withText?: boolean } = {}
): Promise<PermanenceRecord | null> {
  const columns = withText ? [...RECORD_COLUMNS, ...TEXT_COLUMNS] : RECORD_COLUMNS;
  const { data: row, error } = await client
    .from('biographies')
    .select(columns.join(', '))
    .eq('id', biographyId)
    .maybeSingle();

  if (error) throw new PermanenceSourceUnavailableError('biography', error.message);
  if (!row) return null;

  const base = row as unknown as PermanenceExportBiography & { translation_of?: string | null };
  const translationOf =
    typeof base.translation_of === 'string' && base.translation_of.trim() ? base.translation_of : null;

  let umId = base.um_id ?? null;
  if (translationOf) {
    const identity = await resolveEditionIdentity(client as unknown as EditionIdentityClient, biographyId);
    if (identity.failed) throw new EditionIdentityUnavailableError();
    umId = identity.umId;
  }

  const { events, relations } = await loadLifeFactsForExport(client as unknown as LifeFactsClient, {
    id: biographyId,
    translation_of: translationOf,
    record_language_tag: base.record_language_tag,
  });

  return { bio: { ...base, um_id: umId }, events, relations };
}

/** Dedica, prefazione e le altre parti accese. */
export async function loadBookParts(
  client: AnyClient,
  biographyId: string
): Promise<PermanenceExportBundle['bookParts']> {
  const { data, error } = await client
    .from('biography_book_structure')
    .select(BOOK_STRUCTURE_SELECT)
    .eq('biography_id', biographyId)
    .maybeSingle();
  if (error) throw new PermanenceSourceUnavailableError('book_parts', error.message);
  return selectBookParts(data as BookStructureRow | null);
}

/** Scheda con testo e parti del libro. Null solo se la scheda non esiste; una lettura fallita lancia un errore. */
export async function loadPermanenceExportBundle(
  client: AnyClient,
  biographyId: string
): Promise<PermanenceExportBundle | null> {
  const [record, bookParts] = await Promise.all([
    loadPermanenceRecord(client, biographyId, { withText: true }),
    loadBookParts(client, biographyId),
  ]);
  return record && { ...record, bookParts };
}
