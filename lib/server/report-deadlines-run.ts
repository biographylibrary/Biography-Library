import {
  AUTHOR_REMINDER_DAYS,
  AUTHOR_REVISION_DAYS,
  DOCUMENTATION_DAYS,
  REVIEWER_OVERDUE_EVERY_DAYS,
  REVIEWER_REMINDER_DAYS,
  dueDayReminders,
  overdueReminderDay,
  isPastDays,
  reportClosedAt,
  reporterPiiDue,
  type AuthorReminderDay,
  type ReviewerReminderDay,
} from '@/lib/moderation/report-deadlines';
import { notifyAuthorPublicationEmail } from '@/lib/server/email/publication-helpers';
import { sendTemplateEmail, type EmailTemplateId } from '@/lib/server/email';
import { NOTICES, reportLink, reviewLink, revisionReminderNotice } from '@/lib/server/notifications';
import { moveBiography } from '@/lib/server/publication-transition';
import { openScreeningReport } from '@/lib/server/review-submit-pipeline';
import { writeModerationMessage } from '@/lib/server/moderation-register';
import { listActiveStaff, type StaffPerson } from '@/lib/server/reviewer-assignment';
import type { AnyClient } from '@/lib/server/service-client';

type ReportRow = {
  id: string;
  biography_id: string;
  created_at: string;
  reopened_at: string | null;
  decided_at: string | null;
  appeal_status: string | null;
  appeal_submitted_at: string | null;
  appeal_decided_at: string | null;
  status: string;
  report_type: string;
  origin: string | null;
  reporter_id: string | null;
  reporter_email: string | null;
  reporter_name: string | null;
  receipt_sent_at: string | null;
  author_revision_requested_at: string | null;
  reviewer_reminder_7_sent_at: string | null;
  reviewer_reminder_21_sent_at: string | null;
  reviewer_reminder_28_sent_at: string | null;
  reviewer_overdue_reminder_at: string | null;
  author_reminder_7_sent_at: string | null;
  author_reminder_25_sent_at: string | null;
  documentation_overdue_noted_at: string | null;
  reporter_pii_erased_at: string | null;
  biographies: { status: string; user_id: string | null; title: string | null } | { status: string; user_id: string | null; title: string | null }[] | null;
};

function bioOf(row: ReportRow): { status: string; user_id: string | null; title: string | null } | null {
  const value = row.biographies;
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
}

const REVIEWER_COLUMNS: Record<ReviewerReminderDay, string> = {
  7: 'reviewer_reminder_7_sent_at',
  21: 'reviewer_reminder_21_sent_at',
  28: 'reviewer_reminder_28_sent_at',
};

const AUTHOR_COLUMNS: Record<AuthorReminderDay, string> = {
  7: 'author_reminder_7_sent_at',
  25: 'author_reminder_25_sent_at',
};

async function mark(svc: AnyClient, id: string, columns: string[], now: string): Promise<void> {
  const { error } = await svc.from('moderation_reports').update(Object.fromEntries(columns.map((column) => [column, now]))).eq('id', id);
  if (error) throw new Error(error.message);
}

type Summary = {
  receipts: number;
  reviewerReminders: number;
  authorReminders: number;
  overdue: number;
  documentationNoted: number;
  piiErased: number;
  repaired: number;
  /** Casi fermati da un errore: gli altri sono andati avanti, ma il lavoro va segnalato. */
  failed: number;
};

const PAGE = 300;

const COLUMNS = `
  id, biography_id, created_at, reopened_at, decided_at, appeal_status, appeal_submitted_at, appeal_decided_at,
  status, report_type, origin,
  reporter_id, reporter_email, reporter_name, receipt_sent_at,
  author_revision_requested_at,
  reviewer_reminder_7_sent_at, reviewer_reminder_21_sent_at, reviewer_reminder_28_sent_at,
  reviewer_overdue_reminder_at,
  author_reminder_7_sent_at, author_reminder_25_sent_at,
  documentation_overdue_noted_at, reporter_pii_erased_at,
  biographies!biography_id ( status, user_id, title )
`;

