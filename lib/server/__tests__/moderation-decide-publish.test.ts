import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb, type FakeDb } from './helpers/fake-supabase';

let db: FakeDb;
const purge = vi.fn(async () => undefined);

vi.mock('@/lib/agents/purge-agent-memory', () => ({ purgeAgentMemoryForBiography: (...a: unknown[]) => purge(...(a as [])) }));
const { afterPublication, notify } = vi.hoisted(() => ({
  afterPublication: vi.fn(async (..._a: unknown[]) => undefined),
  notify: vi.fn(async (_params: Record<string, unknown>) => true),
}));
vi.mock('@/lib/server/email/publication-helpers', () => ({ notifyAuthorPublicationEmail: notify }));
vi.mock('@/lib/server/after-publication', () => ({ afterPublication }));

import type { StaffDecision } from '@/lib/moderation/types';
import {
  claimReportReview,
  decideReport,
  saveModeratorNotes,
  takeOwnership,
} from '@/lib/server/moderation-decide-pipeline';
import { computePublicFingerprint, recordScreening } from '@/lib/server/publication-fingerprint';

function seed() {
  db = createFakeDb({
    biographies: [
      {
        id: 'b1',
        user_id: 'author-1',
        status: 'under_review',
        title: 'T',
        final_version: 'Testo esaminato',
        biography_type: 'autobiography',
        published_at: null,
      },
    ],
    moderation_reports: [{ id: 'r1', biography_id: 'b1', status: 'assigned', reviewed_by: null }],
  });
}

async function screened() {
  const fingerprint = (await computePublicFingerprint(db.client, 'b1'))!;
  await recordScreening(db.client, { biographyId: 'b1', fingerprint, verdict: 'flagged', scope: 'full', examinedChars: 15, sourceChars: 15 });
}

const decide = (decision: StaffDecision = 'publish', extra: { note?: string; biographyId?: string; expectedStatus?: string } = {}) =>
  decideReport(db.client, { reportId: 'r1', decision, actorId: 'mod-9', ...extra });

beforeEach(() => {
  seed();
  purge.mockClear();
  afterPublication.mockClear();
  notify.mockClear();
});

describe('decisione di moderazione: pubblicazione', () => {
  it('pubblica se lo screening ha esaminato questo testo, e lascia la traccia di chi ha deciso', async () => {
    await screened();
    const r = await decide();
    expect(r.error).toBeNull();
    expect(db.tables.biographies[0].status).toBe('published');
    expect(db.tables.moderation_reports[0].status).toBe('decided');
    const publication = db.tables.publication_records.find((x) => x.kind === 'publication')!;
    expect(publication).toMatchObject({ mode: 'human_approval', actor_id: 'mod-9', outcome: 'published' });
  });

  it('se il testo è cambiato dopo lo screening: niente pubblicazione, il rapporto resta aperto', async () => {
    await screened();
    db.tables.biographies[0].final_version = 'Testo riscritto dopo lo screening';
    const r = await decide();
    expect(r.blocked?.code).toBe('text_changed_since_screening');
    expect(r.error).toContain('screening');
    expect(db.tables.biographies[0].status).toBe('under_review');
    expect(db.tables.moderation_reports[0].status).toBe('assigned');
    expect(purge).not.toHaveBeenCalled();
  });

  it('senza screening registrato non pubblica', async () => {
    const r = await decide();
    expect(r.blocked?.code).toBe('no_screening_record');
    expect(db.tables.biographies[0].status).toBe('under_review');
  });

  it('una traduzione con l’originale non pubblicato non si approva', async () => {
    db.tables.biographies[0].translation_of = 'manca';
    await screened();
    const r = await decide();
    expect(r.blocked?.code).toBe('original_not_published');
    expect(db.tables.moderation_reports[0]).toMatchObject({ status: 'assigned' });
    expect(db.tables.moderation_reports[0].decided_at ?? null).toBeNull();
  });

  it('dopo una sospensione torna online con la data di pubblicazione di prima, e il ricorso sa dove tornare', async () => {
    Object.assign(db.tables.biographies[0], { status: 'suspended_pending_verification', published_at: '2025-01-01T00:00:00Z' });
    await screened();
    expect((await decide()).error).toBeNull();
    expect(db.tables.biographies[0].published_at).toBe('2025-01-01T00:00:00Z');
    expect(db.tables.moderation_reports[0].biography_status_before_decision).toBe('suspended_pending_verification');
  });

  it('le altre decisioni non passano dal confronto', async () => {
    const r = await decide('removed');
    expect(r.error).toBeNull();
    expect(db.tables.biographies[0].status).toBe('removed');
    expect(db.tables.publication_records ?? []).toHaveLength(0);
  });
});

