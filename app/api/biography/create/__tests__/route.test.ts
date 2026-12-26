import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

let db: FakeDb;
vi.mock('@/lib/supabase', () => ({ supabase: {} }));
const mint = vi.fn();
vi.mock('@/lib/server/onboarding-api-auth', () => ({
  getAuthenticatedUser: async () => ({ user: { id: 'u1' }, anonClient: db.client }),
}));
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));
vi.mock('@/lib/server/um-id-registry', () => ({ mintUmIdFor: (...a: unknown[]) => mint(...a) }));

import { POST } from '@/app/api/biography/create/route';

const create = (biographyType: string) =>
  POST(
    new NextRequest('http://localhost/api/biography/create', {
      method: 'POST',
      body: JSON.stringify({ title: 'Nonna Ada', authorName: 'Ugo', biographyType, contentLanguage: 'it' }),
    })
  );
const declared = (type: string | null, at: string | null) => {
  db = createFakeDb({
    profiles: [{ id: 'u1', legal_declaration_type: type, legal_declaration_accepted_at: at }],
    biographies: [],
  });
};

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  mint.mockReset().mockResolvedValue({ umIdNormalized: 'um1', umIdCanonical: 'UM-1' });
  declared('memorial', '2026-12-01');
});

describe('POST /api/biography/create', () => {
  it('con la dichiarazione giusta crea il memorial', async () => {
    const res = await create('memorial');
    expect(res.status).toBe(200);
    expect((await res.json()).data).toMatchObject({ biography_type: 'memorial', um_id: 'um1' });
  });

  it.each([
    ['di un altro tipo', 'autobiography', '2026-12-01'],
    ['mai confermata', 'memorial', null],
  ])('dichiarazione %s: 409 e nessuna biografia', async (_name, type, at) => {
    declared(type, at);
    const res = await create('memorial');
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: 'declaration_required' });
    expect(db.tables.biographies).toHaveLength(0);
  });

  it('se l’identificativo non si conia, la biografia creata resta un esito positivo', async () => {
    mint.mockRejectedValue(new Error('registro occupato'));
    const res = await create('memorial');
    expect(res.status).toBe(200);
    expect((await res.json()).data).toMatchObject({ title: 'Nonna Ada' });
  });
});
