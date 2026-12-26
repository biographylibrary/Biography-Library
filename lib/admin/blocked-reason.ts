import type { Translations } from '@/lib/i18n/translations';

/** Perché il server non ha eseguito una decisione dello staff, nella lingua di chi legge. */
export function blockedReason(t: Translations, code: string | null): string | null {
  switch (code) {
    case 'text_changed_since_screening':
    case 'no_screening_record':
      return t.admin.reviewNeedsNewCheck;
    case 'frozen':
      return t.admin.moderationFrozen;
    case 'original_not_published':
      return t.admin.moderationOriginalNotPublished;
    case 'status_changed':
    case 'already_decided':
    case 'already_assigned':
      return t.admin.moderationConflictError;
    default:
      return null;
  }
}
