import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

let db: FakeDb;
const updateUserById = vi.fn();
const sendEmail = vi.fn();
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));
vi.mock('@/lib/server/admin-api-auth', async (original) => ({
  ...(await original<typeof import('@/lib/server/admin-api-auth')>()),
  getCallerStaffContext: async () => ({ userId: 'capo', role: 'super_admin' }),
}));
vi.mock('@/lib/server/email', () => ({
  sendAccountSuspendedEmail: () => sendEmail('sospeso'),
  sendAccountReinstatedEmail: () => sendEmail('riammesso'),
}));

import { PATCH as changeRole } from '@/app/api/admin/users/[userId]/role/route';
import { POST as suspend } from '@/app/api/admin/users/[userId]/suspend/route';
import { POST as reinstate } from '@/app/api/admin/users/[userId]/reinstate/route';

const params = { params: Promise.resolve({ userId: 'u1' }) };
const req = (method: string, body?: unknown) =>
  new NextRequest('http://localhost/x', { method, ...(body ? { body: JSON.stringify(body) } : {}) });
const seed = (account_status: string) => {
  db = createFakeDb({ profiles: [{ id: 'u1', email: 'maria@example.org', role: 'user', language: 'it', account_status }] });
  (db.client as unknown as { auth: unknown }).auth = { admin: { updateUserById } };
};
const profile = () => db.tables.profiles[0];

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  updateUserById.mockReset().mockResolvedValue({ error: null });
  sendEmail.mockReset();
});

describe('stato dell’account', () => {
  it('chi era sospeso e diventa della redazione può di nuovo entrare', async () => {
    seed('suspended');
    expect((await changeRole(req('PATCH', { role: 'reviewer' }), params)).status).toBe(200);
    expect(updateUserById).toHaveBeenCalledWith('u1', { ban_duration: 'none' });
    expect(profile()).toMatchObject({ role: 'reviewer', account_status: 'active' });
  });

  it('se lo sblocco non riesce, il ruolo non cambia', async () => {
    seed('suspended');
    updateUserById.mockResolvedValue({ error: { message: 'x' } });
    expect((await changeRole(req('PATCH', { role: 'reviewer' }), params)).status).toBe(500);
    expect(profile()).toMatchObject({ role: 'user', account_status: 'suspended' });
  });

  it('una sospensione non riuscita riporta allo stato di prima', async () => {
    seed('waitlist');
    updateUserById.mockResolvedValue({ error: { message: 'x' } });
    expect((await suspend(req('POST'), params)).status).toBe(500);
    expect(profile().account_status).toBe('waitlist');
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('«riammetti» vale solo per chi è sospeso, e il registro non conserva l’indirizzo', async () => {
    seed('waitlist');
    expect((await reinstate(req('POST'), params)).status).toBe(409);
    expect(profile().account_status).toBe('waitlist');
    seed('suspended');
    expect((await reinstate(req('POST'), params)).status).toBe(200);
    expect(sendEmail).toHaveBeenCalledWith('riammesso');
    expect(JSON.stringify(db.tables.admin_action_log)).not.toContain('maria@example.org');
  });
});
