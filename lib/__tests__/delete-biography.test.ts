import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/supabase', () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: { access_token: 'jwt' } } }) } },
}));
const clearStoryDraft = vi.hoisted(() => vi.fn());
vi.mock('@/lib/story/draft', () => ({ clearStoryDraft }));

import { deleteBiography } from '@/lib/biographies';

describe('deleteBiography', () => {
  beforeEach(() => clearStoryDraft.mockClear());

  it('passa dal server, che toglie anche foto e file, e pulisce la bozza sul dispositivo', async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ ok: true }) }));
    vi.stubGlobal('fetch', fetchMock);
    expect(await deleteBiography('b')).toEqual({ error: null });
    expect(fetchMock).toHaveBeenCalledWith('/api/biography/b', expect.objectContaining({ method: 'DELETE' }));
    expect(clearStoryDraft).toHaveBeenCalledWith('b');
  });

  it('riferisce il rifiuto del server, e allora non si perde nulla', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, json: async () => ({ error: 'frozen' }) })));
    expect(await deleteBiography('b')).toEqual({ error: 'frozen' });
    expect(clearStoryDraft).not.toHaveBeenCalled();
  });
});
