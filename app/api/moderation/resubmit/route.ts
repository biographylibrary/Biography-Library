import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import {
  REVISION_SCREENING_COULD_NOT_RUN_MESSAGE,
  startAnalysisJob,
} from '@/lib/server/analysis-jobs';
import { NOTICES, insertNotification, reportLink, textFor } from '@/lib/server/notifications';
import { normalizeEmailLocale } from '@shared/email/locale';
import { writeModerationMessage } from '@/lib/server/moderation-register';
import { screenRevisionAndAttach } from '@/lib/server/revision-screening';
import { buildServiceClient } from '@/lib/server/service-client';
import { checkPerUserThrottle } from '@/lib/server/submit-throttle';
import { editionOriginalBlock } from '@/lib/server/edition-publish';
import { prepareSubmittedText } from '@/lib/server/publication-text';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { biographyId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const biographyId = body.biographyId?.trim();
  if (!biographyId) return NextResponse.json({ error: 'Biography id required' }, { status: 400 });

  const svc = buildServiceClient();

  const originalBlock = await editionOriginalBlock(svc, biographyId);
  if (originalBlock) {
    return NextResponse.json(originalBlock, { status: 409 });
  }

  if (!(await checkPerUserThrottle(svc, auth.user.id, 'moderation_resubmit'))) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const { data: current } = await svc
    .from('biographies')
    .select('is_frozen')
    .eq('id', biographyId)
    .eq('user_id', auth.user.id)
    .maybeSingle();
  if ((current as { is_frozen?: boolean | null } | null)?.is_frozen) {
    return NextResponse.json({ error: 'frozen' }, { status: 409 });
  }

  const { data: moved, error } = await svc
    .from('biographies')
    .update({ status: 'revision_pending_review' })
    .eq('id', biographyId)
    .eq('user_id', auth.user.id)
    .eq('status', 'revision_requested')
    .select('id')
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!moved) return NextResponse.json({ error: 'Nothing to resubmit' }, { status: 400 });

  // Il libro e i file pubblicati riportano ancora il testo contestato: valgono solo dopo la correzione.
  const finalError = await prepareSubmittedText(svc, biographyId, 'revision_requested');
  if (finalError) {
    await svc
      .from('biographies')
      .update({ status: 'revision_requested' })
      .eq('id', biographyId)
      .eq('status', 'revision_pending_review');
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }

  const { data: reports } = await svc
    .from('moderation_reports')
    .select('id, decision, decided_by, appeal_status')
    .eq('biography_id', biographyId)
    .order('created_at', { ascending: false });
  const list = (reports ?? []) as Array<{
    id: string;
    decision: string | null;
    decided_by: string | null;
    appeal_status: string | null;
  }>;
  const report = list.find((r) => r.decision === 'request_edit') ?? list[0];
  const reportId = report?.id ?? null;
  const reviewerId = report?.decided_by ?? null;
  if (reportId) {
    // Torna fra le segnalazioni da decidere: chiusa, nessuna schermata permetterebbe di approvare la correzione.
    const { error: reopenError } = await svc
      .from('moderation_reports')
      .update({
        status: 'unassigned',
        decision: null,
        decided_by: null,
        decided_at: null,
        assigned_to: null,
        assigned_moderator_id: null,
        reviewed_by: null,
        reviewed_at: null,
        author_reminder_7_sent_at: null,
        author_reminder_25_sent_at: null,
        // Il termine per decidere riparte da qui, non da quando è arrivata la segnalazione.
        reopened_at: new Date().toISOString(),
        reviewer_reminder_7_sent_at: null,
        reviewer_reminder_21_sent_at: null,
        reviewer_reminder_28_sent_at: null,
        reviewer_overdue_reminder_at: null,
        ...(report.appeal_status === 'pending' ? {} : { appeal_status: null, appeal_decided_at: null }),
      })
      .eq('id', reportId);
    if (reopenError) console.error('[moderation/resubmit] report not reopened', reopenError.message);
    if (reviewerId) {
      const { data: reviewer } = await svc
        .from('profiles')
        .select('language')
        .eq('id', reviewerId)
        .maybeSingle();
      await insertNotification(svc, {
        userId: reviewerId,
        message: textFor(
          NOTICES.revisionReceived,
          normalizeEmailLocale((reviewer as { language?: string | null } | null)?.language)
        ),
        link: reportLink(reportId),
      });
    }
    await writeModerationMessage(svc, {
      reportId,
      senderId: auth.user.id,
      message: 'The author sent the revision. The biography stays out of the catalog until a reviewer accepts it.',
    });
  }

  // Screening del testo corretto in background: non pubblica; allega l'esito al rapporto.
  // L'invio dell'autore non aspetta il lavoro. ai_screening_status non si tocca
  // (scheda in revision_pending_review). Se l'avvio del lavoro fallisce, lo stato
  // è già revision_pending_review: rispondi ok e segnala nel rapporto.
  try {
    await startAnalysisJob(
      svc,
      biographyId,
      'screening',
      async () => {
        const attached = await screenRevisionAndAttach(svc, {
          biographyId,
          reportId,
          authorId: auth.user.id,
        });
        if (!attached.ok) throw new Error('revision_screening_attach_failed');
        return { ok: true, verdict: attached.verdict ?? null };
      },
      { reportId, authorId: auth.user.id }
    );
  } catch (err) {
    console.error('[moderation/resubmit] startAnalysisJob failed', err);
    if (reportId) {
      try {
        await writeModerationMessage(svc, {
          reportId,
          senderId: auth.user.id,
          internal: true,
          message: REVISION_SCREENING_COULD_NOT_RUN_MESSAGE,
        });
      } catch (messageErr) {
        console.error('[moderation/resubmit] interrupt message failed', messageErr);
      }
    }
  }

  return NextResponse.json({ ok: true });
}