/** Un caso vecchio conserva la sua data: i 30 giorni si contano dall'ultima richiesta sulla biografia. */
async function askedAgainLater(svc: AnyClient, biographyId: string, requestedAt: string): Promise<boolean> {
  const { data, error } = await svc
    .from('moderation_reports')
    .select('id')
    .eq('biography_id', biographyId)
    .gt('author_revision_requested_at', requestedAt)
    .limit(1);
  if (error) throw new Error(error.message);
  return (data ?? []).length > 0;
}

export async function runReportDeadlines(svc: AnyClient, now = new Date()): Promise<Summary> {
  const summary: Summary = {
    receipts: 0,
    reviewerReminders: 0,
    authorReminders: 0,
    overdue: 0,
    documentationNoted: 0,
    piiErased: 0,
    repaired: 0,
    failed: 0,
  };
  const staff = await listActiveStaff(svc);
  summary.repaired = await reopenForgottenReviews(svc, now);

  let last: string | null = null;
  for (;;) {
    let query = svc.from('moderation_reports').select(COLUMNS).order('id', { ascending: true }).limit(PAGE);
    if (last) query = query.gt('id', last);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    const rows = (data ?? []) as unknown as ReportRow[];
    for (const row of rows) {
      try {
        await runCase(svc, staff, row, now, summary);
      } catch (err) {
        summary.failed += 1;
        console.error('[report-deadlines] case', row.id, err);
      }
    }
    if (rows.length < PAGE) return summary;
    last = rows[rows.length - 1].id;
  }
}

