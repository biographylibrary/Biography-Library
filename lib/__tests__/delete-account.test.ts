import { beforeEach, describe, expect, it, vi } from 'vitest';

const session = vi.hoisted(() => ({ value: { access_token: 't' } as { access_token: string } | null }));
vi.mock('@/lib/supabase', () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: session.value } }) } },
}));

import { deleteAccount } from '@/lib/biographies';

describe('deleteAccount', () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    session.value = { access_token: 't' };
    fetchMock.mockReset().mockResolvedValue(new Response('{"ok":true}'));
    vi.stubGlobal('fetch', fetchMock);
  });

  it('è una richiesta sola: l’ordine fra righe e file lo decide il server', async () => {
    expect(await deleteAccount()).toEqual({ error: null });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith('/api/account', {
      method: 'DELETE',
      headers: { Authorization: 'Bearer t' },
    });
  });

  it('non dà per riuscita una risposta con errore, la rete assente o la sessione mancante', async () => {
    fetchMock.mockResolvedValueOnce(new Response('{"error":"delete_failed"}', { status: 500 }));
    expect(await deleteAccount()).toEqual({ error: 'delete_failed' });
    fetchMock.mockRejectedValueOnce(new Error('rete'));
    expect((await deleteAccount()).error).toBeTruthy();
    session.value = null;
    expect((await deleteAccount()).error).toBeTruthy();
  });
});
