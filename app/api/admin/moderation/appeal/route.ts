import { NextRequest, NextResponse } from 'next/server';
import { statusRestoredByAppeal } from '@/lib/public-visibility';
import type { BiographyPublicationStatus } from '@/lib/publication-state';
import { getCallerStaffContext, isStaffModerator } from '@/lib/server/admin-api-auth';
import { afterPublication } from '@/lib/server/after-publication';
import { notifyAuthorPublicationEmail } from '@/lib/server/email/publication-helpers';
import { NOTICES } from '@/lib/server/notifications';
import { logStaffAction, writeModerationMessage } from '@/lib/server/moderation-register';
import { checkPublishGate, gatedPublish } from '@/lib/server/publication-fingerprint';
import { moveBiography } from '@/lib/server/publication-transition';
import { runAfterResponse } from '@/lib/server/run-after-response';
import { buildServiceClient } from '@/lib/server/service-client';

export const dynamic = 'force-dynamic';

const OUTCOME: Record<string, { upheld: string; rejected: string }> = {
  en: { upheld: 'accepted', rejected: 'rejected' },
  it: { upheld: 'accolto', rejected: 'respinto' },
  fr: { upheld: 'accueilli', rejected: 'rejeté' },
  de: { upheld: 'angenommen', rejected: 'abgelehnt' },
};

/** Stati in cui la scheda si trova ancora per effetto della decisione contestata. */
const AFTER_REMOVAL: readonly BiographyPublicationStatus[] = ['removed'];
const AFTER_CORRECTION: readonly BiographyPublicationStatus[] = [
  'draft',
  'revision_requested',
  'revision_pending_review',
  'revision_overdue',
];

export async function POST(req: NextRequest) {
  const ctx = await getCallerStaffContext(req);
  if (!ctx || !isStaffModerator(ctx.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  let body: { reportId?: string; outcome?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const reportId = body.reportId?.trim();
  const outcome = body.outcome === 'upheld' || body.outcome === 'rejected' ? body.outcome : null;
  if (!reportId || !outcome) {
    return NextResponse.json({ error: 'Report and outcome required' }, { status: 400 });
  }

  const svc = buildServiceClient();
  const { data: report } = await svc
    .from('moderation_reports')
    .select('id, biography_id, decision, decided_by, appeal_status, biography_status_before_decision')
    .eq('id', reportId)
    .maybeSingle();
  const row = report as {
    id: string;
    biography_id: string;
    decision: string | null;
    decided_by: string | null;
    appeal_status: string | null;
    biography_status_before_decision: string | null;
  } | null;
  if (!row) return NextResponse.json({ error: 'No open appeal' }, { status: 400 });
  if (row.appeal_status !== 'pending') {
    return NextResponse.json({ error: 'already_decided' }, { status: 409 });
  }

  // Un ricorso accolto può riportare la scheda a `published`: è una pubblicazione
  // come le altre, il testo deve essere quello dell'ultima pubblicazione.
  const { data: bioRow, error: bioReadErr } = await svc
    .from('biographies')
    .select('user_id, status')
    .eq('id', row.biography_id)
    .maybeSingle();
  if (bioReadErr || !bioRow) {
    return NextResponse.json({ error: bioReadErr?.message ?? 'Biography not found' }, { status: 500 });
  }
  const { user_id: authorId, status: currentStatus } = bioRow as {
    user_id: string | null;
    status: BiographyPublicationStatus;
  };
  // Se nel frattempo la scheda è cambiata per altri motivi, il ricorso non la riporta indietro.
  const fromDecision = ['removed', 'remove', 'hide'].includes(row.decision ?? '') ? AFTER_REMOVAL : AFTER_CORRECTION;
  const restoredStatus = fromDecision.includes(currentStatus)
    ? statusRestoredByAppeal(outcome, row.biography_status_before_decision)
    : null;
  if (restoredStatus === 'published') {
    const pre = await checkPublishGate(svc, { biographyId: row.biography_id, mode: 'restore' });
    if (!pre.ok) {
      return NextResponse.json({ error: pre.code, message: pre.message }, { status: 409 });
    }
  }

  const now = new Date().toISOString();
  const { data: decided, error: appealErr } = await svc
    .from('moderation_reports')
    .update({ appeal_status: outcome, appeal_decided_at: now })
    .eq('id', reportId)
    .eq('appeal_status', 'pending')
    .select('id')
    .maybeSingle();
  if (appealErr) return NextResponse.json({ error: appealErr.message }, { status: 500 });
  if (!decided) return NextResponse.json({ error: 'already_decided' }, { status: 409 });

  const reopenAppeal = async () => {
    const { error } = await svc
      .from('moderation_reports')
      .update({ appeal_status: 'pending', appeal_decided_at: null })
      .eq('id', reportId)
      .eq('appeal_decided_at', now);
    if (error) console.error('[appeal-decision] appeal not reopened', error.message);
  };

  let moved = true;
  const restore = async (): Promise<string | null> => {
    try {
      moved = await moveBiography(svc, row.biography_id, [currentStatus], { status: restoredStatus });
      return moved ? null : 'status_changed';
    } catch (err) {
      return err instanceof Error ? err.message : 'restore_failed';
    }
  };
  const failed = async (error: string) => {
    await reopenAppeal();
    return NextResponse.json({ error: moved ? error : 'status_changed' }, { status: moved ? 500 : 409 });
  };

  if (restoredStatus === 'published') {
    const published = await gatedPublish(
      svc,
      { biographyId: row.biography_id, mode: 'restore', actorId: ctx.userId },
      restore
    );
    if (!published.ok && published.blocked) {
      await reopenAppeal();
      return NextResponse.json({ error: published.code, message: published.message }, { status: 409 });
    }
    if (!published.ok) return failed(published.error);
    runAfterResponse(() => afterPublication(svc, row.biography_id));
  } else if (restoredStatus) {
    const error = await restore();
    if (error) return failed(error);
  }
  const restored = restoredStatus != null;

  const message = outcome === 'upheld'
    ? `Appeal accepted. Biography status ${restored ? `returned to ${row.biography_status_before_decision}` : 'left unchanged'}.`
    : 'Appeal rejected. The biography stays in the state of the decision.';
  await writeModerationMessage(svc, {
    reportId,
    senderId: ctx.userId,
    message,
  });
  await logStaffAction(svc, {
    actorId: ctx.userId,
    action: 'decide_appeal',
    biographyId: row.biography_id,
    details: {
      report_id: reportId,
      outcome,
      old_status: currentStatus,
      new_status: restoredStatus ?? currentStatus,
      // Per ora si registra soltanto: con uno staff di una persona nessun altro potrebbe decidere.
      ...(row.decided_by === ctx.userId ? { same_person_as_decision: true } : {}),
      ...(authorId === ctx.userId ? { own_biography: true } : {}),
    },
  });

  if (authorId) {
    const { data: profile } = await svc.from('profiles').select('language').eq('id', authorId).maybeSingle();
    const lang = ((profile as { language?: string | null } | null)?.language || 'en').split('-')[0];
    const words = OUTCOME[lang] ?? OUTCOME.en;
    await notifyAuthorPublicationEmail({
      client: svc,
      authorId,
      biographyId: row.biography_id,
      templateId: 'report_appeal_result',
      vars: { outcome: words[outcome] },
      notificationMessage: outcome === 'upheld' ? NOTICES.appealAccepted : NOTICES.appealRejected,
      idempotencyKey: `report-appeal-result/${reportId}`,
    });
  }

  return NextResponse.json({ ok: true, restored });
}
