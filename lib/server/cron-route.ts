import { NextRequest, NextResponse } from 'next/server';
import { cronSkipIfMaintenance } from '@/lib/maintenance/cron';

/** Rotta di un lavoro pianificato: controlla CRON_SECRET, si ferma in manutenzione, traduce gli errori in 500. */
export function cronRoute(run: (req: NextRequest) => Promise<unknown>) {
  return async (req: NextRequest): Promise<NextResponse> => {
    const cronSecret = process.env.CRON_SECRET;
    const bearer = req.headers.get('authorization')?.replace(/^Bearer /, '') ?? '';
    if (!cronSecret || bearer !== cronSecret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const skipped = await cronSkipIfMaintenance();
    if (skipped) return skipped;

    try {
      const result = await run(req);
      return result instanceof NextResponse ? result : NextResponse.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'cron job failed';
      return NextResponse.json({ error: message }, { status: 500 });
    }
  };
}