/** I messaggi del lavoro automatico non hanno un mittente: nessuno li ha scritti. */
async function runCase(
  svc: AnyClient,
  staff: StaffPerson[],
  raw: ReportRow,
  now: Date,
  summary: Summary,
): Promise<void> {
  const nowIso = now.toISOString();
  const bio = bioOf(raw);

  if (!raw.receipt_sent_at && (await sendReceipt(svc, raw))) {
    await mark(svc, raw.id, ['receipt_sent_at'], nowIso);
    await writeModerationMessage(svc, {
      reportId: raw.id,
      senderId: null,
      recipientId: raw.reporter_id,
      internal: true,
      message: 'Receipt sent to the reporter.',
    });
    summary.receipts += 1;
  }

  if (raw.status !== 'decided') {
    // Una correzione rimandata dall'autore ha il suo mese per la decisione.
    const openedAt = raw.reopened_at ?? raw.created_at;
    const due = dueDayReminders(openedAt, now, REVIEWER_REMINDER_DAYS, [
      Boolean(raw.reviewer_reminder_7_sent_at),
      Boolean(raw.reviewer_reminder_21_sent_at),
      Boolean(raw.reviewer_reminder_28_sent_at),
    ]) as ReviewerReminderDay[];
    if (due.length > 0) {
      // Dopo giorni di fermo ne possono scadere più insieme: parte solo l'ultimo.
      const day = due[due.length - 1];
      await remindReviewers(staff, raw, day);
      await mark(svc, raw.id, due.map((d) => REVIEWER_COLUMNS[d]), nowIso);
      await writeModerationMessage(svc, {
        reportId: raw.id,
        senderId: null,
        internal: true,
        message: `Reviewer reminder sent at day ${day} of 30.`,
      });
      summary.reviewerReminders += 1;
    }
    const overdueDay = overdueReminderDay(
      openedAt,
      now,
      raw.reviewer_reminder_28_sent_at,
      raw.reviewer_overdue_reminder_at,
    );
    if (overdueDay !== null) {
      await remindReviewers(staff, raw, overdueDay);
      await mark(svc, raw.id, ['reviewer_overdue_reminder_at'], nowIso);
      summary.reviewerReminders += 1;
    }
  }

  if (appealReminderDue(raw, now)) {
    await emailStaff(staff, raw, 'report_appeal_opened', {}, `appeal-${nowIso.slice(0, 10)}`);
    await mark(svc, raw.id, ['reviewer_overdue_reminder_at'], nowIso);
    summary.reviewerReminders += 1;
  }

  if (
    bio?.status === 'revision_requested' &&
    raw.author_revision_requested_at &&
    bio.user_id &&
    !(await askedAgainLater(svc, raw.biography_id, raw.author_revision_requested_at))
  ) {
    if (isPastDays(raw.author_revision_requested_at, now, AUTHOR_REVISION_DAYS)) {
      const moved = await moveBiography(svc, raw.biography_id, ['revision_requested'], { status: 'revision_overdue' });
      if (moved) {
        await writeModerationMessage(svc, {
          reportId: raw.id,
          senderId: null,
          recipientId: bio.user_id,
          message: 'The 30 days to send the revision passed. The biography stays out of the public catalog.',
        });
        await notifyAuthorPublicationEmail({
          client: svc,
          authorId: bio.user_id,
          biographyId: raw.biography_id,
          templateId: 'report_revision_overdue',
          notificationMessage: NOTICES.revisionOverdue,
        });
        summary.overdue += 1;
      }
    } else {
      const due = dueDayReminders(raw.author_revision_requested_at, now, AUTHOR_REMINDER_DAYS, [
        Boolean(raw.author_reminder_7_sent_at),
        Boolean(raw.author_reminder_25_sent_at),
      ]) as AuthorReminderDay[];
      if (due.length > 0) {
        const day = due[due.length - 1];
        await notifyAuthorPublicationEmail({
          client: svc,
          authorId: bio.user_id,
          biographyId: raw.biography_id,
          templateId: 'report_author_revision_reminder',
          vars: { day: String(day) },
          notificationMessage: revisionReminderNotice(day),
          idempotencyKey: `report-author-reminder/${raw.id}/${day}`,
        });
        await mark(svc, raw.id, due.map((d) => AUTHOR_COLUMNS[d]), nowIso);
        await writeModerationMessage(svc, {
          reportId: raw.id,
          senderId: null,
          recipientId: bio.user_id,
          internal: true,
          message: `Author reminder sent at day ${day} of 30.`,
        });
        summary.authorReminders += 1;
      }
    }
  }

  if (
    bio?.status === 'suspended_pending_verification' &&
    !raw.documentation_overdue_noted_at &&
    (raw.report_type === 'living_person' || raw.report_type === 'illegal_content') &&
    isPastDays(raw.created_at, now, DOCUMENTATION_DAYS)
  ) {
    await mark(svc, raw.id, ['documentation_overdue_noted_at'], nowIso);
    await writeModerationMessage(svc, {
      reportId: raw.id,
      senderId: null,
      recipientId: bio.user_id,
      message: '14 days passed without the requested document. The biography stays out of the public catalog for a reviewer decision.',
    });
    await remindReviewers(staff, raw, 14);
    summary.documentationNoted += 1;
  }

  if (!raw.reporter_id && (raw.reporter_email || raw.reporter_name)) {
    const closed = reportClosedAt(raw.decided_at, raw.appeal_decided_at);
    if (reporterPiiDue(closed, now, Boolean(raw.reporter_pii_erased_at))) {
      const { error: wipeErr } = await svc
        .from('moderation_reports')
        .update({
          reporter_email: null,
          reporter_name: null,
          reporter_pii_erased_at: nowIso,
        })
        .eq('id', raw.id);
      if (wipeErr) throw new Error(wipeErr.message);
      await writeModerationMessage(svc, {
        reportId: raw.id,
        senderId: null,
        internal: true,
        message: 'Name and email of the unregistered reporter were deleted 12 months after the case closed. The decision stays on record.',
      });
      summary.piiErased += 1;
    }
  }
}

/** Un ricorso in attesa si ricorda ogni settimana, come un caso oltre i 30 giorni. */
function appealReminderDue(row: ReportRow, now: Date): boolean {
  if (row.appeal_status !== 'pending' || !row.appeal_submitted_at || row.status !== 'decided') return false;
  const reminded = row.reviewer_overdue_reminder_at;
  const since = reminded && reminded > row.appeal_submitted_at ? reminded : row.appeal_submitted_at;
  return isPastDays(since, now, REVIEWER_OVERDUE_EVERY_DAYS);
}

/** Uno screening normale finisce in pochi minuti: dopo due ore senza esito si è perso. */
const STUCK_REVIEW_MS = 2 * 60 * 60 * 1000;