describe('edizione commemorativa ripubblicata', () => {
  it('scrive solo revised_at, senza una finestra provvisoria', async () => {
    db = createFakeDb({
      biographies: [
        {
          id: 'orig',
          user_id: 'author-1',
          status: 'published',
          title: 'Originale',
          final_version: 'Testo esaminato',
          biography_type: 'memorial',
        },
        {
          id: 'b1',
          user_id: 'author-1',
          status: 'revision_pending_review',
          title: 'T',
          final_version: 'Testo esaminato',
          biography_type: 'memorial',
          translation_of: 'orig',
          published_at: '2026-01-01T00:00:00Z',
          provisional_until: null,
        },
      ],
      moderation_reports: [{ id: 'r1', biography_id: 'b1', status: 'assigned', reviewed_by: null }],
    });
    await screened();
    const r = await decide();
    expect(r.error).toBeNull();
    const edition = db.tables.biographies.find((b) => b.id === 'b1');
    expect(edition?.status).toBe('published');
    expect(edition?.revised_at).toEqual(expect.any(String));
    expect(edition?.provisional_until ?? null).toBeNull();
  });
});

describe('file e archivio dopo la decisione dello staff', () => {
  it('prima pubblicazione di una traduzione: parte il lavoro comune', async () => {
    db = createFakeDb({
      biographies: [
        {
          id: 'orig',
          user_id: 'author-1',
          status: 'published',
          title: 'Originale',
          final_version: 'Testo esaminato',
          biography_type: 'autobiography',
        },
        {
          id: 'b1',
          user_id: 'author-1',
          status: 'under_review',
          title: 'T',
          final_version: 'Testo esaminato',
          biography_type: 'autobiography',
          translation_of: 'orig',
          published_at: null,
        },
      ],
      moderation_reports: [{ id: 'r1', biography_id: 'b1', status: 'assigned', reviewed_by: null }],
    });
    await screened();
    const r = await decide();
    expect(r.error).toBeNull();
    expect(afterPublication).toHaveBeenCalledWith(db.client, 'b1');
  });

  it('ripubblicazione: parte lo stesso, e se fallisce la scheda resta pubblicata', async () => {
    afterPublication.mockRejectedValueOnce(new Error('archive_boom'));
    db = createFakeDb({
      biographies: [
        {
          id: 'orig',
          user_id: 'author-1',
          status: 'published',
          title: 'Originale',
          final_version: 'Testo esaminato',
          biography_type: 'autobiography',
        },
        {
          id: 'b1',
          user_id: 'author-1',
          status: 'revision_pending_review',
          title: 'T',
          final_version: 'Testo esaminato',
          biography_type: 'autobiography',
          translation_of: 'orig',
          published_at: '2026-01-01T00:00:00Z',
        },
      ],
      moderation_reports: [{ id: 'r1', biography_id: 'b1', status: 'assigned', reviewed_by: null }],
    });
    await screened();
    const r = await decide();
    expect(r.error).toBeNull();
    expect(db.tables.biographies.find((b) => b.id === 'b1')?.status).toBe('published');
    expect(afterPublication).toHaveBeenCalledWith(db.client, 'b1');
  });
});

