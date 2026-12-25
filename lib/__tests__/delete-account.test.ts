import { beforeEach, describe, expect, it, vi } from 'vitest';

const calls = vi.hoisted(() => ({ log: [] as string[], answer: { data: null, error: null } as unknown }));
vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { access_token: 't' } } }) },
    storage: {
      from: () => ({
        list: async (path: string) => ({
          data: path === 'u1' ? [{ name: 'b1' }, { name: 'b2' }] : path === 'u1/b1' ? [{ name: 'a.jpg' }] : [],
        }),
        remove: async (paths: string[]) => calls.log.push(`remove ${paths.join()}`),
      }),
    },
    rpc: async (name: string) => {
      calls.log.push(`rpc ${name}`);
      return calls.answer;
    },
  },
}));

const voice = vi.hoisted(() => ({ ok: true }));
vi.mock('@/lib/client/voice-clips', () => ({
  voiceRequest: async (_token: string, init: RequestInit) => {
    calls.log.push(`voice ${init.method}`);
    return voice.ok ? { consent: null, clips: [] } : null;
  },
}));

import { deleteAccount } from '@/lib/biographies';

const files = { ok: true };

describe('deleteAccount', () => {
  beforeEach(() => {
    calls.log = [];
    files.ok = true;
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      calls.log.push(`${init.method} ${url}`);
      return new Response('{}', { status: files.ok ? 200 : 500 });
    });
    voice.ok = true;
  });

  it('toglie prima voce e foto, poi chiama la funzione che esiste nel database', async () => {
    calls.answer = { data: { success: true }, error: null };
    expect(await deleteAccount('u1')).toEqual({ error: null });
    expect(calls.log).toEqual([
      'voice DELETE',
      'DELETE /api/account/files',
      'remove u1/b1/a.jpg',
      'rpc delete_user_account',
    ]);
  });

  it('non dà per riuscita una risposta che racconta un errore', async () => {
    calls.answer = { data: { success: false, error: 'no' }, error: null };
    expect(await deleteAccount('u1')).toEqual({ error: 'no' });
    calls.answer = { data: null, error: { message: 'rete' } };
    expect(await deleteAccount('u1')).toEqual({ error: 'rete' });
    calls.answer = { data: null, error: null };
    expect((await deleteAccount('u1')).error).toBeTruthy();
  });

  it('se i brani di voce non si cancellano, l’account resta: altrimenti nessuno li toglierebbe più', async () => {
    voice.ok = false;
    expect((await deleteAccount('u1')).error).toBeTruthy();
    expect(calls.log).toEqual(['voice DELETE']);
  });

  it('se PDF, testo e Word non si cancellano, l’account resta', async () => {
    files.ok = false;
    expect((await deleteAccount('u1')).error).toBeTruthy();
    expect(calls.log).not.toContain('rpc delete_user_account');
  });
});
