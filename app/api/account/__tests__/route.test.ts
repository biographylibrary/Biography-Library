import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { withFakeStorage } from '@/lib/server/__tests__/helpers/fake-storage';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

let db: FakeDb;
let signedIn = true;
const deleteUser = vi.fn();
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));
vi.mock('@/lib/server/onboarding-api-auth', () => ({
  getAuthenticatedUser: async () =>
    signedIn ? { user: { id: 'u1' } } : { error: 'Authentication required', status: 401 },
}));

import { DELETE as deleteAccount } from '@/app/api/account/route';
import { DELETE as deleteFiles } from '@/app/api/account/files/route';

const req = () => new NextRequest('http://localhost/api/account', { method: 'DELETE' });

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  signedIn = true;
  deleteUser.mockReset().mockResolvedValue({ error: null });
  db = createFakeDb({
    biographies: [
      { id: 'mia', user_id: 'u1', final_pdf_url: 'x' },
      { id: 'altrui', user_id: 'u2', final_pdf_url: 'y' },
    ],
  });
  (db.client as unknown as { auth: unknown }).auth = { admin: { deleteUser } };
});

describe('DELETE /api/account', () => {
  it('elimina solo chi ha chiesto, e solo con la sessione', async () => {
    withFakeStorage(db);
    signedIn = false;
    expect((await deleteAccount(req())).status).toBe(401);
    expect(deleteUser).not.toHaveBeenCalled();
    signedIn = true;
    expect((await deleteAccount(req())).status).toBe(200);
    expect(deleteUser).toHaveBeenCalledWith('u1');
    deleteUser.mockResolvedValue({ error: { message: 'dettaglio interno' } });
    const refused = await deleteAccount(req());
    expect(refused.status).toBe(500);
    expect(await refused.json()).toEqual({ error: 'delete_failed' });
  });
});

describe('DELETE /api/account/files, per le schede vecchie', () => {
  it('se le righe non si eliminano i file restano; altrimenti spariscono i suoi e non quelli degli altri', async () => {
    const files = withFakeStorage(db);
    const bucket = db.client.storage.from('biography-exports');
    for (const id of ['mia', 'altrui']) await bucket.upload(`biography-exports/${id}/final.pdf`, 'x');
    deleteUser.mockResolvedValueOnce({ error: { message: 'vincolo' } });
    expect((await deleteFiles(req())).status).toBe(500);
    expect(files.size).toBe(2);
    expect((await deleteFiles(req())).status).toBe(200);
    expect(deleteUser).toHaveBeenLastCalledWith('u1');
    expect([...files.keys()]).toEqual(['biography-exports:biography-exports/altrui/final.pdf']);
  });
});
