/**
 * Export testo semplice UTF-8 per supporti fisici.
 * Intestazione chiave|valore in ordine fisso; campi mancanti = parola "sconosciuto"/UNKNOWN.
 * NFC su ogni stringa. RTL: valore a capo con rientro.
 */

import { storedToPlainText } from '@/lib/archive-markdown';
import { formatBookPartsPlainText, type BookPart } from '@/lib/book-parts';
import { exportFileBase } from '@/lib/export-file-name';
import { nfc } from '@/lib/nfc';
import type { PermanenceExportBundle } from '@/lib/permanence-bundle';
import { buildRecordCard } from '@/lib/record-schema';

export type PermanenceExportEvent = {
  event_type: string;
  event_label: string;
  date_edtf: string | null;
  date_as_given: string | null;
  calendar_code?: string | null;
  calendar_label: string | null;
  date_start_iso: string | null;
  date_start_jdn: number | null;
  place_name_as_given: string | null;
  place_lat: number | string | null;
  place_lon: number | string | null;
  place_geonames_id?: number | string | null;
  place_wikidata_qid?: string | null;
  asserted_by: string | null;
  asserted_by_label: string | null;
  confidence: string | null;
};

export type PermanenceExportRelation = {
  relation_code: string | null;
  relation_label: string;
  related_name_as_written: string | null;
};

export type PermanenceExportBiography = {
  um_id: string | null;
  schema_version: number | null;
  record_language_tag: string | null;
  record_script: string | null;
  record_direction: string | null;
  record_language_endonym: string | null;
  name_as_written: string | null;
  name_romanized: string | null;
  title: string;
  author_name: string | null;
  subject_name: string | null;
  biography_type: string | null;
  published_at_iso: string | null;
  published_um_year: number | null;
  rights_statement_uri: string | null;
  content_freeflow?: string | null;
  final_version?: string | null;
  biography_mode?: string | null;
  content?: Record<string, { text: string }>;
};

/** I numeri delle voci restano: possono essere anni. */
const plain = (stored: string | null | undefined) => storedToPlainText(stored ?? '', { listNumbers: true });

function buildBodyText(bio: PermanenceExportBiography): string {
  if (bio.final_version?.trim()) return plain(bio.final_version);
  if (bio.biography_mode === 'freeflow' || bio.content_freeflow?.trim()) return plain(bio.content_freeflow);
  return Object.values(bio.content ?? {})
    .map((c) => plain(c?.text))
    .filter(Boolean)
    .join('\n\n');
}

/**
 * Costruisce le sole righe di intestazione invariante (senza corpo).
 */
export function buildPermanenceHeaderLines(
  bio: PermanenceExportBiography,
  events: PermanenceExportEvent[],
  relations: PermanenceExportRelation[] = [],
  umIdBaseUrl?: string | null
): string[] {
  return buildRecordCard(bio, events, relations, umIdBaseUrl).lines;
}

/**
 * Costruisce il documento testo semplice completo (intestazione + corpo).
 * Con `bookParts`, le parti front vanno dopo `---` e prima del corpo; le back dopo.
 * Senza parti (assenti o vuote) l'output è identico a prima.
 */
export function buildPermanencePlainText(
  bio: PermanenceExportBiography,
  events: PermanenceExportEvent[],
  relations: PermanenceExportRelation[] = [],
  umIdBaseUrl?: string | null,
  bookParts?: { front: BookPart[]; back: BookPart[] } | null
): string {
  const lines = buildPermanenceHeaderLines(bio, events, relations, umIdBaseUrl);
  lines.push('---');
  const tag = bio.record_language_tag;
  const front =
    bookParts?.front?.length ? formatBookPartsPlainText(bookParts.front, tag) : '';
  const body = nfc(buildBodyText(bio).trim());
  const back =
    bookParts?.back?.length ? formatBookPartsPlainText(bookParts.back, tag) : '';
  const segments = [front, body, back].filter((s) => s.length > 0);
  if (segments.length) lines.push(segments.join('\n\n'));
  return lines.join('\n') + '\n';
}

/** Il file di testo nel browser, dalla scheda letta con `loadPermanenceRecord`. */
export async function downloadPermanencePlainText(
  { bio, events, relations, bookParts }: PermanenceExportBundle,
  umIdBaseUrl: string
): Promise<void> {
  const text = buildPermanencePlainText(bio, events, relations, umIdBaseUrl, bookParts);
  const date = new Date().toISOString().split('T')[0];
  const { saveAs } = await import('file-saver');
  saveAs(new Blob([text], { type: 'text/plain;charset=utf-8' }), `${exportFileBase(bio.title)}_${date}.txt`);
}
