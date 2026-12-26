/**
 * Biography publication lifecycle — DB `biographies.status` and helpers.
 * See ARCHITECTURE.md §6 / §6a for product behaviour.
 */

export const BIOGRAPHY_STATUS_VALUES = [
  'draft',
  'sections_complete',
  'final_version',
  'pdf_draft',
  'locked_pending_screening',
  'under_review',
  'published',
  'removed',
  'suspended_pending_verification',
  'revision_requested',
  'revision_pending_review',
  'revision_overdue',
] as const;

export type BiographyPublicationStatus = (typeof BIOGRAPHY_STATUS_VALUES)[number];

/**
 * Decisioni con cui una persona dello staff ha detto no (`returned`, `remove` e `hide` sono nomi
 * vecchi). Dopo una di queste l'autore può fare ricorso e il nuovo testo lo approva una persona.
 */
export const REFUSAL_DECISIONS: readonly string[] = ['request_edit', 'returned', 'removed', 'remove', 'hide'];

export function isBiographyPublicationStatus(s: string): s is BiographyPublicationStatus {
  return (BIOGRAPHY_STATUS_VALUES as readonly string[]).includes(s);
}

/**
 * Elenco CHIUSO degli stati in cui l'autore scrive il testo della scheda.
 * È lo stesso elenco della funzione SQL `author_text_writable_statuses()`
 * (supabase/migrations/20260930120150_author_text_whitelist.sql): un test li confronta.
 * Uno stato nuovo nasce bloccato finché non lo si aggiunge qui e in SQL di proposito.
 *
 * Fuori elenco, tra gli altri: `locked_pending_screening`, `under_review`,
 * `revision_pending_review`, `published`, `revision_overdue` (nessun percorso per
 * inviare la correzione), `removed`, `suspended_pending_verification`.
 */
export const AUTHOR_TEXT_WRITABLE_STATUSES = [
  'draft',
  'sections_complete',
  'final_version',
  'pdf_draft',
  'revision_requested',
] as const;

/** Stati in cui l'autore corregge il testo finale: `final_version` e `content_freeflow` restano uguali. */
export function isAuthorFinalTextStatus(status: string | null | undefined): boolean {
  return status === 'final_version' || status === 'pdf_draft';
}

/**
 * Colonne di testo di `biographies` protette dai trigger a01_ e lette
 * dall'impronta di pubblicazione. Stesso elenco di
 * `biographies_author_text_columns()` in SQL — un test blocca le divergenze.
 */
export const BIOGRAPHIES_AUTHOR_TEXT_COLUMNS = [
  'title',
  'content',
  'content_freeflow',
  'final_version',
  'narrative_order',
  'author_name',
  'subject_name',
  'name_as_written',
  'name_given',
  'name_family',
  'name_order',
  'name_romanized',
  'romanization_system',
  'content_html_legacy',
] as const;

/** Author may change body text in this state (not yet locked for screening, review or publication). */
export function isAuthorTextEditableStatus(status: BiographyPublicationStatus): boolean {
  return (AUTHOR_TEXT_WRITABLE_STATUSES as readonly string[]).includes(status);
}

/**
 * Controllo per le rotte server che scrivono testo con la chiave di servizio
 * (il trigger del database non le ferma). Una scheda congelata non si scrive mai.
 */
export function canAuthorWriteText(status: string | null | undefined, isFrozen?: boolean | null): boolean {
  if (isFrozen) return false;
  return typeof status === 'string' && (AUTHOR_TEXT_WRITABLE_STATUSES as readonly string[]).includes(status);
}

/**
 * Definitive text lock after final PDF approval, before/during AI screening.
 * Distinct from `under_review` (human queue after AI flags).
 */
export function isLockedPendingScreeningStatus(status: BiographyPublicationStatus): boolean {
  return status === 'locked_pending_screening';
}

/**
 * Treat like legacy "final or published" for PDF body source (`final_version` field) and export gates.
 */
export function isFinalVersionSourceStatus(status: BiographyPublicationStatus): boolean {
  return (
    status === 'final_version' ||
    status === 'published' ||
    status === 'pdf_draft' ||
    status === 'locked_pending_screening'
  );
}

/**
 * Editor / section read-only flags that mirror `under_review` (full lock until partial revision unlock is implemented).
 */
export function isReviewOrScreeningLockStatus(status: BiographyPublicationStatus): boolean {
  return (
    status === 'under_review' ||
    status === 'locked_pending_screening' ||
    status === 'revision_pending_review'
  );
}

/** Not in the public catalog. Memorials inside provisional_until stay published. */
export function isHiddenFromPublicCatalog(status: BiographyPublicationStatus): boolean {
  return (
    status === 'revision_requested' ||
    status === 'revision_pending_review' ||
    status === 'revision_overdue' ||
    status === 'suspended_pending_verification' ||
    status === 'removed'
  );
}
