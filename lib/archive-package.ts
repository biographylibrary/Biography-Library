/**
 * Pacchetto d'archivio archive/{UM}/v{N}/.
 * Il manifesto elenca le impronte degli altri file e non la propria.
 */

import { createHash } from 'crypto';
import { nfc } from '@/lib/nfc';
import { toCanonical } from '@/lib/um-id';
import {
  formatBookPartsArchiveMarkdown,
  type BookPart,
} from '@/lib/book-parts';
import {
  buildPermanencePlainText,
  type PermanenceExportBiography,
  type PermanenceExportEvent,
  type PermanenceExportRelation,
} from '@/lib/permanence-text-export';
import { assertRecordComplete, buildRecordCard, RECORD_SCHEMA_VERSION } from '@/lib/record-schema';

export { RECORD_SCHEMA_VERSION };

export const UM_SPEC_VERSION = '1.0';

export type ArchiveReason =
  | 'publication'
  | 'provisional_expired'
  | 'republication'
  | 'data_protection'
  | 'edition_published';
export type ArchiveVersionStatus = 'stored' | 'destroyed';

const EDITION_TAG_PATH = /^[A-Za-z0-9]+(-[A-Za-z0-9]+)*$/;

/** Percorso Markdown di un'edizione nel pacchetto; mai biography.md. */
export function editionMarkdownPath(tag: string): string {
  if (!EDITION_TAG_PATH.test(tag)) {
    throw new Error('invalid_edition_language_tag');
  }
  const path = `biography.${tag}.md`;
  if (path === 'biography.md') {
    throw new Error('edition_path_collision');
  }
  return path;
}

export type ArchiveEditionCaption = { path: string; caption: string };

export type ArchiveEditionMeta = {
  language_tag: string;
  file: string;
  published_at: string | null;
  captions: ArchiveEditionCaption[];
};

/**
 * Chiave `editions` di metadata.json: presente solo se c'è almeno un'edizione.
 * Ordinata per language_tag. caption vuota se manca la didascalia dell'edizione.
 */
export function buildArchiveEditionsMeta(
  editions: Array<{
    language_tag: string;
    published_at: string | null;
    captions: ArchiveEditionCaption[];
  }>
): ArchiveEditionMeta[] | undefined {
  if (editions.length === 0) return undefined;
  return editions
    .slice()
    .sort((a, b) => a.language_tag.localeCompare(b.language_tag))
    .map((ed) => ({
      language_tag: ed.language_tag,
      file: editionMarkdownPath(ed.language_tag),
      published_at: ed.published_at,
      captions: ed.captions.map((c) => ({ path: c.path, caption: c.caption })),
    }));
}

export type ArchiveVersionEntry = {
  version: number;
  generated_at: string;
  manifest_sha256: string;
  reason: ArchiveReason;
  status: ArchiveVersionStatus;
  record_schema_version?: number;
  um_spec_version?: string;
};

export type ArchiveFile = {
  path: string;
  bytes: Buffer;
};

export function sha256Hex(bytes: Buffer | string): string {
  return createHash('sha256').update(bytes).digest('hex');
}

export function archiveFolder(umId: string): string {
  return `archive/${toCanonical(umId)}`;
}

export function buildBiographyMarkdown(input: {
  bio: PermanenceExportBiography;
  events: PermanenceExportEvent[];
  relations: PermanenceExportRelation[];
  bodyMarkdown: string;
  umIdBaseUrl?: string | null;
  bookParts?: { front: BookPart[]; back: BookPart[] } | null;
}): string {
  const headerBio: PermanenceExportBiography = {
    ...input.bio,
    final_version: null,
    content_freeflow: null,
    content: undefined,
    biography_mode: 'freeflow',
  };
  const header = buildPermanencePlainText(
    headerBio,
    input.events,
    input.relations,
    undefined,
    input.umIdBaseUrl
  );
  const tag = input.bio.record_language_tag;
  const front = input.bookParts?.front?.length
    ? formatBookPartsArchiveMarkdown(input.bookParts.front, tag)
    : '';
  const body = nfc(input.bodyMarkdown.trim());
  const back = input.bookParts?.back?.length
    ? formatBookPartsArchiveMarkdown(input.bookParts.back, tag)
    : '';
  const segments = [front, body, back].filter((s) => s.length > 0);
  return segments.length ? `${header}${segments.join('\n\n')}\n` : header;
}

