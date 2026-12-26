import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

let db: FakeDb;
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));
vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({ auth: { getUser: async () => ({ data: { user: { id: 'u1' } }, error: null }) } }),
}));

import { getCallerStaffContext } from '@/lib/server/admin-api-auth';

const contextFor = (role: string, account_status: string) => {
  db = createFakeDb({ profiles: [{ id: 'u1', role, account_status }] });
  return getCallerStaffContext(new NextRequest('http://localhost/x', { headers: { authorization: 'Bearer t' } }));
};

describe('getCallerStaffContext', () => {
  beforeEach(() => vi.clearAllMocks());

  it('chi è sospeso non passa, qualunque sia il ruolo', async () => {
    expect(await contextFor('super_admin', 'suspended')).toBeNull();
    expect(await contextFor('user', 'suspended')).toBeNull();
  });

  it('chi è della redazione lavora anche se il suo account è rimasto in lista d’attesa', async () => {
    expect(await contextFor('reviewer', 'waitlist')).toEqual({ userId: 'u1', role: 'reviewer' });
    expect(await contextFor('user', 'waitlist')).toBeNull();
    expect(await contextFor('admin', 'active')).toEqual({ userId: 'u1', role: 'admin' });
  });
});
