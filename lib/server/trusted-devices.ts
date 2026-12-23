import { createHash, randomBytes } from 'crypto';
import type { AnyClient } from '@/lib/server/service-client';
import {
  MAX_TRUSTED_DEVICES,
  TRUSTED_DEVICE_COOKIE,
  TRUSTED_DEVICE_COOKIE_PATH,
  TRUSTED_DEVICE_MARKER_COOKIE,
  TRUSTED_DEVICE_MAX_AGE_SEC,
} from '@/lib/trusted-device-constants';

export interface TrustedDeviceRow {
  id: string;
  user_id: string;
  token_hash: string;
  label: string;
  session_id: string | null;
  created_at: string;
  last_used_at: string;
  expires_at: string;
}

const TABLE = 'trusted_devices';

export function hashDeviceToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function expiryFrom(now: Date): string {
  return new Date(now.getTime() + TRUSTED_DEVICE_MAX_AGE_SEC * 1000).toISOString();
}

/** Nome del dispositivo dal browser: solo il tipo, nessuna impronta tecnica. */
export function deviceLabel(userAgent: string | null | undefined): string {
  const ua = userAgent ?? '';
  if (/iPhone|iPod/i.test(ua)) return 'iPhone';
  if (/iPad/i.test(ua)) return 'iPad';
  if (/Android/i.test(ua)) return 'Android';
  if (/Windows/i.test(ua)) return 'Windows';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac';
  if (/Linux/i.test(ua)) return 'Linux';
  return '';
}

/** `session_id` dal JWT. Da usare solo su un token già verificato con getUser. */
export function sessionIdFromJwt(jwt: string): string | null {
  try {
    const payload = JSON.parse(Buffer.from(jwt.split('.')[1] ?? '', 'base64url').toString('utf8'));
    return typeof payload.session_id === 'string' ? payload.session_id : null;
  } catch {
    return null;
  }
}

/** Dispositivo valido per quel gettone, oppure `null` (assente o scaduto). */
export async function findDevice(
  db: AnyClient,
  token: string | undefined,
  now = new Date()
): Promise<TrustedDeviceRow | null> {
  if (!token) return null;
  const { data, error } = await db
    .from(TABLE)
    .select('*')
    .eq('token_hash', hashDeviceToken(token))
    .maybeSingle();
  if (error) throw new Error(`trusted_devices: ${error.message}`);
  const row = data as TrustedDeviceRow | null;
  if (!row || new Date(row.expires_at).getTime() <= now.getTime()) return null;
  return row;
}

export async function touchDevice(
  db: AnyClient,
  deviceId: string,
  sessionId: string | null,
  now = new Date()
): Promise<void> {
  const { error } = await db
    .from(TABLE)
    .update({
      session_id: sessionId,
      last_used_at: now.toISOString(),
      expires_at: expiryFrom(now),
    })
    .eq('id', deviceId);
  if (error) throw new Error(`trusted_devices: ${error.message}`);
}

/** Registra il dispositivo e restituisce il gettone in chiaro, da mettere solo nel cookie. */
export async function registerDevice(
  db: AnyClient,
  input: { userId: string; sessionId: string | null; label: string },
  now = new Date()
): Promise<string> {
  const token = randomBytes(32).toString('base64url');
  const { error } = await db.from(TABLE).insert({
    user_id: input.userId,
    token_hash: hashDeviceToken(token),
    label: input.label,
    session_id: input.sessionId,
    last_used_at: now.toISOString(),
    expires_at: expiryFrom(now),
  });
  if (error) throw new Error(`trusted_devices: ${error.message}`);

  const devices = await listDevices(db, input.userId);
  for (const old of devices.slice(MAX_TRUSTED_DEVICES)) await revokeDevice(db, old);
  return token;
}

/** Dal più recente al più vecchio. */
export async function listDevices(db: AnyClient, userId: string): Promise<TrustedDeviceRow[]> {
  const { data, error } = await db
    .from(TABLE)
    .select('*')
    .eq('user_id', userId)
    .order('last_used_at', { ascending: false });
  if (error) throw new Error(`trusted_devices: ${error.message}`);
  return (data ?? []) as TrustedDeviceRow[];
}

/** Toglie il gettone e chiude la sessione aperta su quel dispositivo. */
export async function revokeDevice(
  db: AnyClient,
  device: Pick<TrustedDeviceRow, 'id' | 'user_id' | 'session_id'>
): Promise<void> {
  const { error } = await db.from(TABLE).delete().eq('id', device.id);
  if (error) throw new Error(`trusted_devices: ${error.message}`);
  if (device.session_id) {
    const { error: sessionError } = await db.rpc('end_user_session', {
      p_user_id: device.user_id,
      p_session_id: device.session_id,
    });
    if (sessionError) throw new Error(`end_user_session: ${sessionError.message}`);
  }
}

function cookie(name: string, value: string, attributes: string, maxAge: number): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${name}=${value}; ${attributes}; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

export function deviceCookieHeaders(token: string): string[] {
  return [
    cookie(TRUSTED_DEVICE_COOKIE, token, `Path=${TRUSTED_DEVICE_COOKIE_PATH}; HttpOnly`, TRUSTED_DEVICE_MAX_AGE_SEC),
    cookie(TRUSTED_DEVICE_MARKER_COOKIE, '1', 'Path=/', TRUSTED_DEVICE_MAX_AGE_SEC),
  ];
}

export function clearDeviceCookieHeaders(): string[] {
  return [
    cookie(TRUSTED_DEVICE_COOKIE, '', `Path=${TRUSTED_DEVICE_COOKIE_PATH}; HttpOnly`, 0),
    cookie(TRUSTED_DEVICE_MARKER_COOKIE, '', 'Path=/', 0),
  ];
}
