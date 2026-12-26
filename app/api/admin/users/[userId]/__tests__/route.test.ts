import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

let db: FakeDb;
const order: string[] = [];
const deleteAccount = vi.fn();
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));
vi.mock('@/lib/server/delete-account', () => ({ deleteAccount: (...a: unknown[]) => deleteAccount(...a) }));
vi.mock('@/lib/server/admin-api-auth', async (original) => ({
  ...(await original<typeof import('@/lib/server/admin-api-auth')>()),
  getCallerStaffContext: async () => ({ userId: 'capo', role: 'super_admin' }),
}));
vi.mock('@/lib/server/email', () => ({
  sendAccountDeletedEmail: async (to: string, language: string) => void order.push(`email ${to} ${language}`),
}));

import { DELETE } from '@/app/api/admin/users/[userId]/route';

const del = () =>
  DELETE(new NextRequest('http://localhost/api/admin/users/u1', { method: 'DELETE' }), {
    params: Promise.resolve({ userId: 'u1' }),
  });

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  order.length = 0;
  deleteAccount.mockReset().mockImplementation(async () => void order.push('elimina'));
  db = createFakeDb({ profiles: [{ id: 'u1', email: 'maria@example.org', role: 'user', language: 'it' }] });
});

describe('DELETE /api/admin/users/[userId]', () => {
  it('prima elimina, poi avvisa; il registro non conserva l’indirizzo', async () => {
    expect((await del()).status).toBe(200);
    expect(order).toEqual(['elimina', 'email maria@example.org it']);
    expect(JSON.stringify(db.tables.admin_action_log)).not.toContain('maria@example.org');
  });

  it('se l’eliminazione non riesce, nessuna email e nessuna riga nel registro', async () => {
    deleteAccount.mockRejectedValue(new Error('vincolo'));
    expect((await del()).status).toBe(500);
    expect(order).toEqual([]);
    expect(db.tables.admin_action_log ?? []).toEqual([]);
  });
});
