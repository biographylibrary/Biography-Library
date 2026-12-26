import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

let db: FakeDb;
vi.mock('@/lib/server/onboarding-api-auth', () => ({ getAuthenticatedUser: async () => ({ user: { id: 'u1' } }) }));
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));
vi.mock('@/lib/server/email', () => ({ sendTemplateEmail: vi.fn(async () => undefined) }));

import { POST } from '@/app/api/moderation/appeal/route';

const post = () =>
  POST(
    new NextRequest('http://localhost/api/moderation/appeal', {
      method: 'POST',
      body: JSON.stringify({ biographyId: 'b1', reason: 'Il testo è vero.' }),
    })
  );
const seed = (decision: string) => {
  db = createFakeDb({
    biographies: [{ id: 'b1', user_id: 'u1', status: 'removed', title: 'Vita' }],
    moderation_reports: [
      { id: 'r1', biography_id: 'b1', status: 'decided', decision, appeal_status: null, decided_at: new Date().toISOString() },
    ],
  });
};

beforeEach(() => seed('removed'));

describe('POST /api/moderation/appeal', () => {
  it('registra il ricorso contro un rifiuto', async () => {
    expect((await post()).status).toBe(200);
    expect(db.tables.moderation_reports[0]).toMatchObject({ appeal_status: 'pending', appeal_reason: 'Il testo è vero.' });
  });

  it.each(['publish', 'no_action'])('contro «%s» non c’è ricorso', async (decision) => {
    seed(decision);
    expect((await post()).status).toBe(400);
    expect(db.tables.moderation_reports[0].appeal_status).toBeNull();
  });

  it('due invii insieme registrano un ricorso solo', async () => {
    const from = db.client.from.bind(db.client);
    let calls = 0;
    // Fra la lettura e la scrittura arriva l'altro invio.
    db.client.from = ((table: string) => {
      if (table === 'moderation_reports' && ++calls === 2) db.tables.moderation_reports[0].appeal_status = 'pending';
      return from(table);
    }) as typeof db.client.from;
    expect((await post()).status).toBe(409);
    expect(db.tables.moderation_messages ?? []).toHaveLength(0);
  });
});
