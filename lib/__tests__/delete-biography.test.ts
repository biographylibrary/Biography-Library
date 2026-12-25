import { beforeEach, describe, expect, it, vi } from 'vitest';

const remove = vi.fn(async () => ({ error: null }));
vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { access_token: 'jwt' } } }) },
    storage: { from: () => ({ list: async () => ({ data: [{ name: 'foto.jpg' }] }), remove }) },
  },
}));

import { deleteBiography } from '@/lib/biographies';

describe('deleteBiography', () => {
  beforeEach(() => remove.mockClear());

  it('toglie le foto e passa dal server, che toglie anche i file pubblicati', async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ ok: true }) }));
    vi.stubGlobal('fetch', fetchMock);
    expect(await deleteBiography('b', 'u')).toEqual({ error: null });
    expect(remove).toHaveBeenCalledWith(['u/b/foto.jpg']);
    expect(fetchMock).toHaveBeenCalledWith('/api/biography/b', expect.objectContaining({ method: 'DELETE' }));
  });

  it('riferisce il rifiuto del server', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, json: async () => ({ error: 'frozen' }) })));
    expect(await deleteBiography('b', 'u')).toEqual({ error: 'frozen' });
  });
});
