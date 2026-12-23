import { TRUSTED_DEVICE_MARKER_COOKIE } from '@/lib/trusted-device-constants';

const ENDPOINT = '/api/auth/device';
/** Chi è uscito di proposito non va fatto rientrare, nemmeno se il cookie è rimasto. */
const SIGNED_OUT_KEY = 'bl_signed_out';
const RENEWED_KEY = 'bl_device_renewed_at';
const RENEW_EVERY_MS = 24 * 60 * 60 * 1000;

export interface TrustedDevice {
  id: string;
  label: string;
  lastUsedAt: string;
  current: boolean;
}

function readLocal(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* memoria non disponibile */
  }
}

async function call(path: string, init: RequestInit, timeoutMs = 8000): Promise<Response | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(path, {
      ...init,
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) },
      signal: controller.signal,
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Attivazione e rinnovo toccano lo stesso cookie: uno alla volta. */
let cookieQueue: Promise<unknown> = Promise.resolve();
function inCookieOrder<T>(task: () => Promise<T>): Promise<T> {
  const run = cookieQueue.then(task, task);
  cookieQueue = run.catch(() => {});
  return run;
}

const bearer = (accessToken: string) => ({ Authorization: `Bearer ${accessToken}` });

export function isTrustedDevice(): boolean {
  if (typeof document === 'undefined') return false;
  return document.cookie
    .split(';')
    .some((part) => part.trim() === `${TRUSTED_DEVICE_MARKER_COOKIE}=1`);
}

export function markSignedOut(signedOut: boolean): void {
  writeLocal(SIGNED_OUT_KEY, signedOut ? '1' : null);
  // Al prossimo accesso il cookie va ricontrollato subito: potrebbe essere di un altro account.
  if (signedOut) writeLocal(RENEWED_KEY, null);
}

export function canRestoreSession(): boolean {
  return isTrustedDevice() && readLocal(SIGNED_OUT_KEY) !== '1';
}

export async function restoreDeviceSession(): Promise<{
  access_token: string;
  refresh_token: string;
} | null> {
  const res = await call(`${ENDPOINT}/restore`, { method: 'POST' });
  if (!res?.ok) return null;
  const body = await res.json().catch(() => null);
  if (!body?.accessToken || !body?.refreshToken) return null;
  return { access_token: body.accessToken, refresh_token: body.refreshToken };
}

export function rememberThisDevice(
  accessToken: string
): Promise<'ok' | 'staff_not_allowed' | 'failed'> {
  return inCookieOrder(async () => {
    const res = await call(ENDPOINT, { method: 'POST', headers: bearer(accessToken), body: '{}' });
    if (res?.ok) {
      writeLocal(RENEWED_KEY, String(Date.now()));
      return 'ok';
    }
    const body = await res?.json().catch(() => null);
    return body?.error === 'staff_not_allowed' ? 'staff_not_allowed' : 'failed';
  });
}

/** Sposta avanti la scadenza, al massimo una volta al giorno. */
export function renewThisDevice(accessToken: string): Promise<void> {
  return inCookieOrder(async () => {
    if (!isTrustedDevice()) return;
    if (Date.now() - Number(readLocal(RENEWED_KEY) ?? 0) < RENEW_EVERY_MS) return;
    const res = await call(ENDPOINT, {
      method: 'POST',
      headers: bearer(accessToken),
      body: JSON.stringify({ renewOnly: true }),
    });
    if (res?.ok) writeLocal(RENEWED_KEY, String(Date.now()));
  });
}

export async function forgetThisDevice(): Promise<boolean> {
  if (!isTrustedDevice()) return true;
  const res = await call(
    ENDPOINT,
    { method: 'DELETE', body: JSON.stringify({ scope: 'current' }) },
    3000
  );
  return Boolean(res?.ok);
}

export async function listTrustedDevices(accessToken: string): Promise<TrustedDevice[] | null> {
  const res = await call(ENDPOINT, { method: 'GET', headers: bearer(accessToken) });
  if (!res?.ok) return null;
  const body = await res.json().catch(() => null);
  return Array.isArray(body?.devices) ? body.devices : null;
}

export async function revokeTrustedDevices(
  accessToken: string,
  target: { scope: 'all' } | { scope: 'one'; id: string }
): Promise<boolean> {
  const res = await call(ENDPOINT, {
    method: 'DELETE',
    headers: bearer(accessToken),
    body: JSON.stringify(target),
  });
  return Boolean(res?.ok);
}
