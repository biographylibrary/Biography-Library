import { NextRequest, NextResponse } from 'next/server';
import { buildServiceClient } from '@/lib/server/review-submit-pipeline';
import { syncDueArchivePackages } from '@/lib/server/archive-package-store';
import { retryMissingFiles } from '@/lib/server/after-publication';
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
    const svc = buildServiceClient();
    const packages = await syncDueArchivePackages(svc);
    // PDF, testo e Word che non si sono scritti dopo la pubblicazione.
    const files = await retryMissingFiles(svc);
    const result = { ...packages, files };
    if (packages.failed.length > 0 || files.failed.length > 0) {
      return NextResponse.json(result, { status: 500 });
    }
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'archive package failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
