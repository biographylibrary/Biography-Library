import { beforeEach, describe, expect, it, vi } from 'vitest';

const calls = vi.hoisted(() => ({ log: [] as string[], answer: { data: null, error: null } as unknown }));
vi.mock('@/lib/supabase', () => ({
  supabase: {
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

import { deleteAccount } from '@/lib/biographies';

describe('deleteAccount', () => {
  beforeEach(() => {
    calls.log = [];
  });

  it('toglie prima le foto, poi chiama la funzione che esiste nel database', async () => {
    calls.answer = { data: { success: true }, error: null };
    expect(await deleteAccount('u1')).toEqual({ error: null });
    expect(calls.log).toEqual(['remove u1/b1/a.jpg', 'rpc delete_user_account']);
  });

  it('non dà per riuscita una risposta che racconta un errore', async () => {
    calls.answer = { data: { success: false, error: 'no' }, error: null };
    expect(await deleteAccount('u1')).toEqual({ error: 'no' });
    calls.answer = { data: null, error: { message: 'rete' } };
    expect(await deleteAccount('u1')).toEqual({ error: 'rete' });
    calls.answer = { data: null, error: null };
    expect((await deleteAccount('u1')).error).toBeTruthy();
  });
});