export function buildRecordArchiveFiles(input: {
  bio: PermanenceExportBiography;
  events: PermanenceExportEvent[];
  relations: PermanenceExportRelation[];
  umIdBaseUrl?: string | null;
}): ArchiveFile[] {
  const card = buildRecordCard(input.bio, input.events, input.relations, input.umIdBaseUrl);
  assertRecordComplete(card.rows);
  const text = `${card.lines.join('\n')}\n`;
  const json = `${JSON.stringify({ record_schema_version: RECORD_SCHEMA_VERSION, fields: card.data }, null, 2)}\n`;
  return [
    { path: 'record.txt', bytes: Buffer.from(text, 'utf8') },
    { path: 'record.json', bytes: Buffer.from(json, 'utf8') },
  ];
}

export function buildManifestText(input: {
  generatedAt: string;
  files: { path: string; sha256: string }[];
}): string {
  const lines = [
    `UM SPEC ${UM_SPEC_VERSION}`,
    `GENERATED ${input.generatedAt}`,
    ...input.files
      .slice()
      .sort((a, b) => a.path.localeCompare(b.path))
      .map((file) => `${file.path} ${file.sha256}`),
  ];
  return `${lines.join('\n')}\n`;
}

export function buildIndexJson(umId: string, versions: ArchiveVersionEntry[]): string {
  return `${JSON.stringify({ um_id: toCanonical(umId), versions }, null, 2)}\n`;
}

/**
 * Si può depositare adesso? Le versioni successive sono ammesse: che il contenuto sia davvero
 * cambiato lo controlla `syncArchivePackage`. Un memorial aspetta la fine del periodo provvisorio.
 */
export function decideArchiveDeposit(input: {
  biographyType: 'autobiography' | 'memorial';
  provisionalUntil: string | null;
  now: Date;
  existingVersions: number[];
  reason: ArchiveReason;
}): { deposit: boolean; version: number } {
  const version = input.existingVersions.length
    ? Math.max(...input.existingVersions) + 1
    : 1;
  const wait =
    input.biographyType === 'memorial' &&
    (input.provisionalUntil == null
      ? input.existingVersions.length === 0
      : new Date(input.provisionalUntil).getTime() > input.now.getTime());
  // La prima versione è quella dell'originale: contiene già le traduzioni pubblicate.
  const editionTooEarly = input.reason === 'edition_published' && input.existingVersions.length === 0;
  return { deposit: input.reason !== 'data_protection' && !wait && !editionTooEarly, version };
}

/** Motivo scritto nel registro: prima versione o ripubblicazione, qualunque lavoro l'abbia avviata. */
export function archiveReasonFor(
  reason: ArchiveReason,
  biographyType: 'autobiography' | 'memorial',
  hasVersions: boolean
): ArchiveReason {
  if (reason === 'edition_published' || reason === 'data_protection') return reason;
  if (hasVersions) return 'republication';
  return biographyType === 'memorial' ? 'provisional_expired' : 'publication';
}

/** Voci di metadata.json che cambiano a ogni deposito anche se il contenuto è identico. */
const VOLATILE_METADATA = ['version', 'generated_at', 'reason', 'provisional_until'];

/**
 * Riassunto del contenuto di un pacchetto, senza ciò che cambia a ogni deposito:
 * due pacchetti con lo stesso riassunto custodiscono la stessa cosa.
 */
export function archiveContentKey(manifest: string, metadataJson: string): string {
  const files = manifest
    .split('\n')
    .filter((line) => line && !line.startsWith('GENERATED ') && !line.startsWith('metadata.json '));
  const metadata = JSON.parse(metadataJson) as Record<string, unknown>;
  for (const key of VOLATILE_METADATA) delete metadata[key];
  return JSON.stringify([files, metadata]);
}
