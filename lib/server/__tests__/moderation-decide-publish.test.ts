import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb, type FakeDb } from './helpers/fake-supabase';

let db: FakeDb;
const purge = vi.fn(async () => undefined);

vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('@/lib/server/review-submit-pipeline', () => ({ buildServiceClient: () => db.client }));
vi.mock('@/lib/agents/purge-agent-memory', () => ({ purgeAgentMemoryForBiography: (...a: unknown[]) => purge(...(a as [])) }));
vi.mock('@/lib/server/email/publication-helpers', () => ({ notifyAuthorPublicationEmail: vi.fn(async () => undefined) }));
vi.mock('@/lib/server/moderation-register', () => ({ writeModerationMessage: vi.fn(async () => undefined) }));
const { syncArchivePackage } = vi.hoisted(() => ({
  syncArchivePackage: vi.fn(async () => undefined),
}));
vi.mock('@/lib/server/archive-package-store', () => ({
  syncArchivePackage: (...a: unknown[]) => syncArchivePackage(...(a as [])),
}));

import { serverSubmitDecision } from '@/lib/server/moderation-decide-pipeline';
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

const decide = (bioPatch: Record<string, unknown> | null, decision = 'publish') =>
  serverSubmitDecision({
    reportId: 'r1',
    biographyId: 'b1',
    authorId: 'author-1',
    decision: decision as never,
    bioPatch: bioPatch as never,
    notificationMessage: '',
    moderatorId: 'mod-9',
  });

beforeEach(() => {
  seed();
  purge.mockClear();
  syncArchivePackage.mockClear();
  syncArchivePackage.mockImplementation(async () => undefined);
});

describe('decisione di moderazione: pubblicazione', () => {
  it('pubblica se lo screening ha esaminato questo testo, e lascia la traccia di chi ha deciso', async () => {
    await screened();
    const r = await decide({ status: 'published', published_at: '2026-09-30T10:00:00Z' });
    expect(r.error).toBeNull();
    expect(db.tables.biographies[0].status).toBe('published');
    expect(db.tables.moderation_reports[0].status).toBe('decided');
    const publication = db.tables.publication_records.find((x) => x.kind === 'publication')!;
    expect(publication).toMatchObject({ mode: 'human_approval', actor_id: 'mod-9', outcome: 'published' });
  });

  it('se il testo è cambiato dopo lo screening: niente pubblicazione, il rapporto resta aperto', async () => {
    await screened();
    db.tables.biographies[0].final_version = 'Testo riscritto dopo lo screening';
    const r = await decide({ status: 'published', published_at: '2026-09-30T10:00:00Z' });
    expect(r.blocked).toBe('text_changed_since_screening');
    expect(r.error).toContain('screening');
    expect(db.tables.biographies[0].status).toBe('under_review');
    expect(db.tables.moderation_reports[0].status).toBe('assigned');
    expect(purge).not.toHaveBeenCalled();
  });

  it('senza screening registrato non pubblica', async () => {
    const r = await decide({ status: 'published' });
    expect(r.blocked).toBe('no_screening_record');
    expect(db.tables.biographies[0].status).toBe('under_review');
  });

  it('se la pubblicazione non riesce la segnalazione torna aperta', async () => {
    db.tables.biographies[0].translation_of = 'manca';
    await screened();
    const r = await decide({ status: 'published', published_at: '2026-09-30T10:00:00Z' });
    expect(r.error).toBe('original_not_published');
    expect(db.tables.moderation_reports[0]).toMatchObject({ status: 'assigned', decision: null, decided_at: null });
  });

  it('dopo una sospensione torna online con la data di pubblicazione di prima, e il ricorso sa dove tornare', async () => {
    Object.assign(db.tables.biographies[0], { status: 'suspended_pending_verification', published_at: '2025-01-01T00:00:00Z' });
    await screened();
    expect((await decide({ status: 'published', published_at: '2026-09-30T10:00:00Z' })).error).toBeNull();
    expect(db.tables.biographies[0].published_at).toBe('2025-01-01T00:00:00Z');
    expect(db.tables.moderation_reports[0].biography_status_before_decision).toBe('suspended_pending_verification');
  });

  it('le altre decisioni non passano dal confronto', async () => {
    const r = await decide({ status: 'removed' }, 'remove');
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
    const r = await decide({ status: 'published', published_at: '2026-10-01T00:00:00Z' });
    expect(r.error).toBeNull();
    const edition = db.tables.biographies.find((b) => b.id === 'b1');
    expect(edition?.status).toBe('published');
    expect(edition?.revised_at).toEqual(expect.any(String));
    expect(edition?.provisional_until ?? null).toBeNull();
  });
});

describe('deposito archivio per edizioni', () => {
  it('prima pubblicazione staff deposita edition_published sull\'originale', async () => {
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
    const r = await decide({ status: 'published', published_at: '2026-10-01T00:00:00Z' });
    expect(r.error).toBeNull();
    expect(syncArchivePackage).toHaveBeenCalledWith(
      expect.anything(),
      'orig',
      'edition_published'
    );
  });

  it('ripubblicazione staff deposita edition_published; deposito fallito non blocca', async () => {
    syncArchivePackage.mockRejectedValueOnce(new Error('archive_boom'));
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
    const r = await decide({ status: 'published', published_at: '2026-10-01T00:00:00Z' });
    expect(r.error).toBeNull();
    expect(db.tables.biographies.find((b) => b.id === 'b1')?.status).toBe('published');
    expect(syncArchivePackage).toHaveBeenCalled();
  });
});

describe('decisione di moderazione: il browser non sceglie le colonne', () => {
  it.each([
    ['final_version', { final_version: 'scritto dallo staff' }],
    ['title', { title: 'altro' }],
    ['user_id', { user_id: 'someone' }],
    ['um_id', { um_id: 'UM-1' }],
  ])('rifiuta la colonna %s', async (_col, patch) => {
    const r = await decide(patch);
    expect(r.error).toContain('Invalid patch column');
    expect(db.log.filter((l) => l.op === 'update' && l.table === 'biographies')).toHaveLength(0);
  });

  it('rifiuta uno stato fuori elenco', async () => {
    const r = await decide({ status: 'pdf_draft' });
    expect(r.error).toContain('Invalid patch status');
  });
});
