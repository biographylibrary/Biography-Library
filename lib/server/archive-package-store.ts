import type { SupabaseClient } from '@supabase/supabase-js';
import {
  archiveContentKey,
  archiveFolder,
  archiveReasonFor,
  buildArchiveEditionsMeta,
  buildBiographyMarkdown,
  buildRecordArchiveFiles,
  RECORD_SCHEMA_VERSION,
  buildIndexJson,
  buildManifestText,
  decideArchiveDeposit,
  editionMarkdownPath,
  sha256Hex,
  type ArchiveFile,
  type ArchiveReason,
  type ArchiveVersionEntry,
} from '@/lib/archive-package';
import { provisionalUntilOnFirstPublish } from '@/lib/provisional-window';
import { storedToArchiveMarkdown } from '@/lib/archive-markdown';
import { loadPermanenceExportBundle } from '@/lib/permanence-bundle';
import { downloadPhoto, storagePathFromFileUrl, type PhotoRow } from '@/lib/server/photo-storage';
import { listPublishedBiographies } from '@/lib/server/publication-list';
import { umIdBaseUrl } from '@/lib/um-id-url';
import { toCanonical } from '@/lib/um-id';

type AnyClient = SupabaseClient<any, any, any>;

const BUCKET = 'archive';

/**
 * Biografie dimostrative e di controllo: l'archivio di conservazione custodisce
 * vite vere. Elenco esatto e non un prefisso, perché chiunque può scegliere un
 * titolo che comincia con «demo».
 */
const NOT_ARCHIVED_SLUGS: ReadonlySet<string> = new Set([
  'demo-mia-storia-it',
  'demo-my-story-en',
  'demo-mon-histoire-fr',
  'demo-meine-geschichte-de',
  'demo-memoria-giovanni-it',
  'demo-memorial-robert-en',
  'demo-memorial-henri-fr',
  'demo-memorial-helmut-de',
  'controllo-vita-pulita',
  'controllo-memorial-demo',
  'controllo-accusa-vivente',
]);

export class ArchiveVersionConflictError extends Error {
  constructor(message = 'archive_version_conflict') {
    super(message);
    this.name = 'ArchiveVersionConflictError';
  }
}

function bodyMarkdown(bio: {
  final_version?: string | null;
  content_freeflow?: string | null;
  content?: unknown;
  biography_mode?: string | null;
}): string {
  if (bio.final_version?.trim()) return storedToArchiveMarkdown(bio.final_version);
  if (bio.biography_mode === 'freeflow' || bio.content_freeflow?.trim()) {
    return storedToArchiveMarkdown(bio.content_freeflow || '');
  }
  if (bio.content && typeof bio.content === 'object') {
    return Object.values(bio.content as Record<string, { text?: string }>)
      .map((section) => storedToArchiveMarkdown(section?.text || ''))
      .filter(Boolean)
      .join('\n\n');
  }
  return '';
}

type ArchiveMediaRow = PhotoRow & { id: string; file_name: string | null; caption: string | null };

async function downloadMedia(
  svc: AnyClient,
  rows: ArchiveMediaRow[]
): Promise<{
  files: ArchiveFile[];
  captions: { path: string; caption: string }[];
  mediaPaths: { id: string; path: string }[];
}> {
  const files: ArchiveFile[] = [];
  const captions: { path: string; caption: string }[] = [];
  const mediaPaths: { id: string; path: string }[] = [];
  // Le due copertine usano lo stesso file: si scarica una volta sola.
  const bytesByPath = new Map<string, Buffer>();
  for (const row of rows) {
    if (!row.file_url) continue;
    // Il pacchetto v1 si deposita una volta sola: senza una foto resterebbe
    // incompleto per sempre. Meglio fallire e riprovare il giorno dopo.
    const storedPath = storagePathFromFileUrl(row.file_url);
    let bytes = bytesByPath.get(storedPath);
    if (!bytes) {
      try {
        bytes = await downloadPhoto(svc, row);
      } catch (err) {
        throw new Error(`archive_media_unavailable:${row.id}:${err instanceof Error ? err.message : 'unknown'}`);
      }
      bytesByPath.set(storedPath, bytes);
    }
    const safeName = (row.file_name || `${row.id}.bin`).replace(/[^\w.\-]+/g, '_');
    const path = `media/${row.id}-${safeName}`;
    files.push({ path, bytes });
    captions.push({ path, caption: row.caption || '' });
    mediaPaths.push({ id: row.id, path });
  }
  return { files, captions, mediaPaths };
}

