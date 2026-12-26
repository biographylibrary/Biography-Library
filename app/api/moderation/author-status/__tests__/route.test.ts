import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

let db: FakeDb;
const auth = vi.fn();
vi.mock('@/lib/server/onboarding-api-auth', () => ({ getAuthenticatedUser: () => auth() }));
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));

import { GET } from '@/app/api/moderation/author-status/route';

const get = () => GET(new NextRequest('http://localhost/api/moderation/author-status?biographyId=b1'));
const seed = (report: Record<string, unknown>, status = 'draft') => {
  db = createFakeDb({
    biographies: [{ id: 'b1', user_id: 'u1', status }],
    moderation_reports: [{ id: 'r1', biography_id: 'b1', appeal_status: null, decided_at: new Date().toISOString(), ...report }],
  });
};

beforeEach(() => {
  auth.mockReset().mockResolvedValue({ user: { id: 'u1' } });
});

describe('che cosa sa l\'autore della decisione', () => {
  it('legge il motivo scritto per l\'autore, mai le note interne', async () => {
    seed({
      decision: 'request_edit',
      moderator_notes: {
        text: 'nota interna',
        note: 'Togli il cognome del vicino.',
        rejectedPassages: [{ section_key: 'freeflow', ai_reason: 'nome di una persona viva', text: 'x' }],
      },
    });
    const body = await (await get()).json();
    expect(body).toMatchObject({
      note: 'Togli il cognome del vicino.',
      passages: [{ section_key: 'freeflow', ai_reason: 'nome di una persona viva' }],
    });
    expect(JSON.stringify(body)).not.toContain('nota interna');
  });

  it('su una biografia rimossa può fare ricorso, ma non oltre il termine', async () => {
    seed({ decision: 'remove' }, 'removed');
    expect(await (await get()).json()).toMatchObject({ status: 'removed', canAppeal: true });
    seed({ decision: 'remove', decided_at: '2025-01-01T00:00:00Z' }, 'removed');
    expect(await (await get()).json()).toMatchObject({ canAppeal: false });
  });

  it('contro un\'approvazione non c\'è ricorso', async () => {
    for (const decision of ['publish', 'no_action']) {
      seed({ decision });
      expect(await (await get()).json()).toMatchObject({ canAppeal: false });
    }
  });

  it('chiede un documento solo se la segnalazione aperta lo richiede', async () => {
    for (const [report_type, documentNeeded] of [['living_person', true], ['illegal_content', true], ['level1_content', false]]) {
      seed(
        { report_type, status: 'in_review', decided_at: null, biography_status_before_decision: 'published' },
        'suspended_pending_verification',
      );
      expect(await (await get()).json()).toMatchObject({ documentNeeded, canAppeal: false });
    }
  });

  it('un\'altra persona non sa nemmeno che esiste', async () => {
    seed({ decision: 'remove' });
    auth.mockResolvedValue({ user: { id: 'u2' } });
    expect((await get()).status).toBe(404);
  });
});
