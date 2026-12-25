import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { biographyFilePath } from '@/lib/biography-files';
import { withFakeStorage } from '@/lib/server/__tests__/helpers/fake-storage';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

let db: FakeDb;
let files: ReturnType<typeof withFakeStorage>;
let failDelete = false;
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));
vi.mock('@/lib/server/onboarding-api-auth', () => ({
  // La sessione vede solo ciò che le regole del database le lasciano toccare.
  getAuthenticatedUser: async () => ({
    user: { id: 'autore' },
    anonClient: failDelete
      ? { from: () => { const c: any = {}; c.delete = c.eq = c.select = () => c; c.maybeSingle = async () => ({ data: null, error: { message: 'frozen' } }); return c; } }
      : db.client,
  }),
}));

import { DELETE } from '@/app/api/biography/[id]/route';

const del = (id: string) =>
  DELETE(new NextRequest(`http://localhost/api/biography/${id}`, { method: 'DELETE' }), { params: Promise.resolve({ id }) });
const key = (id: string) => `biography-exports:${biographyFilePath(id, 'pdf')}`;

beforeEach(() => {
  failDelete = false;
  db = createFakeDb({
    biographies: [
      { id: 'orig', user_id: 'autore', status: 'published', translation_of: null },
      { id: 'trad', user_id: 'autore', status: 'published', translation_of: 'orig' },
      { id: 'altrui', user_id: 'x', status: 'published', translation_of: null },
    ],
  });
  files = withFakeStorage(db);
  for (const id of ['orig', 'trad', 'altrui']) files.set(key(id), { body: 'pdf', created_at: '' });
});

describe('DELETE /api/biography/[id]', () => {
  it('una traduzione pubblicata sparisce con i suoi file, l\'originale resta', async () => {
    expect((await del('trad')).status).toBe(200);
    expect(db.tables.biographies.map((b) => b.id)).toEqual(['orig', 'altrui']);
    expect([...files.keys()]).toEqual([key('orig'), key('altrui')]);
  });

  it('con l\'originale si tolgono anche i file delle traduzioni', async () => {
    expect((await del('orig')).status).toBe(200);
    expect([...files.keys()]).toEqual([key('altrui')]);
  });

  it('di un\'altra persona, o rifiutata dal database: niente si perde', async () => {
    expect((await del('altrui')).status).toBe(404);
    failDelete = true;
    expect((await del('orig')).status).toBe(500);
    expect(files.size).toBe(3);
  });
});