/** Oltre questo tempo una cartella senza riga nel registro è il resto di un deposito interrotto. */
const ABANDONED_AFTER_MS = 60 * 60 * 1000;

/** File già presenti nella cartella di una versione, con la data del più recente (null se ignota). */
async function listVersionFiles(
  svc: AnyClient,
  versionDir: string
): Promise<{ paths: string[]; newest: number | null }> {
  const paths: string[] = [];
  const times: number[] = [];
  for (const dir of [versionDir, `${versionDir}/media`]) {
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await svc.storage.from(BUCKET).list(dir, { limit: 1000, offset });
      if (error) throw new Error(error.message);
      const items = data ?? [];
      for (const item of items) {
        if (dir === versionDir && item.name === 'media' && item.id == null) continue;
        paths.push(`${dir}/${item.name}`);
        times.push(item.created_at ? new Date(item.created_at).getTime() : NaN);
      }
      if (items.length < 1000) break;
    }
  }
  const newest = times.length > 0 ? Math.max(...times) : null;
  return { paths, newest: newest !== null && Number.isNaN(newest) ? null : newest };
}

/** Riassunto dell'ultima versione conservata; null se non si legge (allora si deposita: meglio una copia in più). */
async function storedContentKey(svc: AnyClient, versionDir: string): Promise<string | null> {
  try {
    const read = async (name: string) => {
      const { data, error } = await svc.storage.from(BUCKET).download(`${versionDir}/${name}`);
      if (error || !data) throw new Error(error?.message ?? 'empty');
      return data.text();
    };
    return archiveContentKey(await read('MANIFEST.txt'), await read('metadata.json'));
  } catch (err) {
    console.error('[archive-packages] previous version not readable', versionDir, err);
    return null;
  }
}

type PublishedEditionRow = {
  id: string;
  record_language_tag: string | null;
  published_at: string | null;
};

async function loadPublishedEditions(svc: AnyClient, originalId: string): Promise<PublishedEditionRow[]> {
  const { data, error } = await svc
    .from('biographies')
    .select('id, record_language_tag, published_at')
    .eq('translation_of', originalId)
    .eq('status', 'published')
    .order('record_language_tag', { ascending: true });
  if (error) throw new Error(error.message);
  return ((data ?? []) as PublishedEditionRow[]).filter(
    (row) => typeof row.record_language_tag === 'string' && row.record_language_tag.trim()
  );
}

async function loadEditionCaptions(
  svc: AnyClient,
  editionId: string
): Promise<Map<string, string>> {
  const { data, error } = await svc
    .from('biography_edition_captions')
    .select('media_id, caption')
    .eq('biography_id', editionId);
  if (error) throw new Error(error.message);
  const map = new Map<string, string>();
  for (const row of (data ?? []) as { media_id: string; caption: string | null }[]) {
    map.set(row.media_id, row.caption ?? '');
  }
  return map;
}

/**
 * Deposita una versione del pacchetto dell'ORIGINALE, se il contenuto è cambiato
 * rispetto all'ultima conservata.
 * Per `edition_published` il chiamante passa sempre l'id dell'originale.
 */
