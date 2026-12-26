import type { SupabaseClient } from '@supabase/supabase-js';
import { biographyFilePath, EXPORTS_BUCKET } from '@/lib/biography-files';
import { generateBiographyPDF, type BiographyData } from '@/lib/pdf-export';
import { checkBiographyPdfReadiness } from '@/lib/pdf-readiness';
import { umIdBaseUrl } from '@/lib/um-id-url';
import { oneAtATime } from '@/lib/server/one-at-a-time';
import { renderPdfPageToJpegBuffer, withPdf } from '@/lib/server/render-pdf-first-page-jpeg';
import '@/lib/server/register-pdf-cover-rasterizer';

type AnyClient = SupabaseClient<any, any, any>;

/**
 * Load biography row + sections into the shape expected by PDF generation.
 * Uses service client (RLS bypass) for server-side generation.
 */
export async function loadBiographyDataForPdfExport(
  svc: AnyClient,
  biographyId: string
): Promise<BiographyData> {
  const { data: bio, error } = await svc
    .from('biographies')
    .select(
      'title, author_name, subject_name, biography_type, biography_mode, content, content_freeflow, narrative_order, final_version, status, created_at, um_id'
    )
    .eq('id', biographyId)
    .maybeSingle();

  if (error) throw new Error(`biography_unavailable: ${error.message}`);
  if (!bio) throw new Error('Biography not found');

  let content = (bio.content as Record<string, { text: string }>) ?? {};

  if (bio.biography_mode === 'sections') {
    const { data: rows, error: sectionsError } = await svc
      .from('biography_sections')
      .select('section_key, content')
      .eq('biography_id', biographyId)
      .order('section_key');

    if (sectionsError) throw new Error(`sections_unavailable: ${sectionsError.message}`);
    // Le schede più vecchie hanno i capitoli solo in `biographies.content`.
    const chapters = ((rows ?? []) as { section_key: string | null; content: string | null }[]).filter(
      (row) => row.section_key
    );
    if (chapters.length > 0) {
      content = Object.fromEntries(chapters.map((row) => [row.section_key, { text: row.content ?? '' }]));
    }
  }

  return {
    id: biographyId,
    title: bio.title ?? '',
    author_name: bio.author_name ?? '',
    subject_name: bio.subject_name ?? null,
    biography_type: (bio.biography_type as 'autobiography' | 'memorial') ?? 'autobiography',
    content,
    content_freeflow: bio.content_freeflow ?? '',
    biography_mode: bio.biography_mode as 'sections' | 'freeflow',
    narrative_order: (bio.narrative_order as string[]) ?? null,
    final_version: bio.final_version ?? null,
    status: bio.status as string | undefined,
    created_at: bio.created_at ?? new Date().toISOString(),
    um_id: (bio as { um_id?: string | null }).um_id ?? null,
  };
}

export type FinalPdfArtifacts = {
  finalPdfUrl: string;
  /** Copertina catalogo da prima pagina PDF; null se render/upload JPEG fallisce. */
  listingCoverUrl: string | null;
};

/** Un libro occupa molta memoria (foto, caratteri): se ne crea uno alla volta. */
const pdfQueue = oneAtATime();

/** Il libro completo, senza filigrana. Non lo carica: serve anche a verificare che si possa produrre. */
export async function renderFinalPdf(
  svc: AnyClient,
  biographyId: string,
  contentLanguage: string
): Promise<ArrayBuffer> {
  return pdfQueue(async () => {
    const readiness = await checkBiographyPdfReadiness(biographyId, false, svc);
    if (readiness.issues.includes('unsupported-script')) {
      throw new Error('unsupported_script');
    }

    return generateBiographyPDF(await loadBiographyDataForPdfExport(svc, biographyId), {
      client: svc,
      language: contentLanguage,
      output: 'buffer',
      // Deposito permanente: l'indirizzo di risoluzione entra nel documento.
      // umIdBaseUrl() fallisce se la variabile manca, ed è voluto: meglio non
      // produrre il PDF finale che depositarne uno con l'indirizzo errato.
      umIdBaseUrl: umIdBaseUrl(),
    });
  });
}

/** Ricava la copertina del catalogo dalla prima pagina del libro e la carica. Consuma `pdf`. */
async function uploadListingCover(svc: AnyClient, biographyId: string, pdf: ArrayBuffer): Promise<string> {
  const jpeg = await withPdf(pdf, async (doc) => renderPdfPageToJpegBuffer(await doc.getPage(1)));
  const path = biographyFilePath(biographyId, 'cover');
  const { error } = await svc.storage.from(EXPORTS_BUCKET).upload(path, jpeg, {
    contentType: 'image/jpeg',
    upsert: true,
  });
  if (error) throw new Error(`listing_cover_upload_failed: ${error.message}`);
  return svc.storage.from(EXPORTS_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Rifà la sola copertina del catalogo dal libro già salvato, senza rigenerarlo. */
export async function restoreListingCover(svc: AnyClient, biographyId: string): Promise<void> {
  const { data, error } = await svc.storage.from(EXPORTS_BUCKET).download(biographyFilePath(biographyId, 'pdf'));
  if (error || !data) throw new Error(`final_pdf_unavailable: ${error?.message ?? 'empty'}`);
  const listing_cover_url = await uploadListingCover(svc, biographyId, await data.arrayBuffer());
  const { error: updateError } = await svc
    .from('biographies')
    .update({ listing_cover_url })
    .eq('id', biographyId)
    .eq('status', 'published');
  if (updateError) throw new Error(updateError.message);
}

/**
 * Genera il PDF definitivo, lo carica in `biography-exports/{id}/final.pdf` e ne ricava la
 * copertina del catalogo (`listing-cover.jpg`). Non aggiorna il database: lo fa il chiamante.
 */
export async function generateUploadFinalPdf(
  svc: AnyClient,
  biographyId: string,
  contentLanguage: string
): Promise<FinalPdfArtifacts> {
  const buf = await renderFinalPdf(svc, biographyId, contentLanguage);

  const pdfPath = biographyFilePath(biographyId, 'pdf');
  const { error: upErr } = await svc.storage.from(EXPORTS_BUCKET).upload(pdfPath, Buffer.from(buf), {
    contentType: 'application/pdf',
    upsert: true,
  });
  if (upErr) {
    console.error('[final-pdf-artifacts] upload error:', upErr);
    throw new Error('final_pdf_upload_failed');
  }
  const finalPdfUrl = svc.storage.from(EXPORTS_BUCKET).getPublicUrl(pdfPath).data.publicUrl;

  let listingCoverUrl: string | null = null;
  try {
    listingCoverUrl = await uploadListingCover(svc, biographyId, buf);
  } catch (e) {
    console.error('[final-pdf-artifacts] listing cover failed:', e);
  }

  return { finalPdfUrl, listingCoverUrl };
}
