const CACHE_TTL_MS = 10_000;
/** Dopo un errore si riprova presto, ma non a ogni richiesta. */
const ERROR_TTL_MS = 5_000;
/** Quanto vale l'ultimo «accesa» letto davvero, se poi la lettura non riesce più. */
const STALE_ON_MS = 5 * 60_000;
/** Il middleware aspetta questa lettura per ogni pagina. */
const READ_TIMEOUT_MS = 1_500;

type CacheEntry = { enabled: boolean; expiresAt: number };

let cache: CacheEntry | null = null;
let lastReadOnAt: number | null = null;
let pending: Promise<boolean> | null = null;

/** Test helper — clears the in-memory maintenance flag cache. */
export function clearMaintenanceFlagCache(): void {
  cache = null;
  lastReadOnAt = null;
  pending = null;
}

/** Test helper — seeds the cache without a network call. */
export function seedMaintenanceFlagCache(enabled: boolean, ttlMs = CACHE_TTL_MS): void {
  cache = { enabled, expiresAt: Date.now() + ttlMs };
}

export type FetchMaintenanceOptions = {
  fetchImpl?: typeof fetch;
  now?: () => number;
};

/**
 * Reads `site_settings.maintenance` via Supabase REST (anon key).
 * Fail-open: on any error returns false and logs, unless the last value read was «on»
 * less than 5 minutes ago. In-memory cache ~10 seconds, one read at a time.
 */
export async function fetchMaintenanceEnabled(
  options: FetchMaintenanceOptions = {}
): Promise<boolean> {
  const now = options.now?.() ?? Date.now();
  if (cache && cache.expiresAt > now) {
    return cache.enabled;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    console.error('[maintenance] missing NEXT_PUBLIC_SUPABASE_URL or ANON_KEY; fail-open');
    return false;
  }

  pending ??= readFlag(url, anonKey, options.fetchImpl ?? fetch, now).finally(() => {
    pending = null;
  });
  return pending;
}

async function readFlag(
  url: string,
  anonKey: string,
  fetchImpl: typeof fetch,
  now: number
): Promise<boolean> {
  try {
    const endpoint = new URL('/rest/v1/site_settings', url);
    endpoint.searchParams.set('key', 'eq.maintenance');
    endpoint.searchParams.set('select', 'value');

    const res = await fetchImpl(endpoint.toString(), {
      method: 'GET',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        Accept: 'application/json',
      },
      // Edge-friendly; avoid Next fetch caching surprises in middleware.
      cache: 'no-store',
      signal: AbortSignal.timeout(READ_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const rows = (await res.json()) as Array<{ value?: { enabled?: unknown } }>;
    const enabled = rows[0]?.value?.enabled === true;
    lastReadOnAt = enabled ? now : null;
    cache = { enabled, expiresAt: now + CACHE_TTL_MS };
    return enabled;
  } catch (err) {
    console.error('[maintenance] REST read error', err);
    const enabled = lastReadOnAt !== null && now - lastReadOnAt < STALE_ON_MS;
    cache = { enabled, expiresAt: now + ERROR_TTL_MS };
    return enabled;
  }
}