export async function syncArchivePackage(
  svc: AnyClient,
  biographyId: string,
  requestedReason: ArchiveReason
): Promise<{ deposited: boolean; version: number | null }> {
  const { data: bio, error } = await svc
    .from('biographies')
    .select('id, um_id, slug, biography_type, published_at, provisional_until, status')
    .eq('id', biographyId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!bio?.um_id) return { deposited: false, version: null };
  if (bio.status !== 'published') return { deposited: false, version: null };
  if (NOT_ARCHIVED_SLUGS.has((bio.slug as string | null) ?? '')) return { deposited: false, version: null };

  const biographyType = bio.biography_type === 'memorial' ? 'memorial' : 'autobiography';
  let provisionalUntil = (bio.provisional_until as string | null) ?? null;

  if (biographyType === 'memorial' && requestedReason === 'publication' && bio.published_at && !provisionalUntil) {
    provisionalUntil = provisionalUntilOnFirstPublish('memorial', bio.published_at as string);
    const { error: windowErr } = await svc
      .from('biographies')
      .update({ provisional_until: provisionalUntil })
      .eq('id', biographyId);
    if (windowErr) throw new Error(windowErr.message);
  }

  const { data: versionRows, error: versionsErr } = await svc
    .from('archive_package_versions')
    .select('version_number, generated_at, manifest_sha256, reason, status')
    .eq('biography_id', biographyId);
  if (versionsErr) throw new Error(versionsErr.message);

  const existing = (versionRows ?? []) as unknown as {
    version_number: number;
    generated_at: string;
    manifest_sha256: string;
    reason: ArchiveVersionEntry['reason'];
    status: ArchiveVersionEntry['status'];
  }[];
  const reason = archiveReasonFor(requestedReason, biographyType, existing.length > 0);
  const decision = decideArchiveDeposit({
    biographyType,
    provisionalUntil,
    now: new Date(),
    existingVersions: existing.map((row) => row.version_number),
    reason: requestedReason,
  });
  if (!decision.deposit) return { deposited: false, version: null };

  const bundle = await loadPermanenceExportBundle(svc, biographyId);
  if (!bundle) return { deposited: false, version: null };

  const { data: mediaRows, error: mediaErr } = await svc
    .from('biography_media')
    .select('id, file_url, file_name, caption, user_id, biography_id')
    .eq('biography_id', biographyId);
  if (mediaErr) throw new Error(mediaErr.message);
  const media = await downloadMedia(svc, (mediaRows ?? []) as ArchiveMediaRow[]);

  const publishedEditions = await loadPublishedEditions(svc, biographyId);
  const editionFiles: ArchiveFile[] = [];
  const editionMetas: NonNullable<ReturnType<typeof buildArchiveEditionsMeta>> = [];

  for (const edition of publishedEditions) {
    const tag = edition.record_language_tag!.trim();
    const editionBundle = await loadPermanenceExportBundle(svc, edition.id);
    if (!editionBundle) {
      throw new Error(`edition_bundle_unavailable:${edition.id}`);
    }
    const md = buildBiographyMarkdown({
      bio: editionBundle.bio,
      events: editionBundle.events,
      relations: editionBundle.relations,
      bodyMarkdown: bodyMarkdown(editionBundle.bio as Parameters<typeof bodyMarkdown>[0]),
      umIdBaseUrl: umIdBaseUrl(),
      bookParts: editionBundle.bookParts,
    });
    const file = editionMarkdownPath(tag);
    editionFiles.push({ path: file, bytes: Buffer.from(md, 'utf8') });

    const captionMap = await loadEditionCaptions(svc, edition.id);
    editionMetas.push({
      language_tag: tag,
      file,
      published_at: edition.published_at,
      captions: media.mediaPaths.map(({ id, path }) => ({
        path,
        caption: captionMap.has(id) ? captionMap.get(id)! : '',
      })),
    });
  }

  // generatedAt dopo la lettura delle edizioni (identità dei byte senza edizioni invariata
  // a parità di istante: senza edizioni il punto è subito dopo media + elenco vuoto).
  const generatedAt = new Date().toISOString();
  const canonical = toCanonical(bio.um_id as string);
  const biographyMd = buildBiographyMarkdown({
    bio: bundle.bio,
    events: bundle.events,
    relations: bundle.relations,
    bodyMarkdown: bodyMarkdown(bundle.bio as Parameters<typeof bodyMarkdown>[0]),
    umIdBaseUrl: umIdBaseUrl(),
    bookParts: bundle.bookParts,
  });
  const editionsMeta = buildArchiveEditionsMeta(editionMetas);
  const metadata: Record<string, unknown> = {
    um_id: canonical,
    version: decision.version,
    generated_at: generatedAt,
    reason,
    spec: '1.0',
    biography_type: biographyType,
    provisional_until: provisionalUntil,
    captions: media.captions,
  };
  if (editionsMeta) {
    metadata.editions = editionsMeta;
  }
  const recordFiles = buildRecordArchiveFiles({
    bio: bundle.bio,
    events: bundle.events,
    relations: bundle.relations,
    umIdBaseUrl: umIdBaseUrl(),
  });
  const metadataJson = `${JSON.stringify(metadata, null, 2)}\n`;
  const files: ArchiveFile[] = [
    { path: 'biography.md', bytes: Buffer.from(biographyMd, 'utf8') },
    ...editionFiles,
    ...recordFiles,
    { path: 'metadata.json', bytes: Buffer.from(metadataJson, 'utf8') },
    ...media.files,
  ];
  const manifest = buildManifestText({
    generatedAt,
    files: files.map((file) => ({ path: file.path, sha256: sha256Hex(file.bytes) })),
  });
  const manifestHash = sha256Hex(manifest);

  // Contenuto identico all'ultima versione conservata: nessuna copia nuova.
  const latestStored = existing
    .filter((row) => row.status === 'stored')
    .reduce<number | null>((max, row) => Math.max(max ?? 0, row.version_number), null);
  if (
    latestStored !== null &&
    (await storedContentKey(svc, `${canonical}/v${latestStored}`)) === archiveContentKey(manifest, metadataJson)
  ) {
    return { deposited: false, version: null };
  }
  const versionDir = `${canonical}/v${decision.version}`;

  // Guardia contro depositi concorrenti: restringe la corsa, non la elimina (vedi PROGETTO.md).
  const { data: recheckRows, error: recheckErr } = await svc
    .from('archive_package_versions')
    .select('version_number')
    .eq('biography_id', biographyId);
  if (recheckErr) throw new Error(recheckErr.message);
  const recheckVersions = ((recheckRows ?? []) as { version_number: number }[]).map(
    (row) => row.version_number
  );
  if (recheckVersions.some((n) => n >= decision.version)) {
    throw new ArchiveVersionConflictError();
  }
  // Cartella occupata ma versione non registrata: o un deposito è in corso adesso, o ne è rimasto
  // il resto di uno interrotto (processo riavviato). Il secondo si toglie, altrimenti non si potrebbe mai riprovare.
  const leftover = await listVersionFiles(svc, versionDir);
  if (leftover.paths.length > 0) {
    if (leftover.newest === null || Date.now() - leftover.newest < ABANDONED_AFTER_MS) {
      throw new ArchiveVersionConflictError();
    }
    const { error: leftoverErr } = await svc.storage.from(BUCKET).remove(leftover.paths);
    if (leftoverErr) throw new Error(leftoverErr.message);
  }

  const entry: ArchiveVersionEntry = {
    version: decision.version,
    generated_at: generatedAt,
    manifest_sha256: manifestHash,
    reason,
    status: 'stored',
    record_schema_version: RECORD_SCHEMA_VERSION,
    um_spec_version: '1.0',
  };
  const previous: ArchiveVersionEntry[] = existing.map((row) => ({
    version: row.version_number,
    generated_at: row.generated_at,
    manifest_sha256: row.manifest_sha256,
    reason: row.reason,
    status: row.status,
  }));

  // O tutto o niente: se un passaggio fallisce si tolgono la riga e i soli file di questo giro,
  // altrimenti la cartella resterebbe occupata e ogni tentativo successivo finirebbe in conflitto.
  const stored: string[] = [];
  let registered = false;
  try {
    for (const file of [...files, { path: 'MANIFEST.txt', bytes: Buffer.from(manifest, 'utf8') }]) {
      const { error: upErr } = await svc.storage.from(BUCKET).upload(`${versionDir}/${file.path}`, file.bytes, {
        contentType: file.path.endsWith('.json')
          ? 'application/json'
          : file.path.endsWith('.md')
            ? 'text/markdown; charset=utf-8'
            : file.path.endsWith('.txt')
              ? 'text/plain; charset=utf-8'
              : 'application/octet-stream',
        upsert: false,
      });
      if (upErr) throw new Error(upErr.message);
      stored.push(`${versionDir}/${file.path}`);
    }

    const { error: rowErr } = await svc.from('archive_package_versions').insert({
      biography_id: biographyId,
      um_id: canonical,
      version_number: decision.version,
      generated_at: generatedAt,
      manifest_sha256: manifestHash,
      reason,
      status: 'stored',
    });
    if (rowErr) throw new Error(rowErr.message);
    registered = true;

    const index = buildIndexJson(canonical, [...previous, entry]);
    const { error: indexErr } = await svc.storage.from(BUCKET).upload(`${canonical}/index.json`, Buffer.from(index, 'utf8'), {
      contentType: 'application/json',
      upsert: true,
    });
    if (indexErr) throw new Error(indexErr.message);
  } catch (err) {
    if (registered) {
      const { error: undoErr } = await svc
        .from('archive_package_versions')
        .delete()
        .eq('biography_id', biographyId)
        .eq('version_number', decision.version);
      if (undoErr) {
        // La riga resta: allora restano anche i file, che sono completi. Manca solo l'indice.
        console.error('[archive-packages] version kept without index', biographyId, undoErr.message);
        throw err;
      }
    }
    if (stored.length > 0) {
      const { error: cleanErr } = await svc.storage.from(BUCKET).remove(stored);
      if (cleanErr) console.error('[archive-packages] cleanup failed', biographyId, cleanErr.message);
    }
    throw err;
  }

  return { deposited: true, version: decision.version };
}

