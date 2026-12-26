/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';

let listener: (event: string, session: unknown) => void = () => {};
const read = vi.fn();
vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: null } }),
      onAuthStateChange: (cb: typeof listener) => {
        listener = cb;
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
    },
    from: () => ({ select: () => ({ eq: (_c: string, id: string) => ({ maybeSingle: () => read(id) }) }) }),
  },
}));
import { AuthProvider, useAuth } from '@/lib/auth-context';

function Probe() {
  const { role, profileReady } = useAuth();
  return <p data-testid="state">{`${role ?? 'nessuno'} ${profileReady ? 'pronto' : 'attesa'}`}</p>;
}
const state = () => screen.getByTestId('state').textContent;
const session = (id: string, name = '') => ({ access_token: 'a', refresh_token: 'r', user: { id, user_metadata: { name } } });
const settle = (ms = 0) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const admin = { data: { role: 'admin', account_status: 'active' }, error: null };
const broken = { data: null, error: { message: 'rete' } };

beforeEach(() => {
  vi.useFakeTimers();
  read.mockReset().mockResolvedValue(admin);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('lettura del profilo', () => {
  it('una lettura fallita si ripete e poi il ruolo arriva', async () => {
    read.mockResolvedValueOnce(broken);
    render(<AuthProvider><Probe /></AuthProvider>);
    await settle();
    act(() => listener('SIGNED_IN', session('u1')));
    await settle();
    expect(state()).toBe('nessuno attesa');
    await settle(1000);
    expect(state()).toBe('admin pronto');
  });

  it('un disturbo di rete non toglie il ruolo a chi l’aveva', async () => {
    render(<AuthProvider><Probe /></AuthProvider>);
    await settle();
    act(() => listener('SIGNED_IN', session('u1')));
    await settle();
    read.mockResolvedValue(broken);
    act(() => listener('USER_UPDATED', session('u1', 'Nuovo nome')));
    await settle(5000);
    expect(state()).toBe('admin pronto');
  });

  it('cambiando persona il ruolo di prima non passa a quella dopo', async () => {
    render(<AuthProvider><Probe /></AuthProvider>);
    await settle();
    act(() => listener('SIGNED_IN', session('u1')));
    await settle();
    read.mockResolvedValue(broken);
    act(() => listener('SIGNED_IN', session('u2')));
    await settle(5000);
    expect(state()).toBe('nessuno pronto');
  });
});
