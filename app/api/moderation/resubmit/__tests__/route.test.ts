import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

let db: FakeDb;
const auth = vi.fn();
const screenRevisionAndAttach = vi.fn(async () => ({ ok: true }));
const checkPerUserThrottle = vi.fn(async () => true);
const startAnalysisJob = vi.fn(
  async (
    _c: unknown,
    _id: string,
    _k: string,
    work: () => Promise<unknown>,
    _ctx?: unknown
  ) => {
    // Come il gestore reale: work in background, errori assorbiti.
    void Promise.resolve()
      .then(() => work())
      .catch(() => undefined);
    return { jobId: 'job-rev', started: true };
  }
);

vi.mock('@/lib/server/onboarding-api-auth', () => ({ getAuthenticatedUser: () => auth() }));
vi.mock('@/lib/server/analysis-jobs', () => ({
  REVISION_SCREENING_COULD_NOT_RUN_MESSAGE:
    'Automatic screening could not run on the corrected text. Run the screening again, or publish with the forced publication (which leaves a trace).',
  startAnalysisJob: (...a: unknown[]) =>
    (startAnalysisJob as (...x: unknown[]) => Promise<unknown>)(...a),
}));
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));
vi.mock('@/lib/server/submit-throttle', () => ({
  checkPerUserThrottle: (...a: unknown[]) =>
    (checkPerUserThrottle as (...x: unknown[]) => Promise<boolean>)(...a),
}));
vi.mock('@/lib/server/revision-screening', () => ({
  screenRevisionAndAttach: (...a: unknown[]) =>
    (screenRevisionAndAttach as (...x: unknown[]) => Promise<unknown>)(...a),
}));

import { POST } from '@/app/api/moderation/resubmit/route';

const req = (body: unknown = { biographyId: 'b1' }) =>
  new NextRequest('http://localhost/api/moderation/resubmit', {
    method: 'POST',
    body: JSON.stringify(body),
  });

