import { purgeAgentMemoryForBiography } from '@/lib/agents/purge-agent-memory';
import {
  OPEN_REPORT_STATUSES,
  isReaderReport,
  type ModeratorNotes,
  type RejectedPassage,
  type StaffDecision,
} from '@/lib/moderation/types';
import type { BiographyPublicationStatus } from '@/lib/publication-state';
import { afterPublication } from '@/lib/server/after-publication';
import { leaveTimeForCorrections } from '@/lib/server/completion-deadline';
import { editionOriginalBlock } from '@/lib/server/edition-publish';
import { notifyAuthorPublicationEmail } from '@/lib/server/email/publication-helpers';
import { AUTHOR_NOTICES, withLines, type AuthorNotice } from '@/lib/server/moderation-notices';
import { logStaffAction, writeModerationMessage } from '@/lib/server/moderation-register';
import { publicationDates } from '@/lib/server/publication-dates';
import { checkPublishGate, gatedPublish } from '@/lib/server/publication-fingerprint';
import { moveBiography } from '@/lib/server/publication-transition';
import { runAfterResponse } from '@/lib/server/run-after-response';
import type { AnyClient } from '@/lib/server/service-client';
import { ensureUmIdFor } from '@/lib/server/um-id-registry';

export type DecisionResult = {
  error: string | null;
  /** Qualcuno ha deciso prima, o la scheda non è più nello stato visto da chi decide. */
  conflict?: boolean;
  /** Rifiuto con un codice da spiegare nella lingua di chi legge. */
  blocked?: { code: string; message: string };
  status?: string;
  /** `false`: la decisione vale, ma l'email all'autore non è partita. */
  notified?: boolean;
};

export type ClaimServerResult = {
  error: string | null;
  claimed: boolean;
  claimedByName?: string | null;
};

type ReportRow = {
  id: string;
  status: string;
  origin: string | null;
  reporter_id: string | null;
  decision: string | null;
  decided_by: string | null;
  decided_at: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  assigned_to: string | null;
  assigned_moderator_id: string | null;
  author_revision_requested_at: string | null;
  biography_status_before_decision: string | null;
  moderator_notes: ModeratorNotes | null;
};

const REPORT_COLUMNS =
  'id, status, origin, reporter_id, decision, decided_by, decided_at, reviewed_by, reviewed_at, assigned_to, ' +
  'assigned_moderator_id, author_revision_requested_at, biography_status_before_decision, moderator_notes';

/** Stato in cui una decisione porta la scheda. `null`: resta dov'è. */
export function statusAfterDecision(
  decision: StaffDecision,
  status: string,
  readerReport: boolean,
): BiographyPublicationStatus | null {
  switch (decision) {
    case 'publish':
    case 'publish_warning':
      return status === 'published' ? null : 'published';
    case 'removed':
      return status === 'removed' ? null : 'removed';
    case 'request_edit':
      // Era già pubblica: la correzione passa dai 30 giorni del Regolamento, non da una bozza qualsiasi.
      return status === 'suspended_pending_verification' ||
        status.startsWith('revision_') ||
        (status === 'published' && readerReport)
        ? 'revision_requested'
        : 'draft';
    case 'no_action':
      return null;
  }
}

function defaultNotice(decision: StaffDecision, to: BiographyPublicationStatus | null): AuthorNotice | null {
  switch (decision) {
    case 'publish':
      return to ? AUTHOR_NOTICES.approved : null;
    case 'publish_warning':
      return AUTHOR_NOTICES.publishedWarning;
    case 'request_edit':
      return to === 'revision_requested' ? AUTHOR_NOTICES.revisionRequested : AUTHOR_NOTICES.returned;
    case 'removed':
      return AUTHOR_NOTICES.removed;
    case 'no_action':
      return null;
  }
}

/**
 * Unico modo in cui lo staff decide su una scheda: cambia lo stato, chiude i casi che la decisione
 * risolve, lascia traccia di chi ha deciso e avvisa l'autore. La usano la coda di revisione, il
 * pannello delle segnalazioni e l'elenco delle biografie. Autore, stato di partenza e stato di
 * arrivo si leggono o si ricavano qui, mai dal browser.
 */
