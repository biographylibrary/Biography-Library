import { isPdfScriptCovered } from '@/lib/pdf/covered-scripts';
import { resolveRecordLanguageTag } from '@/lib/record-language';
import { biographyHasCoverPhoto } from '@/lib/server/edition-cover-check';
import { listPublishedBiographies } from '@/lib/server/publication-list';
import type { AnyClient } from '@/lib/server/service-client';

/** File mancanti rifatti a ogni giro del lavoro giornaliero: un PDF costa qualche secondo. */
const MAX_RETRIES_PER_RUN = 10;

const messageOf = (err: unknown) => (err instanceof Error ? err.message : String(err));

/**
 * Scrive i file definitivi di una scheda PUBBLICATA: testo, Word e, se la scrittura è coperta e
 * c'è la copertina, PDF e copertina del catalogo. Si fa dopo la pubblicazione perché solo allora
 * esistono identificativo e data. Se un file non riesce, gli altri si scrivono lo stesso.
 */
export async function refreshPublishedFiles(
  svc: AnyClient,
  biographyId: string,
  options: { textOnly?: boolean } = {}
): Promise<void> {
  const { data, error } = await svc
    .from('biographies')
    .select('status, record_script, record_language_tag')
    .eq('id', biographyId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  const bio = data as { status?: string; record_script?: string | null; record_language_tag?: string | null } | null;
  if (bio?.status !== 'published') return;

  const errors: string[] = [];
  try {
    const { generateAndStorePermanenceTextExports } = await import('@/lib/server/permanence-stored-exports');
    await generateAndStorePermanenceTextExports(svc, biographyId);
  } catch (err) {
    errors.push(messageOf(err));
  }

  if (!options.textOnly && isPdfScriptCovered(bio.record_script) && (await biographyHasCoverPhoto(svc, biographyId))) {
    try {
      const { generateUploadFinalPdf } = await import('@/lib/server/final-pdf-artifacts');
      const files = await generateUploadFinalPdf(svc, biographyId, resolveRecordLanguageTag(bio));
      const { error: urlError } = await svc
        .from('biographies')
        .update({
          final_pdf_url: files.finalPdfUrl,
          ...(files.listingCoverUrl ? { listing_cover_url: files.listingCoverUrl } : {}),
        })
        .eq('id', biographyId)
        .eq('status', 'published');
      if (urlError) throw new Error(urlError.message);
    } catch (err) {
      errors.push(messageOf(err));
    }
  }
  if (errors.length > 0) throw new Error(`published_files_failed: ${errors.join('; ')}`);
}

/**
 * Lavoro comune a tutte le vie di pubblicazione: file definitivi e copia di conservazione.
 * Non annulla mai la pubblicazione: l'errore va nel registro e riprova il lavoro giornaliero
 * (app/api/cron/archive-packages).
 */
export async function afterPublication(svc: AnyClient, biographyId: string): Promise<void> {
  try {
    await refreshPublishedFiles(svc, biographyId);
  } catch (err) {
    console.error('[after-publication] files not ready', biographyId, messageOf(err));
  }
  try {
    const { data, error } = await svc
      .from('biographies')
      .select('translation_of')
      .eq('id', biographyId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    const originalId = (data as { translation_of?: string | null } | null)?.translation_of || null;
    const { syncArchivePackage } = await import('@/lib/server/archive-package-store');
    // Una traduzione non ha un pacchetto suo: entra in quello dell'originale.
    await syncArchivePackage(svc, originalId ?? biographyId, originalId ? 'edition_published' : 'publication');
  } catch (err) {
    console.error('[after-publication] archive package not stored', biographyId, messageOf(err));
  }
}

/** Lavoro giornaliero: rifà i file delle schede pubblicate che ne sono rimaste senza. */
export async function retryMissingFiles(svc: AnyClient): Promise<{ refreshed: number; failed: string[] }> {
  const rows = await listPublishedBiographies<{
    id: string;
    published_at?: string | null;
    record_script?: string | null;
    final_pdf_url?: string | null;
    listing_cover_url?: string | null;
    export_txt_url?: string | null;
    export_docx_url?: string | null;
  }>(svc, 'id, published_at, record_script, final_pdf_url, listing_cover_url, export_txt_url, export_docx_url');
  rows.sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? ''));

  let refreshed = 0;
  const failed: string[] = [];
  for (const row of rows) {
    if (refreshed + failed.length >= MAX_RETRIES_PER_RUN) break;
    const textMissing = !row.export_txt_url || !row.export_docx_url;
    const pdfMissing =
      !row.final_pdf_url && isPdfScriptCovered(row.record_script) && (await biographyHasCoverPhoto(svc, row.id));
    const coverMissing = !!row.final_pdf_url && !row.listing_cover_url;
    if (!textMissing && !pdfMissing && !coverMissing) continue;
    try {
      if (textMissing || pdfMissing) await refreshPublishedFiles(svc, row.id, { textOnly: !pdfMissing });
      if (coverMissing) {
        const { restoreListingCover } = await import('@/lib/server/final-pdf-artifacts');
        await restoreListingCover(svc, row.id);
      }
      refreshed += 1;
    } catch (err) {
      console.error('[after-publication] retry failed', row.id, messageOf(err));
      failed.push(row.id);
    }
  }
  return { refreshed, failed };
}
