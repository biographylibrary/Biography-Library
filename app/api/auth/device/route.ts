import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { buildServiceClient } from '@/lib/server/service-client';
import { isPlatformStaffRole } from '@/lib/server/staff-roles';
import { TRUSTED_DEVICE_COOKIE } from '@/lib/trusted-device-constants';
import {
  clearDeviceCookieHeaders,
  deviceCookieHeaders,
  deviceLabel,
  findDevice,
  listDevices,
  registerDevice,
  revokeDevice,
  sessionIdFromJwt,
  touchDevice,
} from '@/lib/server/trusted-devices';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function reply(body: unknown, status = 200, cookies: string[] = []): NextResponse {
  const res = NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
  cookies.forEach((value) => res.headers.append('Set-Cookie', value));
  return res;
}

function failure(where: string, err: unknown): NextResponse {
  console.error(`[trusted-device] ${where}:`, err instanceof Error ? err.message : 'unknown');
  return reply({ error: 'server_error' }, 500);
}

/** Dispositivi collegati dell'autore. */
export async function GET(req: NextRequest) {
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) return reply({ error: auth.error }, auth.status);
  try {
    const db = buildServiceClient();
    const current = await findDevice(db, req.cookies.get(TRUSTED_DEVICE_COOKIE)?.value);
    const now = Date.now();
    const devices = (await listDevices(db, auth.user.id))
      .filter((d) => new Date(d.expires_at).getTime() > now)
      .map((d) => ({
        id: d.id,
        label: d.label,
        lastUsedAt: d.last_used_at,
        current: d.id === current?.id,
      }));
    return reply({ devices });
  } catch (err) {
    return failure('list', err);
  }
}

/** Attiva l'accesso lungo su questo dispositivo, o lo rinnova se è già attivo. */
export async function POST(req: NextRequest) {
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) return reply({ error: auth.error }, auth.status);
  try {
    const db = buildServiceClient();
    const { data: profile, error } = await db
      .from('profiles')
      .select('role, account_status')
      .eq('id', auth.user.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    // Chi modera vede testi altrui: niente accesso di 12 mesi per lo staff.
    if (isPlatformStaffRole(profile?.role)) {
      return reply({ error: 'staff_not_allowed' }, 403, clearDeviceCookieHeaders());
    }
    if (profile?.account_status === 'suspended') return reply({ error: 'forbidden' }, 403);

    const jwt = (req.headers.get('authorization') ?? '').slice(7);
    const sessionId = sessionIdFromJwt(jwt);
    const token = req.cookies.get(TRUSTED_DEVICE_COOKIE)?.value;
    const existing = await findDevice(db, token);
    if (token && existing?.user_id === auth.user.id) {
      await touchDevice(db, existing.id, sessionId);
      return reply({ ok: true }, 200, deviceCookieHeaders(token));
    }
    const body = await req.json().catch(() => null);
    if (body?.renewOnly === true) {
      return reply({ error: 'not_registered' }, 404, clearDeviceCookieHeaders());
    }
    const created = await registerDevice(db, {
      userId: auth.user.id,
      sessionId,
      label: deviceLabel(req.headers.get('user-agent')),
    });
    return reply({ ok: true }, 200, deviceCookieHeaders(created));
  } catch (err) {
    return failure('register', err);
  }
}

/**
 * `{scope:'current'}` dimentica questo dispositivo: basta il cookie, perché
 * all'uscita la sessione può essere già scaduta. `{scope:'one', id}` e
 * `{scope:'all'}` chiedono l'accesso.
 */
export async function DELETE(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { scope?: string; id?: string } | null;
  try {
    const db = buildServiceClient();
    if (body?.scope === 'current') {
      const device = await findDevice(db, req.cookies.get(TRUSTED_DEVICE_COOKIE)?.value);
      // La sessione resta aperta: chi esce la chiude da sé, chi spegne l'opzione la tiene.
      if (device) await revokeDevice(db, { ...device, session_id: null });
      return reply({ ok: true }, 200, clearDeviceCookieHeaders());
    }

    const auth = await getAuthenticatedUser(req);
    if ('error' in auth) return reply({ error: auth.error }, auth.status);
    const devices = await listDevices(db, auth.user.id);

    if (body?.scope === 'all') {
      // La sessione di chi chiede resta viva ancora un istante: serve all'app per chiudere tutte le altre,
      // comprese quelle senza accesso lungo, che qui non sono in elenco.
      const mine = sessionIdFromJwt((req.headers.get('authorization') ?? '').slice(7));
      for (const device of devices) {
        await revokeDevice(db, device.session_id === mine ? { ...device, session_id: null } : device);
      }
      return reply({ ok: true }, 200, clearDeviceCookieHeaders());
    }
    if (body?.scope === 'one' && body.id) {
      const device = devices.find((d) => d.id === body.id);
      if (!device) return reply({ error: 'not_found' }, 404);
      await revokeDevice(db, device);
      return reply({ ok: true });
    }
    return reply({ error: 'invalid_scope' }, 400);
  } catch (err) {
    return failure('revoke', err);
  }
}
