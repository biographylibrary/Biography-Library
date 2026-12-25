import type { SupabaseClient } from '@supabase/supabase-js';
import {
  BOOK_STRUCTURE_SELECT,
  selectBookParts,
  type BookPart,
  type BookStructureRow,
} from '@/lib/book-parts';
import { buildUtf8DocxBuffer } from '@/lib/export-server';
import {
  buildPermanencePlainText,
  type PermanenceExportBiography,
  type PermanenceExportEvent,
  type PermanenceExportRelation,
} from '@/lib/permanence-text-export';
import { umIdBaseUrl } from '@/lib/um-id-url';
import { resolveEditionIdentity, type EditionIdentityClient } from '@/lib/edition-identity';
import {
  EditionLifeFactsUnavailableError,
  loadLifeFactsForExport,
  type LifeFactsClient,
} from '@/lib/edition-life-facts';

export { EditionLifeFactsUnavailableError };

type AnyClient = SupabaseClient<any, any, any>;

const BIO_SELECT = [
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
  'content_freeflow',
  'final_version',
  'biography_mode',
  'content',
  'status',
].join(', ');

/** Errore se l'identificativo dell'originale di un'edizione non si riesce a leggere. */
export class EditionIdentityUnavailableError extends Error {
  constructor(message = 'edition_identity_unavailable') {
    super(message);
    this.name = 'EditionIdentityUnavailableError';
  }
}

/** Errore se la scheda o le parti del libro non si riescono a leggere: meglio nessun file che uno incompleto. */
export class PermanenceSourceUnavailableError extends Error {
  constructor(source: 'biography' | 'book_parts', reason: string) {
    super(`${source}_unavailable: ${reason}`);
    this.name = 'PermanenceSourceUnavailableError';
  }
}

export type PermanenceExportBundle = {
  bio: PermanenceExportBiography;
  events: PermanenceExportEvent[];
  relations: PermanenceExportRelation[];
  bookParts: { front: BookPart[]; back: BookPart[] };
};

/** Null solo se la scheda non esiste; una lettura fallita lancia un errore. */
export async function loadPermanenceExportBundle(
  svc: AnyClient,
  biographyId: string
): Promise<PermanenceExportBundle | null> {
  const [{ data: row, error }, { data: structure, error: structureError }] = await Promise.all([
    svc.from('biographies').select(BIO_SELECT).eq('id', biographyId).maybeSingle(),
    svc
      .from('biography_book_structure')
      .select(BOOK_STRUCTURE_SELECT)
      .eq('biography_id', biographyId)
      .maybeSingle(),
  ]);

  if (error) throw new PermanenceSourceUnavailableError('biography', error.message);
  if (!row) return null;
  if (structureError) throw new PermanenceSourceUnavailableError('book_parts', structureError.message);

  const base = row as unknown as PermanenceExportBiography & {
    translation_of?: string | null;
  };
  const translationOf =
    typeof base.translation_of === 'string' && base.translation_of.trim()
      ? base.translation_of
      : null;

  let umId = base.um_id ?? null;
  if (translationOf) {
    const identity = await resolveEditionIdentity(
      svc as unknown as EditionIdentityClient,
      biographyId
    );
    if (identity.failed) {
      throw new EditionIdentityUnavailableError();
    }
    umId = identity.umId;
  }

  const { events, relations } = await loadLifeFactsForExport(svc as unknown as LifeFactsClient, {
    id: biographyId,
    translation_of: translationOf,
    record_language_tag: base.record_language_tag,
  });

  const bio: PermanenceExportBiography = {
    ...base,
    um_id: umId,
  };

  return {
    bio,
    events,
    relations,
    bookParts: selectBookParts(structure as BookStructureRow | null),
  };
}

export function buildPermanenceStoredText(bundle: PermanenceExportBundle): string {
  return buildPermanencePlainText(
    bundle.bio,
    bundle.events,
    bundle.relations,
    undefined,
    umIdBaseUrl(),
    bundle.bookParts
  );
}

/**
 * Writes biography.txt / biography.docx with the invariant permanence header
 * and updates export_txt_url / export_docx_url. Does not mint UM ids.
 */
export async function generateAndStorePermanenceTextExports(
  svc: AnyClient,
  biographyId: string
): Promise<{ txtUrl: string | null; docxUrl: string | null }> {
  const bundle = await loadPermanenceExportBundle(svc, biographyId);
  if (!bundle) {
    throw new Error(`Biography not found: ${biographyId}`);
  }

  const txtContent = buildPermanenceStoredText(bundle);
  const txtBytes = Buffer.from(txtContent, 'utf-8');
  const docxBuffer = await buildUtf8DocxBuffer(txtContent);

  const txtPath = `biography-exports/${biographyId}/biography.txt`;
  const docxPath = `biography-exports/${biographyId}/biography.docx`;

  const [txtUpload, docxUpload] = await Promise.all([
    svc.storage.from('biography-exports').upload(txtPath, txtBytes, {
      contentType: 'text/plain; charset=utf-8',
      upsert: true,
    }),
    svc.storage.from('biography-exports').upload(docxPath, docxBuffer, {
      contentType:
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      upsert: true,
    }),
  ]);

  if (txtUpload.error) {
    throw new Error(`txt upload failed: ${txtUpload.error.message}`);
  }
  if (docxUpload.error) {
    throw new Error(`docx upload failed: ${docxUpload.error.message}`);
  }

  const { data: txtUrlData } = svc.storage.from('biography-exports').getPublicUrl(txtPath);
  const { data: docxUrlData } = svc.storage.from('biography-exports').getPublicUrl(docxPath);

  const txtUrl = txtUrlData?.publicUrl ?? null;
  const docxUrl = docxUrlData?.publicUrl ?? null;

  const { error: updateError } = await svc
    .from('biographies')
    .update({
      export_txt_url: txtUrl,
      export_docx_url: docxUrl,
    })
    .eq('id', biographyId)
    // Se nel frattempo la scheda non è più pubblicata, questi file non si offrono.
    .eq('status', 'published');

  if (updateError) {
    throw new Error(`export url update failed: ${updateError.message}`);
  }

  return { txtUrl, docxUrl };
}
