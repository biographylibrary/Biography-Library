import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { buildServiceClient } from '@/lib/server/service-client';
import { removeUserExports } from '@/lib/server/user-files';

export const dynamic = 'force-dynamic';

/**
 * Prima di eliminare l'account: toglie PDF, testo, Word e copertine delle proprie biografie,
 * che solo il server può cancellare e che dopo nessuno saprebbe più ritrovare.
 */
export async function DELETE(req: NextRequest) {
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    await removeUserExports(buildServiceClient(), auth.user.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[api/account/files]', err);
    return NextResponse.json({ error: 'delete_failed' }, { status: 500 });
  }
}
