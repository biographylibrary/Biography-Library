import { NextRequest, NextResponse } from 'next/server';
import { sortPassages, splitReviewBlocks } from '@/lib/review/highlight';
import { getCallerStaffContext, isStaffModerator } from '@/lib/server/admin-api-auth';
import { fetchScreeningPublicText } from '@/lib/server/screening-public-text';
import { buildServiceClient } from '@/lib/server/service-client';

export const dynamic = 'force-dynamic';

/**
 * Il testo da rivedere: esattamente quello che legge il filtro e che andrà online, comprese
 * versione finale, parti del libro, didascalie, eventi e relazioni. Solo per lo staff.
 */
export async function GET(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const ctx = await getCallerStaffContext(req);
  if (!ctx || !isStaffModerator(ctx.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const service = buildServiceClient();
    const { data: bio, error } = await service
      .from('biographies')
      .select('id, title, author_name, status, record_language_tag')
      .eq('id', params.id)
      .maybeSingle();
    if (error || !bio) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    const [{ text }, { data: report }] = await Promise.all([
      fetchScreeningPublicText(service, params.id, 'publication'),
      service
        .from('moderation_reports')
        .select('ai_analysis')
        .eq('biography_id', params.id)
        .eq('origin', 'screening')
        .in('status', ['unassigned', 'assigned', 'in_review'])
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);
    const analysis = (report as { ai_analysis?: { flagged_passages?: unknown } | null } | null)?.ai_analysis;
    return NextResponse.json(
      {
        title: bio.title ?? '',
        authorName: bio.author_name ?? '',
        language: bio.record_language_tag ?? null,
        blocks: splitReviewBlocks(text),
        passages: sortPassages(analysis?.flagged_passages),
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[admin/review/text]', err);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
