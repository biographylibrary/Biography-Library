import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const pipeline = vi.hoisted(() => ({
  claimReportReview: vi.fn(async (..._a: unknown[]) => ({ error: null, claimed: true })),
  decideReport: vi.fn(async (..._a: unknown[]): Promise<Record<string, unknown>> => ({ error: null, status: 'draft' })),
  saveModeratorNotes: vi.fn(async (..._a: unknown[]) => ({ error: null })),
  takeOwnership: vi.fn(async (..._a: unknown[]) => ({ error: null })),
}));
vi.mock('@/lib/server/moderation-decide-pipeline', () => pipeline);
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => ({}) }));
vi.mock('@/lib/server/admin-api-auth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/server/admin-api-auth')>()),
  getCallerStaffContext: async () => ({ userId: 'rev', role: 'reviewer' }),
}));

import { POST } from '@/app/api/admin/moderation/action/route';

const post = async (body: unknown) => {
  const res = await POST(
    new NextRequest('http://localhost/api/admin/moderation/action', { method: 'POST', body: JSON.stringify(body) })
  );
  return { status: res.status, body: await res.json() };
};

beforeEach(() => vi.clearAllMocks());

describe('POST /api/admin/moderation/action', () => {
  it('la richiesta di una pagina già aperta vale ancora, ma autore e colonne non contano', async () => {
    const { status } = await post({
      action: 'decide', reportId: 'r1', biographyId: 'b1', decision: 'request_edit',
      authorId: 'altro', bioPatch: { user_id: 'altro' }, notificationMessage: 'Togli il cognome',
    });
    expect(status).toBe(200);
    expect(pipeline.decideReport).toHaveBeenCalledWith(expect.anything(), {
      reportId: 'r1', biographyId: 'b1', decision: 'request_edit', actorId: 'rev',
      note: 'Togli il cognome', expectedStatus: undefined,
    });
  });

  it('conflitto e rifiuto sono 409 e restano leggibili dalla pagina', async () => {
    pipeline.decideReport.mockResolvedValueOnce({ error: null, conflict: true, claimedByName: 'Giulia' });
    expect(await post({ action: 'decide', reportId: 'r1', decision: 'removed' })).toMatchObject({
      status: 409, body: { conflict: true, claimedByName: 'Giulia' },
    });
    pipeline.decideReport.mockResolvedValueOnce({ error: 'm', blocked: { code: 'frozen', message: 'm' } });
    expect(await post({ action: 'decide', reportId: 'r1', decision: 'publish' })).toMatchObject({
      status: 409, body: { blocked: 'frozen' },
    });
  });

  it('rifiuta decisioni e azioni sconosciute', async () => {
    expect((await post({ action: 'decide', reportId: 'r1', decision: 'hide' })).status).toBe(400);
    expect((await post({ action: 'freeze', reportId: 'r1' })).status).toBe(400);
    expect(pipeline.decideReport).not.toHaveBeenCalled();
  });

  it('un revisore non passa per amministratore quando prende un caso', async () => {
    await post({ action: 'take_ownership', reportId: 'r1' });
    expect(pipeline.takeOwnership).toHaveBeenCalledWith(expect.anything(), 'r1', { userId: 'rev', isAdmin: false });
  });
});