export async function decideCase(
  service: AnyClient,
  params: {
    biographyId: string;
    decision: StaffDecision;
    actorId: string;
    /** Nome dell'azione nel registro. */
    action: string;
    /** Un caso solo, tutti quelli aperti, oppure quelli del controllo prima della pubblicazione. */
    closes: { reportId: string } | 'all' | 'screening';
    /** Stati da cui la decisione ha senso: fuori da questi qualcuno ha già deciso. */
    from?: readonly string[];
    /** Stato di arrivo scelto dall'azione, al posto di quello ricavato. */
    to?: BiographyPublicationStatus;
    forced?: boolean;
    notice?: AuthorNotice;
    note?: string;
    rejectedPassages?: RejectedPassage[];
    now?: Date;
  },
): Promise<DecisionResult> {
  const { biographyId, decision, actorId, closes } = params;
  const nowIso = (params.now ?? new Date()).toISOString();
  const note = params.note?.trim() ?? '';
  const passages = params.rejectedPassages ?? [];

  const [{ data: bioRow, error: bioError }, { data: openRows, error: reportsError }] = await Promise.all([
    service.from('biographies').select('user_id, status, translation_of').eq('id', biographyId).maybeSingle(),
    service
      .from('moderation_reports')
      .select(REPORT_COLUMNS)
      .eq('biography_id', biographyId)
      .in('status', [...OPEN_REPORT_STATUSES]),
  ]);
  if (bioError || reportsError) return { error: (bioError ?? reportsError)!.message };
  if (!bioRow) return { error: 'Biography not found' };
  const { user_id: authorId, status: from, translation_of: originalId } = bioRow as {
    user_id: string | null;
    status: BiographyPublicationStatus;
    translation_of: string | null;
  };

  const reports = ((openRows ?? []) as unknown as ReportRow[]).filter((report) =>
    closes === 'all' ? true : closes === 'screening' ? !isReaderReport(report) : report.id === closes.reportId,
  );
  if (typeof closes === 'object' && reports.length === 0) return { error: null, conflict: true };
  if (params.from && !params.from.includes(from)) return { error: null, conflict: true };

  const target = params.to ?? statusAfterDecision(decision, from, reports.some(isReaderReport));
  const to = target === from ? null : target;

  if (!to && reports.length === 0) return { error: null, status: from };

  // Prima di chiudere il caso: il testo deve essere quello che lo screening ha esaminato, la scheda
  // non bloccata e, per una traduzione, l'originale pubblicato. La pubblicazione forzata salta i confronti.
  if (to === 'published' && !params.forced) {
    const original = await editionOriginalBlock(service, biographyId);
    if (original) return { error: original.message, blocked: { code: original.error, message: original.message } };
    const gate = await checkPublishGate(service, { biographyId, mode: 'human_approval' });
    if (!gate.ok) return { error: gate.message, blocked: { code: gate.code, message: gate.message } };
  }

  /** `previous: null`: caso aperto e deciso qui, senza niente da ripristinare. */
  const closed: Array<{ id: string; previous: Partial<ReportRow> | null }> = [];
  /** La scheda non è cambiata: i casi tornano com'erano, altrimenti nessuno potrebbe più deciderli. */
  const reopen = async () => {
    for (const { id, previous } of closed) {
      const table = service.from('moderation_reports');
      const { error } = await (previous ? table.update(previous) : table.delete())
        .eq('id', id)
        .eq('decided_at', nowIso);
      if (error) console.error('[decide-case] report not reopened', id, error.message);
    }
  };

  for (const report of reports) {
    const { id, origin: _origin, reporter_id: _reporter, ...previous } = report;
    const { data, error } = await service
      .from('moderation_reports')
      .update({
        status: 'decided',
        decision,
        decided_by: actorId,
        decided_at: nowIso,
        reviewed_by: null,
        reviewed_at: null,
        assigned_to: actorId,
        assigned_moderator_id: actorId,
        // Lo stato a cui tornare se un ricorso sarà accolto: chi ha aperto il caso può averlo già salvato.
        ...(to && !report.biography_status_before_decision ? { biography_status_before_decision: from } : {}),
        ...(to === 'revision_requested' ? { author_revision_requested_at: nowIso } : {}),
        // Il motivo per l'autore sostituisce quello di prima; le note interne (`text`) restano.
        ...(decision === 'request_edit'
          ? { moderator_notes: { ...(report.moderator_notes ?? {}), note, rejectedPassages: passages } }
          : {}),
      })
      .eq('id', id)
      .in('status', [...OPEN_REPORT_STATUSES])
      .select('id')
      .maybeSingle();
    if (error || (!data && typeof closes === 'object')) {
      await reopen();
      return error ? { error: error.message } : { error: null, conflict: true };
    }
    if (data) closed.push({ id, previous });
  }

  // Il ricorso dell'autore vive sul caso deciso: una rimozione senza segnalazioni ne ha bisogno di uno.
  if (to === 'removed' && closed.length === 0) {
    const { data, error } = await service
      .from('moderation_reports')
      .insert({
        biography_id: biographyId,
        report_type: 'other',
        origin: 'staff',
        status: 'decided',
        decision,
        decided_by: actorId,
        decided_at: nowIso,
        assigned_to: actorId,
        assigned_moderator_id: actorId,
        biography_status_before_decision: from,
      })
      .select('id')
      .single();
    if (error || !data) return { error: error?.message ?? 'decision_failed' };
    closed.push({ id: (data as { id: string }).id, previous: null });
  }

  if (to) {
    const patch: Record<string, unknown> = { status: to, reviewed_by: null, reviewed_at: null };
    let moved = true;
    let failure: DecisionResult | null = null;
    try {
      if (to === 'published') {
        Object.assign(patch, await publicationDates(service, biographyId, nowIso));
        const published = await gatedPublish(
          service,
          { biographyId, mode: params.forced ? 'forced' : 'human_approval', actorId },
          async () => {
            if (!originalId) await ensureUmIdFor(service, biographyId);
            moved = await moveBiography(service, biographyId, [from], patch);
            return moved ? null : 'status_changed';
          },
        );
        if (!published.ok) {
          failure = published.blocked
            ? { error: published.message, blocked: { code: published.code, message: published.message } }
            : { error: published.error };
        }
      } else {
        moved = await moveBiography(service, biographyId, [from], patch);
      }
    } catch (err) {
      failure = { error: err instanceof Error ? err.message : 'decision_failed' };
    }
    if (!moved) failure = { error: null, conflict: true };
    if (failure) {
      await reopen();
      return failure;
    }
  }

  // Da qui la decisione è presa: un passo che non riesce si registra, non la annulla.
  if (to === 'published') {
    runAfterResponse(() => afterPublication(service, biographyId));
    try {
      await purgeAgentMemoryForBiography(service, biographyId);
    } catch (err) {
      console.error('[decide-case] purgeAgentMemory failed', err);
    }
  }
  if (to === 'draft' && decision === 'request_edit') {
    await leaveTimeForCorrections(service, biographyId, params.now);
  }

  for (const report of closed) {
    try {
      await writeModerationMessage(service, {
        reportId: report.id,
        senderId: actorId,
        recipientId: authorId,
        message: `Decision ${decision}. Biography status: ${to ?? 'unchanged'}. ${note}`.trim(),
      });
    } catch (err) {
      console.error('[decide-case] register', report.id, err);
    }
  }
  await logStaffAction(service, {
    actorId,
    action: params.action,
    biographyId,
    details: {
      decision,
      old_status: from,
      new_status: to ?? from,
      report_ids: closed.map((report) => report.id),
      ...(authorId === actorId ? { own_biography: true } : {}),
    },
  });

  const status = to ?? from;
  const notice = (to ? params.notice : null) ?? defaultNotice(decision, to);
  if (!notice || !authorId) return { error: null, status };
  const lines = decision === 'request_edit' ? [note, ...passages.map((p) => `- ${p.ai_reason}`)].filter(Boolean) : [];
  const notified = await notifyAuthorPublicationEmail({
    client: service,
    authorId,
    biographyId,
    templateId: notice.templateId,
    vars: lines.length > 0 ? { reviewerMessage: note } : undefined,
    notificationMessage: withLines(notice.text, lines),
  });
  return notified === false ? { error: null, status, notified: false } : { error: null, status };
}

