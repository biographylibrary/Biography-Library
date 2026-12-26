import { checkBackup } from '@/lib/server/backup-check';
import { runCompletionDeadlines } from '@/lib/server/completion-deadline';
import { cronRoute } from '@/lib/server/cron-route';
import { runReportDeadlines } from '@/lib/server/report-deadlines-run';
import { buildServiceClient } from '@/lib/server/service-client';

export const dynamic = 'force-dynamic';

export const POST = cronRoute(async (req) => {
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
  // Un caso saltato oggi non deve passare inosservato: chi lancia il lavoro guarda solo l'esito.
  if (reports.value.failed > 0) throw new Error(`report_deadlines_failed: ${reports.value.failed}`);
  return { ...reports.value, completion: completion.value, backup: backup.value };
});
