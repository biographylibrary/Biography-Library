import { supabase } from '@/lib/supabase';
import { clearSupabaseAuthStorage } from '@/lib/auth-storage';
import { canRestoreSession } from '@/lib/trusted-device';

export function isAuthenticationRequiredError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('authentication required') ||
    lower.includes('session_expired') ||
    lower.includes('token_expired') ||
    lower.includes('jwt expired')
  );
}

const RELOADED_KEY = 'bl_session_reload_at';

/** Un solo tentativo al minuto: se non basta si va all'accesso, senza girare in tondo. */
function reloadedRecently(): boolean {
  try {
    const recent = Date.now() - Number(sessionStorage.getItem(RELOADED_KEY) ?? 0) < 60_000;
    if (!recent) sessionStorage.setItem(RELOADED_KEY, String(Date.now()));
    return recent;
  } catch {
    return true;
  }
}

/** Accesso con la spiegazione e il ritorno a dove si era; da una pagina senza sessione non serve tornare. */
export function sessionExpiredUrl({ pathname, search }: { pathname: string; search: string }): string {
  const params = new URLSearchParams({ session_expired: '1' });
  if (!['/', '/login', '/register'].includes(pathname)) params.set('returnTo', `${pathname}${search}`);
  return `/login?${params}`;
}

/** Clears broken local auth and sends the user to the login screen. */
export function invalidateLocalAuthSession(): void {
  if (typeof window === 'undefined') return;
  clearSupabaseAuthStorage();
  void supabase.auth.signOut({ scope: 'local' }).catch(() => {});
  // Con l'accesso lungo si ricarica la stessa pagina: AuthProvider riapre la sessione.
  if (canRestoreSession() && !reloadedRecently()) {
    window.location.reload();
    return;
  }
  window.location.assign(sessionExpiredUrl(window.location));
}

/** Fresh JWT from Supabase storage, validated with getUser and refreshed when needed. */
export async function getValidAccessToken(): Promise<string | null> {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error || !session?.access_token) return null;

  const expiresAt = session.expires_at ?? 0;
  const nowSecs = Math.floor(Date.now() / 1000);
  const needsRefresh = expiresAt - nowSecs < 300;

  let accessToken = session.access_token;

  if (needsRefresh) {
    const { data: refreshed, error: refreshError } = await supabase.auth.refreshSession();
    if (!refreshError && refreshed.session?.access_token) {
      accessToken = refreshed.session.access_token;
    } else {
      const {
        data: { session: freshSession },
      } = await supabase.auth.getSession();
      if (
        !freshSession?.access_token ||
        !freshSession.expires_at ||
        freshSession.expires_at <= nowSecs
      ) {
        return null;
      }
      accessToken = freshSession.access_token;
    }
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    const { data: refreshed, error: refreshError } = await supabase.auth.refreshSession();
    if (!refreshError && refreshed.session?.access_token) {
      return refreshed.session.access_token;
    }
    return null;
  }

  return accessToken;
}

/** Agent API fetch with token refresh + one 401 retry. */
export async function fetchWithAgentAuth(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<Response> {
  let token = await getValidAccessToken();
  if (!token) {
    invalidateLocalAuthSession();
    throw new Error('Authentication required');
  }

  const withAuth = (jwt: string) => {
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${jwt}`);
    return fetch(input, { ...init, headers });
  };

  let res = await withAuth(token);
  if (res.status !== 401) return res;

  const { data: refreshed, error: refreshError } = await supabase.auth.refreshSession();
  if (!refreshError && refreshed.session?.access_token) {
    token = refreshed.session.access_token;
  } else {
    token = (await getValidAccessToken()) ?? null;
  }

  if (!token) {
    invalidateLocalAuthSession();
    throw new Error('Authentication required');
  }

  res = await withAuth(token);
  if (res.status === 401) {
    invalidateLocalAuthSession();
    throw new Error('Authentication required');
  }

  return res;
}
