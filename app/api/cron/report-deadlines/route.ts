import { NextRequest, NextResponse } from 'next/server';
import { buildServiceClient } from '@/lib/server/review-submit-pipeline';
import { runCompletionDeadlines } from '@/lib/server/completion-deadline';
import { runReportDeadlines } from '@/lib/server/report-deadlines-run';
import { cronSkipIfMaintenance } from '@/lib/maintenance/cron';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const bearer = req.headers.get('authorization')?.replace(/^Bearer /, '') ?? '';
  if (!cronSecret || bearer !== cronSecret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const skipped = await cronSkipIfMaintenance();
  if (skipped) return skipped;

  try {
    const service = buildServiceClient();
    // Stesso orario, lavori diversi: se si ferma il primo, il secondo va fatto comunque.
    const [reports, completion] = await Promise.allSettled([
      runReportDeadlines(service),
      runCompletionDeadlines(service),
    ]);
    if (reports.status === 'rejected') throw reports.reason;
    if (completion.status === 'rejected') throw completion.reason;
    return NextResponse.json({ ...reports.value, completion: completion.value });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'report deadlines failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
