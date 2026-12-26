import { LANE_REGISTER_MESSAGE, laneEffect, type LaneEffect } from '@/lib/moderation/report-lane-effect';
import type { ReportOrigin, ReportType } from '@/lib/moderation/types';
import { fetchProfileEmailContext, notifyAuthorPublicationEmail } from '@/lib/server/email/publication-helpers';
import { sendTemplateEmail } from '@/lib/server/email';
import { AUTHOR_NOTICES, REPORT_NOTICES, notifyStaff } from '@/lib/server/moderation-notices';
import { writeModerationMessage } from '@/lib/server/moderation-register';
import { NOTICES, insertNotification, reportLink, textFor } from '@/lib/server/notifications';
import type { AnyClient } from '@/lib/server/service-client';
import { normalizeEmailLocale } from '@shared/email/locale';

export type OpenReportInput = {
  biographyId: string;
  reportType: ReportType;
  description: string | null;
  origin: ReportOrigin;
  reporterId: string | null;
  reporterEmail: string | null;
  reporterName: string | null;
  senderId: string;
};

export type OpenReportResult = {
  reportId: string;
  effect: LaneEffect;
};

const STAFF_NOTICE = {
  suspend: NOTICES.urgentReport,
  remove: REPORT_NOTICES.staffRemoved,
  none: REPORT_NOTICES.staffNew,
};

/** Che cosa sa l'autore: mai chi ha segnalato, né il tipo o il testo della segnalazione. */
async function notifyReportedAuthor(
  svc: AnyClient,
  params: { authorId: string; biographyId: string; effect: LaneEffect['kind'] },
): Promise<void> {
  const { authorId, biographyId, effect } = params;
  if (effect !== 'none') {
    await notifyAuthorPublicationEmail({
      client: svc,
      authorId,
      biographyId,
      templateId: effect === 'suspend' ? 'report_immediate_author' : 'publication_removed',
      notificationMessage: effect === 'suspend' ? NOTICES.suspended : AUTHOR_NOTICES.removed.text,
    });
    return;
  }
  const { locale } = await fetchProfileEmailContext(svc, authorId);
  await insertNotification(svc, {
    userId: authorId,
    message: textFor(REPORT_NOTICES.authorReported, normalizeEmailLocale(locale)),
    link: `/biography/${biographyId}/view`,
  });
}

export async function openModerationReport(
  svc: AnyClient,
  input: OpenReportInput,
): Promise<OpenReportResult> {
  const { data: bio, error: bioErr } = await svc
    .from('biographies')
    .select('id, status, user_id, title')
    .eq('id', input.biographyId)
    .maybeSingle();

  if (bioErr || !bio) throw new Error('Biography not found');

  const status = (bio as { status: string }).status;
  const effect = laneEffect(input.reportType, status);
  const nextStatus = effect.kind === 'suspend'
    ? 'suspended_pending_verification'
    : effect.kind === 'remove'
      ? 'removed'
      : null;

  const { data: inserted, error: insertErr } = await svc
    .from('moderation_reports')
    .insert({
      biography_id: input.biographyId,
      report_type: input.reportType,
      description: input.description,
      reporter_id: input.reporterId,
      reporter_email: input.reporterEmail,
      reporter_name: input.reporterName,
      origin: input.origin,
      status: 'unassigned',
      biography_status_before_decision: nextStatus ? status : null,
    })
    .select('id')
    .single();

  if (insertErr || !inserted) throw new Error(insertErr?.message ?? 'Failed to open report');
  const reportId = (inserted as { id: string }).id;

  if (nextStatus) {
    const { error: statusErr } = await svc
      .from('biographies')
      .update({ status: nextStatus })
      .eq('id', input.biographyId)
      .eq('status', 'published');
    if (statusErr) throw new Error(statusErr.message);
  }

  const { user_id: authorId, title } = bio as { user_id: string | null; title: string | null };
  // Il mittente è chi segnala: la riga resta interna, altrimenti l'autore saprebbe chi è.
  await writeModerationMessage(svc, {
    reportId,
    senderId: input.senderId,
    internal: true,
    message: LANE_REGISTER_MESSAGE[effect.kind],
  });

  if (authorId && status === 'published') {
    await notifyReportedAuthor(svc, { authorId, biographyId: input.biographyId, effect: effect.kind });
  }
  await notifyStaff(svc, {
    message: STAFF_NOTICE[effect.kind],
    link: reportLink(reportId),
    except: effect.kind === 'none' ? input.senderId : null,
    email: {
      templateId: 'report_immediate_reviewer',
      vars: { biographyTitle: title ?? '', effect: effect.kind, casePath: reportLink(reportId) },
      key: `report-immediate-reviewer/${reportId}`,
    },
  });

  let receiptEmail = input.reporterEmail;
  let receiptLocale: string | null = null;
  if (!receiptEmail && input.reporterId) {
    const { data: profile } = await svc
      .from('profiles')
      .select('email, language')
      .eq('id', input.reporterId)
      .maybeSingle();
    receiptEmail = (profile as { email?: string | null } | null)?.email ?? null;
    receiptLocale = (profile as { language?: string | null } | null)?.language ?? null;
  }
  if (receiptEmail) {
    try {
      await sendTemplateEmail({
        to: receiptEmail,
        templateId: 'report_receipt',
        locale: receiptLocale,
        vars: { biographyTitle: title ?? '' },
        idempotencyKey: `report-receipt/${reportId}`,
      });
      await svc.from('moderation_reports').update({ receipt_sent_at: new Date().toISOString() }).eq('id', reportId);
      await writeModerationMessage(svc, {
        reportId,
        senderId: input.senderId,
        recipientId: input.reporterId,
        internal: true,
        message: 'Receipt sent to the reporter.',
      });
    } catch (err) {
      console.error('[open-moderation-report] receipt', err);
    }
  }

  return { reportId, effect };
}
