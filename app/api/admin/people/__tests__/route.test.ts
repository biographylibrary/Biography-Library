import { describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createFakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

const state = vi.hoisted(() => ({ role: 'reviewer' }));
const db = createFakeDb({ profiles: [{ id: 'a', name: 'Anna', email: 'anna@example.com', phone: '079' }] });
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));
vi.mock('@/lib/server/admin-api-auth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/server/admin-api-auth')>()),
  getCallerStaffContext: async () => ({ userId: 'x', role: state.role }),
}));

import { POST } from '@/app/api/admin/people/route';

const ask = (ids: unknown) =>
  POST(new NextRequest('http://localhost/api/admin/people', { method: 'POST', body: JSON.stringify({ ids }) }));

describe('POST /api/admin/people', () => {
  it('al revisore solo il nome, all’amministratore anche l’email', async () => {
    state.role = 'reviewer';
    expect(await (await ask(['a'])).json()).toEqual({ people: [{ id: 'a', name: 'Anna', email: null }] });
    state.role = 'admin';
    expect(await (await ask(['a'])).json()).toEqual({ people: [{ id: 'a', name: 'Anna', email: 'anna@example.com' }] });
  });

  it('chi non è dello staff non riceve nulla, e una lista senza limiti è rifiutata', async () => {
    state.role = 'user';
    expect((await ask(['a'])).status).toBe(403);
    state.role = 'admin';
    expect((await ask(Array.from({ length: 201 }, (_, i) => String(i)))).status).toBe(400);
  });
});
