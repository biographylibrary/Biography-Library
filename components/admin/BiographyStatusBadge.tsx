'use client';

import type { Translations } from '@/lib/i18n/translations';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { isBiographyPublicationStatus, type BiographyPublicationStatus } from '@/lib/publication-state';

const NEUTRAL =
  'bg-brand-beigeBg text-brand-ink border-brand-greenDark/25 dark:bg-brand-ink/30 dark:text-brand-beigeLight dark:border-brand-greenDark/40';

/** Ogni stato ha la sua voce: aggiungerne uno senza etichetta non compila. */
const STATUS: Record<BiographyPublicationStatus, { tone: string; label: (t: Translations) => string }> = {
  draft: { tone: NEUTRAL, label: (t) => t.admin.bioStatusDraft },
  sections_complete: { tone: NEUTRAL, label: (t) => t.admin.bioStatusSectionsComplete },
  final_version: { tone: NEUTRAL, label: (t) => t.admin.bioStatusFinalVersion },
  pdf_draft: { tone: 'tone-warning', label: (t) => t.admin.bioStatusPdfDraft },
  locked_pending_screening: { tone: 'tone-info', label: (t) => t.admin.bioStatusLockedPendingScreening },
  under_review: { tone: 'tone-warning', label: (t) => t.admin.bioStatusUnderReview },
  published: { tone: 'tone-success', label: (t) => t.admin.bioStatusPublished },
  removed: { tone: 'tone-danger', label: (t) => t.admin.bioStatusRemoved },
  suspended_pending_verification: { tone: 'tone-danger', label: (t) => t.admin.bioStatusSuspendedPendingVerification },
  revision_requested: { tone: 'tone-warning', label: (t) => t.admin.bioStatusRevisionRequested },
  revision_pending_review: { tone: 'tone-warning', label: (t) => t.admin.bioStatusRevisionPendingReview },
  revision_overdue: { tone: 'tone-danger', label: (t) => t.admin.bioStatusRevisionOverdue },
};

export function biographyStatusLabel(status: string, t: Translations): string {
  return isBiographyPublicationStatus(status) ? STATUS[status].label(t) : status;
}

export function BiographyStatusBadge({ status }: { status: string }) {
  const { t } = useTranslation();
  const tone = isBiographyPublicationStatus(status) ? STATUS[status].tone : NEUTRAL;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs border whitespace-nowrap ${tone}`}>
      {biographyStatusLabel(status, t)}
    </span>
  );
}