function seed(status = 'revision_requested', owner = 'owner-1') {
  db = createFakeDb({
    biographies: [{ id: 'b1', user_id: owner, status }],
    moderation_reports: [{ id: 'r1', biography_id: 'b1', status: 'decided' }],
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  auth.mockResolvedValue({ user: { id: 'owner-1' } });
  checkPerUserThrottle.mockResolvedValue(true);
  seed();
});

describe('POST /api/moderation/resubmit', () => {
  it('sposta la scheda in revision_pending_review e avvia lo screening senza aspettarlo', async () => {
    const res = await POST(req());
    expect(res.status).toBe(200);
    expect(db.tables.biographies[0].status).toBe('revision_pending_review');
    expect(checkPerUserThrottle).toHaveBeenCalledWith(
      expect.anything(),
      'owner-1',
      'moderation_resubmit'
    );
    expect(startAnalysisJob).toHaveBeenCalledTimes(1);
    expect(startAnalysisJob.mock.calls[0][2]).toBe('screening');
    expect(startAnalysisJob.mock.calls[0][4]).toEqual({ reportId: 'r1', authorId: 'owner-1' });
    await vi.waitFor(() => expect(screenRevisionAndAttach).toHaveBeenCalledTimes(1));
    expect(screenRevisionAndAttach).toHaveBeenCalledWith(expect.anything(), {
      biographyId: 'b1',
      reportId: 'r1',
      authorId: 'owner-1',
    });
    expect(
      db.log.some(
        (l) =>
          l.op === 'update' && l.table === 'biographies' && l.data.status === 'published'
      )
    ).toBe(false);
  });

  it('non invia un\'edizione se l\'originale non è pubblicato', async () => {
    db = createFakeDb({
      biographies: [
        { id: 'orig', user_id: 'owner-1', status: 'draft' },
        { id: 'b1', user_id: 'owner-1', status: 'revision_requested', translation_of: 'orig' },
      ],
      moderation_reports: [{ id: 'r1', biography_id: 'b1', status: 'decided' }],
    });
    const res = await POST(req());
    expect(res.status).toBe(409);
    expect(await res.json()).toMatchObject({ error: 'original_not_published' });
    expect(db.tables.biographies.find((b) => b.id === 'b1')?.status).toBe('revision_requested');
    expect(startAnalysisJob).not.toHaveBeenCalled();
  });

  it('invia un\'edizione se l\'originale è pubblicato', async () => {
    db = createFakeDb({
      biographies: [
        { id: 'orig', user_id: 'owner-1', status: 'published' },
        { id: 'b1', user_id: 'owner-1', status: 'revision_requested', translation_of: 'orig' },
      ],
      moderation_reports: [{ id: 'r1', biography_id: 'b1', status: 'decided' }],
    });
    const res = await POST(req());
    expect(res.status).toBe(200);
    expect(db.tables.biographies.find((b) => b.id === 'b1')?.status).toBe('revision_pending_review');
  });

  it('risponde 429 se il limite moderation_resubmit è esaurito', async () => {
    checkPerUserThrottle.mockResolvedValueOnce(false);
    const res = await POST(req());
    expect(res.status).toBe(429);
    expect(startAnalysisJob).not.toHaveBeenCalled();
    expect(db.tables.biographies[0].status).toBe('revision_requested');
  });

  it('se lo screening non riesce, l\'invio dell\'autore riesce comunque', async () => {
    screenRevisionAndAttach.mockResolvedValueOnce({ ok: false });
    const res = await POST(req());
    expect(res.status).toBe(200);
    expect(db.tables.biographies[0].status).toBe('revision_pending_review');
    // Il lavoro in background fallisce senza far fallire la risposta HTTP.
    await vi.waitFor(() => expect(screenRevisionAndAttach).toHaveBeenCalled());
  });

  it('se startAnalysisJob lancia: ok true e messaggio interno nel rapporto', async () => {
    startAnalysisJob.mockRejectedValueOnce(new Error('analysis_job_insert_failed'));
    const res = await POST(req());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(db.tables.biographies[0].status).toBe('revision_pending_review');
    expect(
      db.tables.moderation_messages?.some(
        (m) =>
          m.report_id === 'r1' &&
          m.is_internal === true &&
          String(m.message).includes('Automatic screening could not run')
      )
    ).toBe(true);
  });

  it.each(['draft', 'published', 'under_review', 'revision_overdue', 'revision_pending_review'])(
    'da %s non si invia: 400 e nessuno screening',
    async (status) => {
      seed(status);
      const res = await POST(req());
      expect(res.status).toBe(400);
      expect(screenRevisionAndAttach).not.toHaveBeenCalled();
      expect(db.tables.biographies[0].status).toBe(status);
    }
  );

  it('non invia la scheda di un altro', async () => {
    seed('revision_requested', 'someone-else');
    expect((await POST(req())).status).toBe(400);
    expect(screenRevisionAndAttach).not.toHaveBeenCalled();
  });

  it('senza sessione: 401', async () => {
    auth.mockResolvedValue({ error: 'Authentication required', status: 401 });
    expect((await POST(req())).status).toBe(401);
  });

  it('riapre la segnalazione che aveva chiesto la correzione e toglie il libro con il testo contestato', async () => {
    db = createFakeDb({
      biographies: [
        { id: 'b1', user_id: 'owner-1', status: 'revision_requested', content_freeflow: 'Corretto', final_version: 'Contestato', final_pdf_url: 'x.pdf' },
      ],
      moderation_reports: [
        { id: 'r1', biography_id: 'b1', status: 'decided', decision: 'request_edit', decided_by: 'mod-1', decided_at: 'x', created_at: '2026-01-01' },
        { id: 'r2', biography_id: 'b1', status: 'decided', decision: 'no_action', decided_by: 'mod-2', decided_at: 'x', created_at: '2026-02-01' },
      ],
    });
    expect((await POST(req())).status).toBe(200);
    expect(db.tables.biographies[0]).toMatchObject({ final_version: 'Corretto', final_pdf_url: null });
    expect(db.tables.moderation_reports[0]).toMatchObject({ status: 'unassigned', decision: null, decided_at: null });
    expect(db.tables.moderation_reports[1].status).toBe('decided');
    expect(db.tables.user_notifications?.[0]).toMatchObject({ user_id: 'mod-1' });
  });

  it('manda ai revisori il foglio corretto, non la versione finale di prima', async () => {
    Object.assign(db.tables.biographies[0], { biography_mode: 'freeflow', content_freeflow: 'corretto', final_version: 'di prima' });
    expect((await POST(req())).status).toBe(200);
    expect(db.tables.biographies[0].final_version).toBe('corretto');
  });

  it('se il testo non si allinea torna da correggere, ma non se intanto lo staff ha deciso', async () => {
    const rows = [{ id: 'b1', user_id: 'owner-1', status: 'revision_requested', content_freeflow: 'corretto', final_version: 'prima' }];
    let staffDecides = false;
    const failing = () => {
      db = createFakeDb({ biographies: rows.map((r) => ({ ...r })) }, {
        failUpdate: (table, patch) => {
          if (table !== 'biographies' || 'status' in patch) return null;
          if (staffDecides) db.tables.biographies[0].status = 'removed';
          return { message: 'boom' };
        },
      });
    };
    failing();
    expect((await POST(req())).status).toBe(500);
    expect(db.tables.biographies[0].status).toBe('revision_requested');
    staffDecides = true;
    failing();
    expect((await POST(req())).status).toBe(500);
    expect(db.tables.biographies[0].status).toBe('removed');
  });

  it('biografia bloccata: 409 e nessuna scrittura', async () => {
    db.tables.biographies[0].is_frozen = true;
    const res = await POST(req());
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe('frozen');
    expect(db.log).toHaveLength(0);
  });
});