describe('una decisione, tutto il suo effetto', () => {
  const bio = () => db.tables.biographies[0];
  const report = () => db.tables.moderation_reports[0];

  it('registra chi ha deciso e da quale stato, e avvisa l’autore', async () => {
    Object.assign(bio(), { status: 'published' });
    Object.assign(report(), { reporter_id: 'lettore', origin: 'in_app', moderator_notes: { text: 'nota interna', note: 'vecchia' } });
    const r = await decide('request_edit', { note: 'Togli il cognome del vicino' });
    expect(r).toEqual({ error: null, status: 'revision_requested' });
    expect(report()).toMatchObject({
      status: 'decided',
      decision: 'request_edit',
      decided_by: 'mod-9',
      biography_status_before_decision: 'published',
      moderator_notes: { text: 'nota interna', note: 'Togli il cognome del vicino', rejectedPassages: [] },
    });
    expect(report().author_revision_requested_at).toBe(report().decided_at);
    expect(notify).toHaveBeenCalledTimes(1);
    expect(notify.mock.calls[0][0]).toMatchObject({
      authorId: 'author-1',
      templateId: 'report_revision_requested',
      vars: { reviewerMessage: 'Togli il cognome del vicino' },
      notificationMessage: { it: expect.stringContaining('Togli il cognome del vicino') },
    });
    expect(db.tables.admin_action_log[0]).toMatchObject({
      performed_by: 'mod-9',
      action_type: 'decide_report',
      target_id: 'b1',
      details: { old_status: 'published', new_status: 'revision_requested', report_ids: ['r1'] },
    });
  });

  it('prima della pubblicazione la richiesta di correzioni riporta in bozza', async () => {
    expect(await decide('request_edit')).toEqual({ error: null, status: 'draft' });
    expect(notify.mock.calls[0][0]).toMatchObject({ templateId: 'publication_returned' });
  });

  it('decide sulla biografia della segnalazione, non su quella indicata dal browser', async () => {
    expect(await decide('removed', { biographyId: 'altra' })).toEqual({ error: null, conflict: true });
    expect(bio().status).toBe('under_review');
    expect(report().status).toBe('assigned');
  });

  it('se lo stato non è più quello mostrato a chi decide, non fa nulla', async () => {
    expect((await decide('removed', { expectedStatus: 'published' })).conflict).toBe(true);
    expect(bio().status).toBe('under_review');
  });

  it('se la scheda cambia proprio durante la decisione, la segnalazione torna com’era', async () => {
    Object.assign(report(), { moderator_notes: { text: 'nota' }, assigned_to: 'altro', decision: null });
    const from = db.client.from.bind(db.client);
    let writes = 0;
    db.client.from = ((table: string) => {
      const chain = from(table) as unknown as { update: (patch: unknown) => unknown };
      const update = chain.update;
      chain.update = (patch) => {
        if (table === 'biographies' && ++writes === 1) bio().status = 'draft';
        return update(patch);
      };
      return chain;
    }) as typeof db.client.from;
    expect(await decide('removed')).toEqual({ error: null, conflict: true });
    expect(report()).toMatchObject({ status: 'assigned', assigned_to: 'altro', moderator_notes: { text: 'nota' } });
    expect(report().decision).toBeNull();
    expect(notify).not.toHaveBeenCalled();
  });

  it('un caso già deciso non si decide due volte', async () => {
    await decide('no_action');
    expect((await decide('removed')).conflict).toBe(true);
    expect(bio().status).toBe('under_review');
  });

  it('«nessuna azione» chiude il caso, lascia la scheda e non avvisa l’autore', async () => {
    expect(await decide('no_action')).toEqual({ error: null, status: 'under_review' });
    expect(report()).toMatchObject({ status: 'decided', decision: 'no_action' });
    expect(notify).not.toHaveBeenCalled();
  });

  it('se l’email non parte lo dice, ma la decisione resta', async () => {
    notify.mockResolvedValueOnce(false);
    expect(await decide('removed')).toEqual({ error: null, status: 'removed', notified: false });
    expect(bio().status).toBe('removed');
  });

  it('una scheda bloccata non si pubblica', async () => {
    await screened();
    bio().is_frozen = true;
    expect((await decide()).blocked?.code).toBe('frozen');
    expect(bio().status).toBe('under_review');
  });
});

describe('presa in carico e note', () => {
  it('un caso di un’altra persona lo riprende solo un amministratore, uno deciso nessuno', async () => {
    const report = db.tables.moderation_reports[0];
    report.assigned_to = 'altro';
    expect((await takeOwnership(db.client, 'r1', { userId: 'mod-9', isAdmin: false })).conflict).toBe(true);
    expect(report.assigned_to).toBe('altro');
    expect((await takeOwnership(db.client, 'r1', { userId: 'capo', isAdmin: true })).error).toBeNull();
    expect(report).toMatchObject({ assigned_to: 'capo', status: 'in_review' });
    report.status = 'decided';
    expect((await takeOwnership(db.client, 'r1', { userId: 'capo', isAdmin: true })).conflict).toBe(true);
    expect(report.status).toBe('decided');
  });

  it('un caso deciso non si prende in esame', async () => {
    db.tables.moderation_reports[0].status = 'decided';
    expect((await claimReportReview(db.client, 'r1', 'mod-9')).claimed).toBe(false);
  });

  it('le note interne non cancellano il motivo e i passaggi scritti all’autore', async () => {
    const report = db.tables.moderation_reports[0];
    const rejectedPassages = [{ section_key: 'infanzia', ai_reason: 'Dati di un minore' }];
    report.moderator_notes = { note: 'Togli il cognome', rejectedPassages, text: 'vecchia' };
    expect(await saveModeratorNotes(db.client, 'r1', 'nuova')).toEqual({ error: null });
    expect(report.moderator_notes).toEqual({ note: 'Togli il cognome', rejectedPassages, text: 'nuova' });
    expect((await saveModeratorNotes(db.client, 'manca', 'nuova')).error).toBeTruthy();
  });
});
