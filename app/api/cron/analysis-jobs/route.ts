import { sweepStaleAnalysisJobs } from '@/lib/server/analysis-jobs';
import { sweepAudioImports } from '@/lib/server/audio-import';
import { cronRoute } from '@/lib/server/cron-route';
import { buildServiceClient } from '@/lib/server/service-client';

export const dynamic = 'force-dynamic';

export const POST = cronRoute(async () => {
  await sweepAudioImports().catch(() => {});
  return { interrupted: await sweepStaleAnalysisJobs(buildServiceClient()) };
});