export async function claimReportReview(
  service: AnyClient,
  reportId: string,
  userId: string,
): Promise<ClaimServerResult> {
  const { data, error } = await service
    .from('moderation_reports')
    .update({ reviewed_by: userId, reviewed_at: new Date().toISOString() })
    .eq('id', reportId)
    .in('status', [...OPEN_REPORT_STATUSES])
    .or(`reviewed_by.is.null,reviewed_by.eq.${userId}`)
    .select('id')
    .maybeSingle();

  if (error) return { error: error.message, claimed: false };
  if (data) return { error: null, claimed: true };

  const { data: existing } = await service
    .from('moderation_reports')
    .select('reviewed_by')
    .eq('id', reportId)
    .maybeSingle();

  const reviewerId = (existing as { reviewed_by?: string } | null)?.reviewed_by ?? null;
  let claimedByName: string | null = null;
  if (reviewerId) {
    const { data: profile } = await service
      .from('profiles')
      .select('name')
      .eq('id', reviewerId)
      .maybeSingle();
    claimedByName = (profile as { name?: string } | null)?.name ?? null;
  }

  return { error: null, claimed: false, claimedByName };
}

/** Un caso già preso da un'altra persona lo può riassegnare a sé solo un amministratore. */
export async function takeOwnership(
  service: AnyClient,
  reportId: string,
  caller: { userId: string; isAdmin: boolean },
): Promise<{ error: string | null; conflict?: boolean }> {
  const { data, error: readError } = await service
    .from('moderation_reports')
    .select('biography_id, status, assigned_to, assigned_moderator_id')
    .eq('id', reportId)
    .maybeSingle();
  if (readError) return { error: readError.message };
  const report = data as {
    biography_id: string;
    status: string;
    assigned_to: string | null;
    assigned_moderator_id: string | null;
  } | null;
  if (!report) return { error: 'Report not found' };
  const owner = report.assigned_moderator_id ?? report.assigned_to;
  if (report.status === 'decided' || (owner && owner !== caller.userId && !caller.isAdmin)) {
    return { error: 'already_assigned', conflict: true };
  }

  const now = new Date().toISOString();
  const { data: taken, error } = await service
    .from('moderation_reports')
    .update({
      status: 'in_review',
      assigned_moderator_id: caller.userId,
      assigned_to: caller.userId,
      assigned_at: now,
      reviewed_by: caller.userId,
      reviewed_at: now,
    })
    .eq('id', reportId)
    .eq('status', report.status)
    .select('id')
    .maybeSingle();
  if (error) return { error: error.message };
  if (!taken) return { error: 'already_assigned', conflict: true };
  await logStaffAction(service, {
    actorId: caller.userId,
    action: 'take_ownership',
    biographyId: report.biography_id,
    details: { report_id: reportId, previous_owner: owner },
  });
  return { error: null };
}

