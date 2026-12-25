import { NextRequest, NextResponse } from 'next/server';
import { LEGAL_ACCEPTANCE_VERSION } from '@/lib/legal/acceptance';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { buildServiceClient } from '@/lib/server/service-client';

export const dynamic = 'force-dynamic';

/** Registra l'accettazione dei testi in vigore. La versione la decide il server. */
export async function POST(req: NextRequest) {
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  // Una pagina rimasta aperta mostra i testi di prima: non può valere per quelli nuovi.
  const body = (await req.json().catch(() => null)) as { version?: string } | null;
  if (body?.version !== LEGAL_ACCEPTANCE_VERSION) {
    return NextResponse.json({ error: 'outdated' }, { status: 409 });
  }
  const { error } = await buildServiceClient().rpc('record_legal_acceptance', {
    p_user_id: auth.user.id,
    p_version: LEGAL_ACCEPTANCE_VERSION,
  });
  if (error) {
    console.error('[legal-acceptance]', error.message);
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
