import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

let db: FakeDb;
const notify = vi.fn(async (_params: Record<string, unknown>) => true);
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));
vi.mock('@/lib/server/admin-api-auth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/server/admin-api-auth')>()),
  getCallerStaffContext: async () => ({ userId: 'rev', role: 'reviewer' }),
}));
vi.mock('@/lib/server/email/publication-helpers', () => ({ notifyAuthorPublicationEmail: (p: Record<string, unknown>) => notify(p) }));
vi.mock('@/lib/server/after-publication', () => ({ afterPublication: async () => undefined }));

import { POST } from '@/app/api/admin/moderation/appeal/route';

const decide = async (outcome: 'upheld' | 'rejected') => {
  const res = await POST(
    new NextRequest('http://localhost/api/admin/moderation/appeal', {
      method: 'POST',
      body: JSON.stringify({ reportId: 'r1', outcome }),
    })
  );
  return { status: res.status, body: await res.json() };
};
const seed = (status: string, report = {}) => {
  db = createFakeDb({
    biographies: [{ id: 'b1', user_id: 'autore', status }],
    moderation_reports: [
      {
        id: 'r1', biography_id: 'b1', status: 'decided', decision: 'request_edit', decided_by: 'rev',
        appeal_status: 'pending', appeal_decided_at: null, biography_status_before_decision: 'under_review', ...report,
      },
    ],
  });
};

beforeEach(() => {
  notify.mockClear();
  seed('draft');
});

describe('decisione su un ricorso', () => {
  it('accolto: la scheda torna dov’era, e il registro dice che ha deciso la stessa persona', async () => {
    expect(await decide('upheld')).toEqual({ status: 200, body: { ok: true, restored: true } });
    expect(db.tables.biographies[0].status).toBe('under_review');
    expect(notify).toHaveBeenCalledTimes(1);
    expect(db.tables.admin_action_log[0]).toMatchObject({
      action_type: 'decide_appeal',
      details: { outcome: 'upheld', same_person_as_decision: true },
    });
  });

  it('se la scheda nel frattempo è andata altrove, il ricorso non la riporta indietro', async () => {
    seed('removed');
    expect((await decide('upheld')).body).toEqual({ ok: true, restored: false });
    expect(db.tables.biographies[0].status).toBe('removed');
  });

  it('un ricorso già deciso non si decide due volte', async () => {
    await decide('rejected');
    expect(await decide('upheld')).toEqual({ status: 409, body: { error: 'already_decided' } });
    expect(db.tables.moderation_reports[0].appeal_status).toBe('rejected');
  });

  it('due decisioni insieme: ne vale una', async () => {
    const from = db.client.from.bind(db.client);
    let calls = 0;
    db.client.from = ((table: string) => {
      // Fra la lettura e la scrittura decide un'altra persona.
      if (table === 'moderation_reports' && ++calls === 2) db.tables.moderation_reports[0].appeal_status = 'rejected';
      return from(table);
    }) as typeof db.client.from;
    expect((await decide('upheld')).status).toBe(409);
    expect(db.tables.biographies[0].status).toBe('draft');
    expect(notify).not.toHaveBeenCalled();
  });

  it('se la scheda cambia proprio adesso, il ricorso resta da decidere', async () => {
    const from = db.client.from.bind(db.client);
    let calls = 0;
    db.client.from = ((table: string) => {
      if (table === 'biographies' && ++calls === 2) db.tables.biographies[0].status = 'published';
      return from(table);
    }) as typeof db.client.from;
    expect(await decide('upheld')).toEqual({ status: 409, body: { error: 'status_changed' } });
    expect(db.tables.moderation_reports[0]).toMatchObject({ appeal_status: 'pending', appeal_decided_at: null });
  });
});
