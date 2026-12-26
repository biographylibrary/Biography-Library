import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { buildServiceClient } from '@/lib/server/service-client';
import { ACCOUNT_NOT_ACTIVE_ERROR } from '@/lib/server/require-ai-features';
import { isPlatformStaffRole } from '@/lib/server/staff-roles';
import { setAiFeaturesEnabled } from '@/lib/server/ai-features-preference';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Preferenza account: funzioni IA on/off.
 * Spegnendo: flag a false subito, poi purge memoria Echo su tutte le biografie
 * dell'utente (edizioni incluse). Thread hub senza biography_id non toccati.
 */
export async function POST(req: NextRequest) {
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { enabled?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (typeof body.enabled !== 'boolean') {
    return NextResponse.json({ error: 'enabled must be a boolean' }, { status: 400 });
  }

  const service = buildServiceClient();
  // Lo spegnimento, che cancella la memoria di Echo, resta possibile anche a chi non è attivo.
  if (body.enabled) {
    const { data } = await service
      .from('profiles')
      .select('account_status, role')
      .eq('id', auth.user.id)
      .maybeSingle();
    const profile = data as { account_status?: string; role?: string } | null;
    if (profile?.account_status !== 'active' && !isPlatformStaffRole(profile?.role)) {
      return NextResponse.json({ error: ACCOUNT_NOT_ACTIVE_ERROR }, { status: 403 });
    }
  }

  const result = await setAiFeaturesEnabled(service, auth.user.id, body.enabled);

  if (!result.ok) {
    if (result.error === 'memory_purge_failed') {
      return NextResponse.json(
        {
          error: 'memory_purge_failed',
          enabled: false,
          purgedBiographyIds: result.purgedBiographyIds,
          failedBiographyIds: result.failedBiographyIds,
        },
        { status: 500 }
      );
    }
    return NextResponse.json({ error: result.error, message: result.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    enabled: result.enabled,
    purgedBiographyIds: result.purgedBiographyIds,
  });
}
