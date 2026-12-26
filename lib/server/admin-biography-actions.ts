import type { RejectedPassage, StaffDecision } from '@/lib/moderation/types';
import type { BiographyPublicationStatus } from '@/lib/publication-state';
import { grantMoreTime } from '@/lib/server/completion-deadline';
import { fetchProfileEmailContext, notifyAuthorPublicationEmail } from '@/lib/server/email/publication-helpers';
import { decideCase, type DecisionResult } from '@/lib/server/moderation-decide-pipeline';
import { AUTHOR_NOTICES, type AuthorNotice } from '@/lib/server/moderation-notices';
import { logStaffAction } from '@/lib/server/moderation-register';
import { moveBiography } from '@/lib/server/publication-transition';
import { NOTICES, insertNotification, textFor } from '@/lib/server/notifications';
import type { AnyClient } from '@/lib/server/service-client';
import { normalizeEmailLocale } from '@shared/email/locale';

/**
 * Scritture dello staff sulle colonne riservate di `biographies` (stato,
 * congelamento, presa in carico). Prima le faceva il browser con la sessione
 * dello staff; dopo la migrazione 20260930120000 le colonne riservate si
 * scrivono solo dal server (ruolo di servizio), quindi passano da qui.
 */
export const ADMIN_BIOGRAPHY_ACTIONS = [
  'claim_review',
  'approve',
  'reject',
  'freeze',
  'unfreeze',
  'extend_deadline',
  'reopen_revision',
  'force_publish',
  'set_draft',
  'remove',
  'restore',
] as const;

export type AdminBiographyAction = (typeof ADMIN_BIOGRAPHY_ACTIONS)[number];

type Decision = {
  decision: StaffDecision;
  closes: 'all' | 'screening';
  from?: readonly BiographyPublicationStatus[];
  to?: BiographyPublicationStatus;
  forced?: boolean;
  notice?: AuthorNotice;
};

/** Approvare e rimandare hanno senso solo finché la scheda aspetta una persona. */
const WAITING: readonly BiographyPublicationStatus[] = [
  'under_review',
  'locked_pending_screening',
  'revision_pending_review',
];

/** Le azioni che sono decisioni. Una segnalazione di un lettore non esaminata resta aperta, salvo rimozione. */
const DECISIONS: Partial<Record<AdminBiographyAction, Decision>> = {
  approve: { decision: 'publish', closes: 'screening', from: WAITING },
  reject: { decision: 'request_edit', closes: 'screening', from: WAITING, to: 'draft' },
  force_publish: { decision: 'publish', closes: 'screening', forced: true, notice: AUTHOR_NOTICES.publishedByStaff },
  set_draft: { decision: 'request_edit', closes: 'screening', to: 'draft', notice: AUTHOR_NOTICES.backToDraft },
  remove: { decision: 'removed', closes: 'all', notice: AUTHOR_NOTICES.removedByStaff },
};

export async function applyAdminBiographyAction(
  service: AnyClient,
  params: {
    biographyId: string;
    action: AdminBiographyAction;
    actorId: string;
    note?: string;
    rejectedPassages?: RejectedPassage[];
    now?: Date;
  }
): Promise<DecisionResult> {
  const { biographyId, action, actorId, now } = params;
  const nowIso = (now ?? new Date()).toISOString();

  const decision = DECISIONS[action];
  if (decision) {
    return decideCase(service, {
      biographyId,
      actorId,
      action,
      ...decision,
      note: params.note,
      rejectedPassages: params.rejectedPassages,
      now,
    });
  }

  if (action === 'claim_review') {
    const { error } = await service
      .from('biographies')
      .update({ reviewed_by: actorId, reviewed_at: nowIso })
      .eq('id', biographyId);
    return { error: error?.message ?? null };
  }

  const { data: before, error: readError } = await service
    .from('biographies')
    .select('user_id, status')
    .eq('id', biographyId)
    .maybeSingle();
  if (readError) return { error: readError.message };
  if (!before) return { error: 'Biography not found' };
  const { user_id: authorId, status } = before as { user_id: string | null; status: string };

  let notice: AuthorNotice | null = null;
  if (action === 'extend_deadline') {
    if (!(await grantMoreTime(service, biographyId, now))) return { error: 'No deadline to extend' };
  } else if (action === 'unfreeze' && (await grantMoreTime(service, biographyId, now, { onlyPaused: true }))) {
    // Togliere la pausa senza spostare la data la farebbe tornare il giorno dopo: qui è già spostata.
    notice = AUTHOR_NOTICES.unfrozen;
  } else if (action === 'reopen_revision') {
    if (status !== 'revision_overdue') return { error: null, conflict: true };
    // Solo l'ultima richiesta: i casi vecchi, con la stessa data, manderebbero promemoria doppi.
    const { data: last, error: lastError } = await service
      .from('moderation_reports')
      .select('id')
      .eq('biography_id', biographyId)
      .not('author_revision_requested_at', 'is', null)
      .order('author_revision_requested_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (lastError) return { error: lastError.message };
    // Prima il termine, poi lo stato: con la data vecchia il giro notturno la richiuderebbe subito.
    if (last) {
      const { error } = await service
        .from('moderation_reports')
        .update({
          author_revision_requested_at: nowIso,
          author_reminder_7_sent_at: null,
          author_reminder_25_sent_at: null,
        })
        .eq('id', (last as { id: string }).id);
      if (error) return { error: error.message };
    }
    if (!(await moveBiography(service, biographyId, ['revision_overdue'], { status: 'revision_requested' }))) {
      return { error: null, conflict: true };
    }
    notice = AUTHOR_NOTICES.revisionRequested;
  } else {
    const patch =
      action === 'freeze'
        ? { is_frozen: true, frozen_at: nowIso, frozen_reason: 'admin_action' }
        : action === 'unfreeze'
          ? { is_frozen: false, frozen_at: null, frozen_reason: null }
          : { status: 'draft' };
    const { data: changed, error } = await service
      .from('biographies')
      .update(patch)
      .eq('id', biographyId)
      .eq('status', action === 'restore' ? 'removed' : status)
      .select('id')
      .maybeSingle();
    if (error) return { error: error.message };
    if (!changed) return { error: null, conflict: true };
    notice =
      action === 'freeze' ? AUTHOR_NOTICES.frozen : action === 'unfreeze' ? AUTHOR_NOTICES.unfrozen : AUTHOR_NOTICES.restored;
  }

  const newStatus = action === 'restore' ? 'draft' : action === 'reopen_revision' ? 'revision_requested' : null;
  await logStaffAction(service, {
    actorId,
    action,
    biographyId,
    details: {
      ...(newStatus ? { old_status: status, new_status: newStatus } : {}),
      ...(authorId === actorId ? { own_biography: true } : {}),
    },
  });
  const result: DecisionResult = { error: null, ...(newStatus ? { status: newStatus } : {}) };
  if (!authorId) return result;
  if (!notice) {
    // Più tempo per concludere: basta l'avviso nell'app, la nuova data è nella Home.
    const { locale } = await fetchProfileEmailContext(service, authorId);
    await insertNotification(service, {
      userId: authorId,
      message: textFor(NOTICES.completionExtended, normalizeEmailLocale(locale)),
      link: '/dashboard',
    });
    return result;
  }
  const notified = await notifyAuthorPublicationEmail({
    client: service,
    authorId,
    biographyId,
    templateId: notice.templateId,
    notificationMessage: notice.text,
  });
  return notified === false ? { ...result, notified: false } : result;
}