/**
 * Rete di sicurezza: una biografia in revisione senza un caso aperto non avvisa nessuno e
 * resta ferma. Le si apre un caso, così arriva a una persona. Non pubblica mai niente.
 */
async function reopenForgottenReviews(svc: AnyClient, now: Date): Promise<number> {
  const { data: waiting, error } = await svc
    .from('biographies')
    .select('id, user_id, record_language_tag, ai_screening_status, updated_at')
    .in('status', ['under_review', 'locked_pending_screening']);
  if (error) {
    console.error('[report-deadlines] stuck reviews', error.message);
    return 0;
  }
  let repaired = 0;
  for (const bio of (waiting ?? []) as Array<{
    id: string;
    user_id: string;
    record_language_tag: string | null;
    ai_screening_status: string | null;
    updated_at: string;
  }>) {
    if (now.getTime() - Date.parse(bio.updated_at) < STUCK_REVIEW_MS) continue;
    const { data: open, error: openError } = await svc
      .from('moderation_reports')
      .select('id')
      .eq('biography_id', bio.id)
      .in('status', ['unassigned', 'assigned', 'in_review'])
      .limit(1);
    if (openError || (open ?? []).length > 0) continue;
    try {
      await openScreeningReport({
        serviceClient: svc,
        biographyId: bio.id,
        authorId: bio.user_id,
        contentLanguage: bio.record_language_tag || 'en',
        previousReviewerId: null,
        cause: bio.ai_screening_status === 'flagged' ? 'flagged' : 'check_failed',
        description: 'Biography waiting for review without an open case',
        summary: 'The automatic check left no open case. Read the whole text.',
        notifyAuthor: false,
      });
      await svc
        .from('biographies')
        .update({
          status: 'under_review',
          ai_screening_status: bio.ai_screening_status === 'flagged' ? 'flagged' : 'ai_error',
        })
        .eq('id', bio.id)
        .in('status', ['under_review', 'locked_pending_screening']);
      repaired += 1;
    } catch (err) {
      console.error('[report-deadlines] stuck review not reopened', { biographyId: bio.id, err });
    }
  }
  return repaired;
}

async function sendReceipt(svc: AnyClient, row: ReportRow): Promise<boolean> {
  let email = row.reporter_email;
  let locale: string | null = null;
  if (!email && row.reporter_id) {
    const { data } = await svc.from('profiles').select('email, language').eq('id', row.reporter_id).maybeSingle();
    email = (data as { email?: string | null } | null)?.email ?? null;
    locale = (data as { language?: string | null } | null)?.language ?? null;
  }
  if (!email) return false;
  const title = bioOf(row)?.title ?? '';
  try {
    await sendTemplateEmail({
      to: email,
      templateId: 'report_receipt',
      locale,
      vars: { biographyTitle: title },
      idempotencyKey: `report-receipt/${row.id}`,
    });
    return true;
  } catch (err) {
    console.error('[report-deadlines] receipt', err);
    return false;
  }
}

async function remindReviewers(staff: StaffPerson[], row: ReportRow, day: number): Promise<void> {
  // Una correzione rimandata ripete gli stessi giorni: la chiave deve cambiare.
  const round = row.reopened_at ? `${day}-${row.reopened_at.slice(0, 10)}` : String(day);
  await emailStaff(staff, row, 'report_reviewer_reminder', { day: String(day) }, round);
}

async function emailStaff(
  staff: StaffPerson[],
  row: ReportRow,
  templateId: EmailTemplateId,
  vars: Record<string, string>,
  round: string,
): Promise<void> {
  const bio = bioOf(row);
  for (const person of staff) {
    if (!person.email) continue;
    try {
      await sendTemplateEmail({
        to: person.email,
        templateId,
        locale: person.language,
        vars: {
          ...vars,
          biographyTitle: bio?.title ?? '',
          casePath:
            row.origin === 'screening' && bio?.status === 'under_review'
              ? reviewLink(row.biography_id)
              : reportLink(row.id),
        },
        idempotencyKey: `report-reviewer-reminder/${row.id}/${person.id}/${round}`,
      });
    } catch (err) {
      console.error('[report-deadlines] reviewer reminder', err);
    }
  }
}
