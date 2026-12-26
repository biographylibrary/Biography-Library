import type { Translations } from '@/lib/i18n/translations';

/**
 * Che cosa dire all'autore quando una rotta di pubblicazione rifiuta. I codici sono quelli di
 * `app/api/publication/*` e `app/api/review/submit`; il campo `message` del server è in inglese
 * e non si mostra mai: un codice sconosciuto diventa il messaggio generico.
 */
export function publicationErrorMessage(
  response: { status: number; error?: string },
  t: Translations,
  /** Dipendono dalla biografia: per un'edizione la copertina sta nell'originale, e il blocco può essere una pausa. */
  notices: { cover: string; frozen: string }
): string {
  if (response.status === 429) return t.toast.tooManyRequests;
  switch (response.error) {
    case 'missing_cover':
      return notices.cover;
    case 'frozen':
      return notices.frozen;
    case 'original_not_published':
      return t.textLanguage.originalNotPublished;
    case 'translation_identical_to_original':
      return t.textLanguage.translationIdentical;
    case 'unsupported_script':
      return t.umId.unsupportedScript;
    case 'drafts_required':
      return t.editor.reviewPublication.approveDisabledHint;
    case 'photo_unavailable':
      return t.exportDialog.photoUnavailable;
    case 'book_parts_unavailable':
      return t.exportDialog.bookPartsUnavailable;
    case 'record_unavailable':
      return t.exportDialog.recordUnavailable;
    case 'final_pdf_failed':
      return t.editor.reviewPublication.finalPdfFailed;
    case 'text_changed':
      return t.editor.reviewPublication.textChanged;
    case 'invalid_status':
      return t.editor.statusChanged;
    case 'missing_final_text':
      return t.editor.finalTextMissing;
    default:
      return t.toast.requestFailed;
  }
}
