/**
 * Versione dell'app: l'ora UTC della compilazione, «2026.12.24-0041», scritta nel
 * codice da next.config.js. L'app aperta la confronta con quella del server per
 * accorgersi di essere rimasta indietro. L'ordine alfabetico è quello del tempo.
 */
export const APP_VERSION = process.env.APP_BUILD_VERSION ?? '';

const FORMAT = /^(\d{4})\.(\d{2})\.(\d{2})-(\d{2})(\d{2})$/;

export function versionDate(version: string): Date | null {
  const m = FORMAT.exec(version);
  if (!m) return null;
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
}

/** Solo «più recente», mai «diversa»: una risposta vecchia non deve proporre un aggiornamento. */
export function isNewerVersion(candidate: string | null, current: string = APP_VERSION): boolean {
  return Boolean(candidate && FORMAT.test(candidate) && FORMAT.test(current) && candidate > current);
}

/** Versione sul server, o `null` se non si riesce a saperla (rete assente, manutenzione). */
export async function fetchServerVersion(): Promise<string | null> {
  try {
    // Il parametro evita che il service worker risponda con una copia salvata.
    const res = await fetch(`/api/version?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const body = (await res.json()) as { version?: unknown };
    return typeof body.version === 'string' ? body.version : null;
  } catch {
    return null;
  }
}
