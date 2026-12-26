import type { SupabaseClient } from '@supabase/supabase-js';
import { storedToPlainText } from '@/lib/archive-markdown';
import { isChunkLoadError } from '@/lib/chunk-load-error';
import { resolveMediaOwnerId, type MediaOwnerClient } from '@/lib/edition-media-owner';
import type { Translations } from '@/lib/i18n/translations';
import { isPdfScriptCovered } from '@/lib/pdf/covered-scripts';
import { PHOTO_BUCKET, storagePathFromFileUrl } from '@/lib/photo-path';
import { supabase } from '@/lib/supabase';

/**
 * Controlli e messaggi del PDF senza il motore che lo disegna: le pagine li usano al caricamento,
 * mentre `lib/pdf-export.ts` si carica solo quando serve il libro.
 */

export type PdfSupabase = SupabaseClient<any, any, any>;

export type PdfReadinessIssue =
  | 'missing-cover'
  | 'cover-unreachable'
  | 'missing-title'
  | 'missing-author'
  | 'missing-content'
  | 'missing-mode'
  | 'unsupported-script';

/** Codici con cui il motore si ferma, nel campo `message` dell'errore. */
export type PdfErrorCode =
  | 'MISSING_BIOGRAPHY_ID'
  | 'MISSING_COVER_PHOTO'
  | 'FONT_LOAD_FAILED'
  | 'PHOTO_UNAVAILABLE'
  | 'BOOK_PARTS_UNAVAILABLE'
  | 'RECORD_UNAVAILABLE';

export function pdfError(code: PdfErrorCode, cause?: unknown): Error {
  return new Error(code, cause === undefined ? undefined : { cause });
}

/** `coverWarning`: per un'edizione la copertina si carica nell'originale, quindi il testo lo sceglie chi chiama. */
export function getPdfReadinessMessage(
  issue: PdfReadinessIssue,
  t: Translations,
  coverWarning: string = t.exportDialog.noCoverPhotoWarning
): string {
  switch (issue) {
    case 'missing-cover':
      return coverWarning;
    case 'cover-unreachable':
      return t.exportDialog.coverUnreachable;
    case 'missing-title':
      return t.exportDialog.missingTitle;
    case 'missing-author':
      return t.exportDialog.missingAuthor;
    case 'missing-content':
      return t.exportDialog.missingText;
    case 'unsupported-script':
      return t.umId.unsupportedScript;
    case 'missing-mode':
      return t.exportDialog.exportError;
  }
}

export function pdfErrorMessage(
  error: unknown,
  t: Translations,
  coverWarning: string = t.exportDialog.noCoverPhotoWarning
): string {
  if (isChunkLoadError(error)) return t.errors.appUpdated;
  switch ((error as Error | null)?.message as PdfErrorCode | undefined) {
    case 'MISSING_COVER_PHOTO':
      return coverWarning;
    case 'FONT_LOAD_FAILED':
      return t.exportDialog.fontLoadError;
    case 'PHOTO_UNAVAILABLE':
      return t.exportDialog.photoUnavailable;
    case 'BOOK_PARTS_UNAVAILABLE':
      return t.exportDialog.bookPartsUnavailable;
    case 'RECORD_UNAVAILABLE':
      return t.exportDialog.recordUnavailable;
    default:
      return t.exportDialog.exportError;
  }
}

/** Indirizzo temporaneo di una foto: il contenitore è privato. */
export async function signedPhotoUrl(client: PdfSupabase, fileUrl: string): Promise<string> {
  const { data } = await client.storage
    .from(PHOTO_BUCKET)
    .createSignedUrl(storagePathFromFileUrl(fileUrl), 300);
  return data?.signedUrl || fileUrl;
}

export async function checkPdfPreflight(
  biographyId: string,
  client: PdfSupabase = supabase as PdfSupabase
): Promise<{ ready: boolean; reason: 'missing-cover' | 'ok' }> {
  const mediaOwnerId = await resolveMediaOwnerId(client as unknown as MediaOwnerClient, biographyId);
  const { data } = await client
    .from('biography_media')
    .select('id')
    .eq('biography_id', mediaOwnerId)
    .in('layout', ['cover', 'cover_a5'])
    .limit(1)
    .maybeSingle();
  if (!data) return { ready: false, reason: 'missing-cover' };
  return { ready: true, reason: 'ok' };
}

export async function checkBiographyPdfReadiness(
  biographyId: string,
  checkCoverReachability = false,
  client: PdfSupabase = supabase as PdfSupabase
): Promise<{ ok: boolean; issues: PdfReadinessIssue[] }> {
  const issues: PdfReadinessIssue[] = [];

  const { data: bio } = await client
    .from('biographies')
    .select('title, author_name, subject_name, biography_type, biography_mode, content, content_freeflow')
    .eq('id', biographyId)
    .maybeSingle();

  if (!bio) {
    return { ok: false, issues: ['missing-content'] };
  }

  if (bio.biography_type === 'memorial') {
    const subject = bio.subject_name?.trim() || bio.title?.trim();
    if (!subject) issues.push('missing-title');
  } else if (!bio.title?.trim()) {
    issues.push('missing-title');
  }
  if (!bio.author_name?.trim()) issues.push('missing-author');
  if (!bio.biography_mode) issues.push('missing-mode');

  const mode = bio.biography_mode as 'sections' | 'freeflow' | undefined;
  const hasText =
    mode === 'freeflow'
      ? !!bio.content_freeflow?.trim()
      : mode === 'sections'
      ? Object.values((bio.content as Record<string, { text: string }>) ?? {}).some(
          (s) => storedToPlainText(s?.text ?? '').trim().length > 0
        )
      : false;

  if (!hasText) issues.push('missing-content');

  const mediaOwnerId = await resolveMediaOwnerId(client as unknown as MediaOwnerClient, biographyId);
  const { data: coverRow } = await client
    .from('biography_media')
    .select('id, file_url')
    .eq('biography_id', mediaOwnerId)
    .in('layout', ['cover', 'cover_a5'])
    .limit(1)
    .maybeSingle();

  if (!coverRow) {
    issues.push('missing-cover');
  } else if (checkCoverReachability && coverRow.file_url) {
    try {
      const signedUrl = await signedPhotoUrl(client, coverRow.file_url);
      const resp = await fetch(signedUrl, { method: 'HEAD' });
      if (!resp.ok) issues.push('cover-unreachable');
    } catch {
      issues.push('cover-unreachable');
    }
  }

  // Fail-open script check: separate query so a missing column never breaks PDF.
  // Covered by bundled Noto Serif: Latn, Cyrl, Grek. Emit only on positive unsupported read.
  try {
    const { data: scriptRow, error: scriptError } = await client
      .from('biographies')
      .select('record_script')
      .eq('id', biographyId)
      .maybeSingle();
    if (
      !scriptError &&
      scriptRow?.record_script &&
      typeof scriptRow.record_script === 'string' &&
      scriptRow.record_script.trim() !== '' &&
      !isPdfScriptCovered(scriptRow.record_script)
    ) {
      issues.push('unsupported-script');
    }
  } catch {
    // ignore — behave as before
  }

  return { ok: issues.length === 0, issues };
}
