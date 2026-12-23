import { NextRequest, NextResponse } from 'next/server';
import { buildAnonClient } from '@/lib/server/anon-client';
import { buildServiceClient } from '@/lib/server/service-client';
import { isPlatformStaffRole } from '@/lib/server/staff-roles';
import { TRUSTED_DEVICE_COOKIE } from '@/lib/trusted-device-constants';
import {
  clearDeviceCookieHeaders,
  deviceCookieHeaders,
  findDevice,
  revokeDevice,
  sessionIdFromJwt,
  touchDevice,
} from '@/lib/server/trusted-devices';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function reply(body: unknown, status: number, cookies: string[] = []): NextResponse {
  const res = NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
  cookies.forEach((value) => res.headers.append('Set-Cookie', value));
  return res;
}

/** Riapre la sessione su un dispositivo collegato che ha perso i dati locali. */
export async function POST(req: NextRequest) {
  const token = req.cookies.get(TRUSTED_DEVICE_COOKIE)?.value;
  if (!token) return reply({ error: 'not_registered' }, 401, clearDeviceCookieHeaders());

  try {
    const db = buildServiceClient();
    const device = await findDevice(db, token);
    if (!device) return reply({ error: 'not_registered' }, 401, clearDeviceCookieHeaders());

    const { data: profile, error: profileError } = await db
      .from('profiles')
      .select('role, account_status')
      .eq('id', device.user_id)
      .maybeSingle();
    if (profileError) throw new Error(profileError.message);
    if (!profile || profile.account_status === 'suspended' || isPlatformStaffRole(profile.role)) {
      await revokeDevice(db, device);
      return reply({ error: 'forbidden' }, 403, clearDeviceCookieHeaders());
    }

    const { data: found, error: userError } = await db.auth.admin.getUserById(device.user_id);
    const email = found?.user?.email;
    if (userError || !email) throw new Error('user lookup failed');

    // generateLink non spedisce nulla: il codice si consuma subito qui sotto.
    const { data: link, error: linkError } = await db.auth.admin.generateLink({
      type: 'magiclink',
      email,
    });
    const tokenHash = link?.properties?.hashed_token;
    if (linkError || !tokenHash) throw new Error('link generation failed');

    const { data: verified, error: verifyError } = await buildAnonClient().auth.verifyOtp({
      token_hash: tokenHash,
      type: 'email',
    });
    const session = verified?.session;
    if (verifyError || !session) throw new Error('session creation failed');

    await touchDevice(db, device.id, sessionIdFromJwt(session.access_token));
    return reply(
      { accessToken: session.access_token, refreshToken: session.refresh_token },
      200,
      deviceCookieHeaders(token)
    );
  } catch (err) {
    console.error('[trusted-device] restore:', err instanceof Error ? err.message : 'unknown');
    return reply({ error: 'server_error' }, 500);
  }
}
