import { NextRequest, NextResponse } from 'next/server';
import { deleteAccount } from '@/lib/server/delete-account';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { buildServiceClient } from '@/lib/server/service-client';

export const dynamic = 'force-dynamic';

/** Chi racconta elimina il proprio account: biografie, foto, voce, file e copie d'archivio. */
export async function DELETE(req: NextRequest) {
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    await deleteAccount(buildServiceClient(), auth.user.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[api/account]', err);
    return NextResponse.json({ error: 'delete_failed' }, { status: 500 });
  }
}
