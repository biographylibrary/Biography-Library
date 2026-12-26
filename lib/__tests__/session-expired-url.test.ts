import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/supabase', () => ({ supabase: { auth: {} } }));
import { sessionExpiredUrl } from '@/lib/auth-token';
import { safeInternalPath } from '@/lib/safe-internal-path';

describe('sessionExpiredUrl', () => {
  it('spiega e riporta alla pagina, parametri compresi', () => {
    const url = new URL(sessionExpiredUrl({ pathname: '/biography/b1/edit', search: '?tour=1&x=2' }), 'https://a.test');
    expect(url.pathname).toBe('/login');
    expect(url.searchParams.get('session_expired')).toBe('1');
    expect(safeInternalPath(url.searchParams.get('returnTo'))).toBe('/biography/b1/edit?tour=1&x=2');
  });

  it('dalle pagine di accesso non chiede di tornare lì', () => {
    expect(sessionExpiredUrl({ pathname: '/login', search: '?returnTo=/x' })).toBe('/login?session_expired=1');
  });
});
