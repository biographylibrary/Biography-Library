import { NextResponse } from 'next/server';
import { retryMissingFiles } from '@/lib/server/after-publication';
import { syncDueArchivePackages } from '@/lib/server/archive-package-store';
import { cronRoute } from '@/lib/server/cron-route';
import { buildServiceClient } from '@/lib/server/service-client';

export const dynamic = 'force-dynamic';

export const POST = cronRoute(async () => {
  const svc = buildServiceClient();
  const packages = await syncDueArchivePackages(svc);
  // PDF, testo e Word che non si sono scritti dopo la pubblicazione.
  const files = await retryMissingFiles(svc);
  const failed = packages.failed.length > 0 || files.failed.length > 0;
  return NextResponse.json({ ...packages, files }, { status: failed ? 500 : 200 });
});
