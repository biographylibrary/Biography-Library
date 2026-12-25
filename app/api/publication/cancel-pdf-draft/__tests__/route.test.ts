import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

let db: FakeDb;
const auth = vi.fn();
vi.mock('@/lib/server/onboarding-api-auth', () => ({ getAuthenticatedUser: () => auth() }));
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));

import { POST } from '@/app/api/publication/cancel-pdf-draft/route';

const post = () =>
  POST(
    new NextRequest('http://localhost/api/publication/cancel-pdf-draft', {
      method: 'POST',
      body: JSON.stringify({ biographyId: 'b' }),
    })
  );
const seed = (over: Record<string, unknown> = {}) => {
  db = createFakeDb({
    biographies: [{ id: 'b', user_id: 'u', status: 'pdf_draft', record_script: 'Arab', pdf_draft_iteration: 2, final_version: 'testo', ...over }],
  });
};

beforeEach(() => {
  auth.mockResolvedValue({ user: { id: 'u' } });
  seed();
});

describe('POST /api/publication/cancel-pdf-draft', () => {
  it('riporta in bozza anche una scrittura che il PDF non copre, senza toccare il testo', async () => {
    expect((await post()).status).toBe(200);
    expect(db.tables.biographies[0]).toMatchObject({ status: 'draft', pdf_draft_iteration: null, final_version: 'testo' });
  });

  it.each([
    ['altro stato', { status: 'under_review' }, 409],
    ['bloccata', { is_frozen: true }, 409],
    ['di un\'altra persona', { user_id: 'x' }, 403],
  ])('%s: nessuna scrittura', async (_name, over, status) => {
    seed(over);
    expect((await post()).status).toBe(status);
    expect(db.log).toHaveLength(0);
  });

  it('401 senza sessione', async () => {
    auth.mockResolvedValue({ error: 'Authentication required', status: 401 });
    expect((await post()).status).toBe(401);
  });
});
