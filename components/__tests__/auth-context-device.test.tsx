/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';

let listener: (event: string, session: unknown) => void = () => {};
const setSession = vi.fn();
const signOutMock = vi.fn();

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: null } }),
      onAuthStateChange: (cb: typeof listener) => {
        listener = cb;
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
      setSession: (...a: unknown[]) => setSession(...a),
      signOut: (...a: unknown[]) => signOutMock(...a),
    },
    from: () => {
      const q = {
        select: () => q,
        eq: () => q,
        maybeSingle: async () => ({ data: { role: 'user', account_status: 'active' }, error: null }),
      };
      return q;
    },
  },
}));

import { AuthProvider, useAuth } from '@/lib/auth-context';

const session = { access_token: 'a', refresh_token: 'r', user: { id: 'u1' } };
const fetchMock = vi.fn();

function Probe() {
  const { user, loading, signOut } = useAuth();
  return (
    <>
      <p data-testid="state">{loading ? 'carica' : user ? user.id : 'fuori'}</p>
      <button onClick={() => void signOut()}>qui</button>
      <button onClick={() => void signOut({ everywhere: true })}>ovunque</button>
    </>
  );
}
const state = () => screen.getByTestId('state').textContent;

beforeEach(() => {
  localStorage.clear();
  document.cookie = 'bl_device_on=1';
  setSession.mockReset().mockImplementation(async () => listener('SIGNED_IN', session));
  signOutMock.mockReset().mockResolvedValue({ error: null });
  fetchMock.mockReset().mockResolvedValue(
    new Response(JSON.stringify({ accessToken: 'a', refreshToken: 'r' }), { status: 200 })
  );
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  document.cookie = 'bl_device_on=; Max-Age=0';
  vi.unstubAllGlobals();
});

describe('AuthProvider e accesso lungo', () => {
  it('dati locali persi: rientra da solo senza mostrare «fuori»', async () => {
    render(<AuthProvider><Probe /></AuthProvider>);
    act(() => listener('INITIAL_SESSION', null));
    expect(state()).toBe('carica');
    await waitFor(() => expect(state()).toBe('u1'));
    expect(setSession).toHaveBeenCalledWith({ access_token: 'a', refresh_token: 'r' });
  });

  it('se il server rifiuta, si arriva all’accesso normale', async () => {
    fetchMock.mockResolvedValue(new Response('{}', { status: 401 }));
    render(<AuthProvider><Probe /></AuthProvider>);
    act(() => listener('INITIAL_SESSION', null));
    await waitFor(() => expect(state()).toBe('fuori'));
  });

  it('chi è uscito di proposito non rientra, anche se il cookie è rimasto', async () => {
    localStorage.setItem('bl_signed_out', '1');
    render(<AuthProvider><Probe /></AuthProvider>);
    act(() => listener('INITIAL_SESSION', null));
    await waitFor(() => expect(state()).toBe('fuori'));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('chi non ha l’accesso lungo non genera richieste', async () => {
    document.cookie = 'bl_device_on=; Max-Age=0';
    render(<AuthProvider><Probe /></AuthProvider>);
    act(() => listener('INITIAL_SESSION', null));
    await waitFor(() => expect(state()).toBe('fuori'));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('uscire qui è locale; «ovunque» chiude tutto', async () => {
    render(<AuthProvider><Probe /></AuthProvider>);
    await act(async () => screen.getByText('qui').click());
    await waitFor(() => expect(signOutMock).toHaveBeenLastCalledWith({ scope: 'local' }));
    await act(async () => screen.getByText('ovunque').click());
    await waitFor(() => expect(signOutMock).toHaveBeenLastCalledWith({ scope: 'global' }));
  });

  it('quando la sessione si rinnova l\'utente resta lo stesso oggetto: l\'editor non ricarica il testo', async () => {
    const seen: unknown[] = [];
    function Watch() {
      const { user } = useAuth();
      if (user && seen.at(-1) !== user) seen.push(user);
      return null;
    }
    render(<AuthProvider><Watch /></AuthProvider>);
    act(() => listener('INITIAL_SESSION', null));
    await waitFor(() => expect(seen.length).toBeGreaterThan(0));
    const before = seen.length;
    act(() => listener('TOKEN_REFRESHED', { ...session, access_token: 'b', user: { id: 'u1' } }));
    expect(seen).toHaveLength(before);
  });
});
