import { NextRequest, NextResponse } from 'next/server';
import { appealWindowOpen } from '@/lib/moderation/report-deadlines';
import { REFUSAL_DECISIONS } from '@/lib/publication-state';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { reportLink } from '@/lib/server/notifications';
import { REPORT_NOTICES, notifyStaff } from '@/lib/server/moderation-notices';
import { writeModerationMessage } from '@/lib/server/moderation-register';
import { buildServiceClient } from '@/lib/server/service-client';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { biographyId?: string; reason?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const biographyId = body.biographyId?.trim();
  const reason = (body.reason ?? '').trim().slice(0, 2000);
  if (!biographyId || !reason) {
    return NextResponse.json({ error: 'Biography and reason required' }, { status: 400 });
  }

  const svc = buildServiceClient();
  const { data: bio } = await svc
    .from('biographies')
    .select('id, user_id, title, status')
    .eq('id', biographyId)
    .maybeSingle();
  if (!bio || (bio as { user_id: string }).user_id !== auth.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: report } = await svc
    .from('moderation_reports')
    .select('id, decision, decided_at, appeal_status')
    .eq('biography_id', biographyId)
    .not('decided_at', 'is', null)
    .order('decided_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const row = report as { id: string; decision: string | null; decided_at: string | null; appeal_status: string | null } | null;
  // Il ricorso è contro un rifiuto: un'approvazione non si contesta.
  if (!row || !REFUSAL_DECISIONS.includes(row.decision ?? '') || !appealWindowOpen(row.decided_at, new Date(), row.appeal_status)) {
    return NextResponse.json({ error: 'appeal_window_closed' }, { status: 400 });
  }

  const now = new Date().toISOString();
  const { data: filed, error: updateErr } = await svc
    .from('moderation_reports')
    .update({
      appeal_status: 'pending',
      appeal_submitted_at: now,
      appeal_reason: reason,
    })
    .eq('id', row.id)
    .is('appeal_status', null)
    .select('id')
    .maybeSingle();
  if (updateErr) return NextResponse.json({ error: updateErr.message }, { status: 500 });
  if (!filed) return NextResponse.json({ error: 'Appeal already filed' }, { status: 409 });

  await writeModerationMessage(svc, {
    reportId: row.id,
    senderId: auth.user.id,
    message: `Appeal filed. The biography stays ${String((bio as { status: string }).status)} until the appeal is decided. ${reason}`,
  });

  await notifyStaff(svc, {
    message: REPORT_NOTICES.staffAppeal,
    link: reportLink(row.id),
    email: {
      templateId: 'report_appeal_opened',
      vars: { biographyTitle: (bio as { title?: string | null }).title ?? '', casePath: reportLink(row.id) },
      key: `report-appeal-opened/${row.id}`,
    },
  });

  return NextResponse.json({ ok: true });
}
