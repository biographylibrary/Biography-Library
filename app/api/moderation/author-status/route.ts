import { NextRequest, NextResponse } from 'next/server';
import { appealWindowOpen } from '@/lib/moderation/report-deadlines';
import { OPEN_REPORT_STATUSES, reportLane } from '@/lib/moderation/types';
import { REFUSAL_DECISIONS } from '@/lib/publication-state';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { buildServiceClient } from '@/lib/server/service-client';

export const dynamic = 'force-dynamic';

type Notes = { rejectedPassages?: unknown; note?: unknown } | null;

/**
 * Che cosa può sapere l'autore dell'ultima decisione sulla sua biografia: il motivo scritto
 * per lui e se può ancora fare ricorso. Le note interne dello staff (`text`) non escono mai.
 */
export async function GET(req: NextRequest) {
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const biographyId = req.nextUrl.searchParams.get('biographyId')?.trim();
  if (!biographyId) return NextResponse.json({ error: 'Biography id required' }, { status: 400 });

  const svc = buildServiceClient();
  const { data: bio } = await svc
    .from('biographies')
    .select('user_id, status')
    .eq('id', biographyId)
    .maybeSingle();
  if (!bio || bio.user_id !== auth.user.id) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  const { data: report, error } = await svc
    .from('moderation_reports')
    .select('decision, decided_at, appeal_status, moderator_notes')
    .eq('biography_id', biographyId)
    .not('decided_at', 'is', null)
    .order('decided_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) return NextResponse.json({ error: 'server_error' }, { status: 500 });

  // Sospesa per una segnalazione che chiede un documento, oppure solo in attesa di una persona.
  let documentNeeded = false;
  if (bio.status === 'suspended_pending_verification') {
    const { data: open, error: openError } = await svc
      .from('moderation_reports')
      .select('report_type')
      .eq('biography_id', biographyId)
      .in('status', [...OPEN_REPORT_STATUSES])
      .not('biography_status_before_decision', 'is', null);
    if (openError) return NextResponse.json({ error: 'server_error' }, { status: 500 });
    documentNeeded = (open ?? []).some((row) => reportLane(row.report_type) === 'immediate');
  }

  const notes = (report?.decision === 'request_edit' ? report.moderator_notes : null) as Notes;
  const passages = notes && Array.isArray(notes.rejectedPassages) ? notes.rejectedPassages : [];
  return NextResponse.json(
    {
      status: bio.status,
      canAppeal: Boolean(
        report &&
          REFUSAL_DECISIONS.includes(report.decision) &&
          appealWindowOpen(report.decided_at, new Date(), report.appeal_status)
      ),
      appealPending: report?.appeal_status === 'pending',
      documentNeeded,
      note: notes && typeof notes.note === 'string' ? notes.note : null,
      passages: passages.map((p: { section_key?: unknown; ai_reason?: unknown }) => ({
        section_key: typeof p.section_key === 'string' ? p.section_key : 'freeflow',
        ai_reason: typeof p.ai_reason === 'string' ? p.ai_reason : '',
      })),
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
