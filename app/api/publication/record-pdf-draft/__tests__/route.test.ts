import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

let db: FakeDb;
const getUser = vi.fn();
vi.mock('@supabase/supabase-js', () => ({ createClient: () => ({ auth: { getUser } }) }));
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));
vi.mock('@/lib/server/submit-throttle', () => ({ checkPerUserThrottle: async () => true }));

import { POST } from '@/app/api/publication/record-pdf-draft/route';

const post = (headers: Record<string, string> = { authorization: 'Bearer t' }) =>
  POST(
    new NextRequest('http://localhost/api/publication/record-pdf-draft', {
      method: 'POST',
      headers,
      body: JSON.stringify({ biographyId: 'b1' }),
    })
  );

beforeEach(() => {
  getUser.mockReset().mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });
  db = createFakeDb({ biographies: [{ id: 'b1', user_id: 'u1', status: 'pdf_draft', pdf_draft_iteration: null }] });
});

describe('POST /api/publication/record-pdf-draft', () => {
  it('conta ogni bozza scaricata, dalla prima', async () => {
    expect(await (await post()).json()).toEqual({ iteration: 1 });
    expect(await (await post()).json()).toEqual({ iteration: 2 });
  });

  it('due scarichi insieme: il secondo riceve 409 e non passa per contato', async () => {
    const from = db.client.from.bind(db.client);
    let calls = 0;
    // Fra la lettura e la scrittura arriva l'altro scarico.
    db.client.from = ((table: string) => {
      if (++calls === 2) db.tables.biographies[0].pdf_draft_iteration = 1;
      return from(table);
    }) as typeof db.client.from;
    expect((await post()).status).toBe(409);
    expect(db.tables.biographies[0].pdf_draft_iteration).toBe(1);
  });

  it('senza sessione: 401', async () => {
    expect((await post({})).status).toBe(401);
  });
});