/** Note interne: convivono con il motivo scritto all'autore, quindi si cambia solo il testo. */
export async function saveModeratorNotes(
  service: AnyClient,
  reportId: string,
  text: string,
): Promise<{ error: string | null }> {
  const { data, error: readError } = await service
    .from('moderation_reports')
    .select('moderator_notes')
    .eq('id', reportId)
    .maybeSingle();
  if (readError || !data) return { error: readError?.message ?? 'not_found' };
  const current = (data as { moderator_notes: ModeratorNotes | null }).moderator_notes;
  const { error } = await service
    .from('moderation_reports')
    .update({ moderator_notes: { ...(current ?? {}), text } })
    .eq('id', reportId);
  return { error: error?.message ?? null };
}

/** Decisione dal pannello delle segnalazioni, su un caso solo. */
export async function decideReport(
  service: AnyClient,
  params: {
    reportId: string;
    decision: StaffDecision;
    actorId: string;
    note?: string;
    /** Se arriva dal browser deve essere quella del caso. */
    biographyId?: string;
    /** Lo stato che chi decide aveva davanti. */
    expectedStatus?: string;
  },
): Promise<DecisionResult & { claimedByName?: string | null }> {
  const { data, error } = await service
    .from('moderation_reports')
    .select('biography_id')
    .eq('id', params.reportId)
    .maybeSingle();
  if (error) return { error: error.message };
  const biographyId = (data as { biography_id: string } | null)?.biography_id;
  if (!biographyId) return { error: 'Report not found' };
  if (params.biographyId && params.biographyId !== biographyId) return { error: null, conflict: true };

  const claim = await claimReportReview(service, params.reportId, params.actorId);
  if (claim.error) return { error: claim.error };
  if (!claim.claimed) return { error: null, conflict: true, claimedByName: claim.claimedByName };

  return decideCase(service, {
    biographyId,
    decision: params.decision,
    actorId: params.actorId,
    action: 'decide_report',
    closes: { reportId: params.reportId },
    from: params.expectedStatus ? [params.expectedStatus] : undefined,
    note: params.note,
  });
}