async function lastPublicationAt(svc: AnyClient, biographyId: string): Promise<number> {
  const { data, error } = await svc
    .from('publication_records')
    .select('created_at')
    .eq('biography_id', biographyId)
    .eq('kind', 'publication')
    .eq('outcome', 'published')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  const at = (data as { created_at?: string } | null)?.created_at;
  return at ? new Date(at).getTime() : 0;
}

/**
 * Lavoro giornaliero. Prima versione per chi non l'ha; una nuova per gli originali pubblicati di
 * nuovo, o con una traduzione pubblicata, dopo l'ultima versione (`syncArchivePackage` la scrive
 * solo se il contenuto è cambiato).
 */
export async function syncDueArchivePackages(svc: AnyClient): Promise<{
  checked: number;
  deposited: number;
  failed: string[];
}> {
  // Prima tutte le righe: le traduzioni di un originale possono stare in un'altra pagina.
  const rows = await listPublishedBiographies<{
    id: string;
    biography_type: string | null;
    translation_of: string | null;
    published_at: string | null;
  }>(svc, 'id, biography_type, translation_of, published_at');
  const originals = rows.filter((row) => !row.translation_of);

  /** Null se il pacchetto è aggiornato all'ultima pubblicazione. */
  const dueReason = async (original: (typeof rows)[number]): Promise<ArchiveReason | null> => {
    const { data: versions, error: vErr } = await svc
      .from('archive_package_versions')
      .select('version_number, generated_at')
      .eq('biography_id', original.id);
    if (vErr) throw new Error(vErr.message);
    const list = (versions ?? []) as { version_number: number; generated_at: string }[];
    if (list.length === 0) return original.biography_type === 'memorial' ? 'provisional_expired' : 'publication';
    const depositedAt = Math.max(...list.map((row) => new Date(row.generated_at).getTime()));
    if ((await lastPublicationAt(svc, original.id)) > depositedAt) return 'republication';
    for (const edition of rows.filter((row) => row.translation_of === original.id)) {
      const firstPublished = edition.published_at ? new Date(edition.published_at).getTime() : 0;
      if (Math.max(firstPublished, await lastPublicationAt(svc, edition.id)) > depositedAt) return 'edition_published';
    }
    return null;
  };

  let deposited = 0;
  const failed: string[] = [];
  for (const original of originals) {
    try {
      const reason = await dueReason(original);
      if (reason && (await syncArchivePackage(svc, original.id, reason)).deposited) deposited += 1;
    } catch (err) {
      console.error('[archive-packages] sync failed', original.id, err instanceof Error ? err.message : err);
      failed.push(original.id);
    }
  }
  return { checked: originals.length, deposited, failed };
}

export { archiveFolder };
