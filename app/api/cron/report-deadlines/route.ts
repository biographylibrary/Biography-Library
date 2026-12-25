import { NextRequest, NextResponse } from 'next/server';
import { buildServiceClient } from '@/lib/server/review-submit-pipeline';
import { checkBackup } from '@/lib/server/backup-check';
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
    const body = (await req.json().catch(() => null)) as { lastBackup?: unknown } | null;
    // Stesso orario, lavori diversi: se si ferma il primo, il secondo va fatto comunque.
    const [reports, completion, backup] = await Promise.allSettled([
      runReportDeadlines(service),
      runCompletionDeadlines(service),
      // Senza il campo non si sa nulla delle copie: niente falsi allarmi.
      body && 'lastBackup' in body ? checkBackup(service, body.lastBackup) : null,
    ]);
    if (reports.status === 'rejected') throw reports.reason;
    if (completion.status === 'rejected') throw completion.reason;
    if (backup.status === 'rejected') throw backup.reason;
    return NextResponse.json({ ...reports.value, completion: completion.value, backup: backup.value });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'report deadlines failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
