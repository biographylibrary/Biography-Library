import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb, type FakeDb } from './helpers/fake-supabase';

const screenText = vi.fn();
const screenPhotos = vi.fn();
const notify = vi.fn(async (..._a: unknown[]) => undefined);
let caller = 'autore';

vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('@/lib/agents/purge-agent-memory', () => ({ purgeAgentMemoryForBiography: vi.fn(async () => undefined) }));
vi.mock('@/lib/server/email/publication-helpers', () => ({
  notifyAuthorPublicationEmail: (...a: unknown[]) => notify(...a),
  notifyReviewerAssignedEmail: vi.fn(async () => undefined),
}));
vi.mock('@/lib/server/um-id-registry', () => ({ ensureUmIdFor: vi.fn(async () => ({ umIdCanonical: 'UM-1' })) }));
vi.mock('@/lib/server/archive-package-store', () => ({ syncArchivePackage: vi.fn(async () => undefined) }));
vi.mock('@/lib/agents/screening/run-publication-screening', () => ({
  UNEXPLAINED_FLAG_REASON: 'x',
  runPublicationScreening: (...a: unknown[]) => screenText(...a),
}));
vi.mock('@/lib/agents/screening/run-photo-screening', () => ({
  runPhotoScreening: (...a: unknown[]) => screenPhotos(...a),
}));
vi.mock('@/lib/server/onboarding-api-auth', () => ({
  getAuthenticatedUser: vi.fn(async () => ({ user: { id: caller } })),
}));
let db: FakeDb;
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));

import { GET, POST } from '@/app/api/review/author-check/route';
import { canReturnToAuthor } from '@/lib/server/author-check';
import { runReviewSubmitScreening } from '@/lib/server/review-submit-pipeline';

const TEXT = 'Sono nato in un paese vicino al lago e il telefono di casa era 091 000 00 00. Poi siamo partiti.';
const minor = { text: 'il telefono di casa era 091 000 00 00', section_key: 'freeflow', reason: 'Numero leggibile', severity: 1 };

function seed(extra: Record<string, Record<string, unknown>[]> = {}): FakeDb {
  return createFakeDb({
    profiles: [
      { id: 'autore', role: 'user', language: 'it', account_status: 'active' },
      { id: 'rev', role: 'reviewer', language: 'it', account_status: 'active' },
    ],
    biographies: [{
      id: 'b1', user_id: 'autore', title: 'Vita', author_name: 'Anna Prova', content: {}, content_freeflow: TEXT,
      final_version: TEXT, record_language_tag: 'it', biography_mode: 'freeflow', status: 'locked_pending_screening',
      ai_screening_status: 'pending', biography_type: 'autobiography', published_at: null, provisional_until: null,
    }],
    biography_media: [
      { id: 'c', biography_id: 'b1', file_url: 'b1/cover.jpg', layout: 'cover', display_order: 0 },
      { id: 'f1', biography_id: 'b1', file_url: 'b1/uno.jpg', layout: 'full-page', display_order: 1 },
    ],
    ...extra,
  });
}
const bio = () => db.tables.biographies[0];
const post = () => POST(new Request('http://x/api', { method: 'POST', body: JSON.stringify({ biographyId: 'b1' }) }) as never);

beforeEach(() => {
  vi.clearAllMocks();
  caller = 'autore';
  db = seed();
  screenText.mockResolvedValue({ passages: [], overall_severity: 0 });
  screenPhotos.mockResolvedValue({ passages: [], unexamined: [] });
});

describe('tre corsie', () => {
  it('testo e foto puliti: si pubblica da sola', async () => {
    expect(await runReviewSubmitScreening(db.client, 'b1')).toMatchObject({ result: 'published' });
    expect(bio().status).toBe('published');
    expect(screenPhotos.mock.calls[0][0].map((p: { key: string }) => p.key)).toEqual(['photo:cover', 'photo:1']);
  });

  it('dubbio lieve: torna all’autore, niente revisore e niente pubblicazione', async () => {
    screenText.mockResolvedValue({ passages: [minor], overall_severity: 1 });
    expect(await runReviewSubmitScreening(db.client, 'b1')).toMatchObject({ result: 'author_check', returnedTo: 'final_version' });
    expect(bio()).toMatchObject({ status: 'final_version', ai_screening_status: null });
    expect(db.tables.moderation_reports ?? []).toHaveLength(0);
    expect(db.tables.publication_author_checks[0]).toMatchObject({ rounds: 1 });
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ templateId: 'publication_author_check' }));
  });

  it('se foglio e versione finale sono diversi torna in bozza: l’autore corregge ciò che pubblica', async () => {
    bio().content_freeflow = `${TEXT} E altro ancora.`;
    screenText.mockResolvedValue({ passages: [minor], overall_severity: 1 });
    await runReviewSubmitScreening(db.client, 'b1');
    expect(bio().status).toBe('draft');
  });

  it.each([
    ['gravità 2 nel testo', { passages: [{ ...minor, severity: 2 }], overall_severity: 2 }, { passages: [], unexamined: [] }],
    ['giudizio complessivo più grave dei passaggi', { passages: [minor], overall_severity: 3 }, { passages: [], unexamined: [] }],
    ['foto grave accanto a un dubbio lieve', { passages: [minor], overall_severity: 1 },
      { passages: [{ text: '', section_key: 'photo:1', reason: 'r', severity: 3, media_id: 'f1' }], unexamined: [] }],
  ])('%s: decide una persona', async (_name, text, photos) => {
    screenText.mockResolvedValue(text);
    screenPhotos.mockResolvedValue(photos);
    expect(await runReviewSubmitScreening(db.client, 'b1')).toMatchObject({ result: 'under_review' });
    expect(bio().status).toBe('under_review');
    expect(db.tables.moderation_reports).toHaveLength(1);
  });

  it('una foto non esaminata ferma la pubblicazione, anche con il testo pulito', async () => {
    screenPhotos.mockResolvedValue({ passages: [], unexamined: ['photo:1'] });
    expect(await runReviewSubmitScreening(db.client, 'b1')).toMatchObject({ result: 'under_review', screeningDetail: 'photos_unchecked' });
    expect(bio()).toMatchObject({ status: 'under_review', ai_screening_status: 'ai_error' });
  });

  it('una foto cambiata durante il controllo ferma la pubblicazione', async () => {
    screenPhotos.mockImplementation(async () => {
      db.tables.biography_media.push({ id: 'f2', biography_id: 'b1', file_url: 'b1/due.jpg', layout: 'full-page', display_order: 2 });
      return { passages: [], unexamined: [] };
    });
    expect(await runReviewSubmitScreening(db.client, 'b1')).toMatchObject({ result: 'under_review', screeningDetail: 'text_changed' });
    expect(bio().status).toBe('under_review');
  });

  it('al terzo giro, o dopo un rifiuto del revisore, decide una persona', async () => {
    screenText.mockResolvedValue({ passages: [minor], overall_severity: 1 });
    for (const expected of ['author_check', 'author_check', 'under_review']) {
      bio().status = 'under_review';
      expect((await runReviewSubmitScreening(db.client, 'b1')).result).toBe(expected);
    }
    expect(db.tables.publication_author_checks).toHaveLength(0);
    const passages = [{ text: 'a', section_key: null, reason: 'r', level: 1 }];
    expect(canReturnToAuthor({ passages, overallSeverity: 1, humanCaseExists: true, previousRounds: 0 })).toBe(false);
    expect(canReturnToAuthor({ passages: [{ ...passages[0], text: '' }], overallSeverity: 1, humanCaseExists: false, previousRounds: 0 })).toBe(false);
  });
});

describe('dopo un rifiuto umano', () => {
  const decided = (decision: string, decided_at: string) => ({
    id: decided_at, biography_id: 'b1', origin: 'screening', status: 'decided', decision, decided_at,
    assigned_to: 'altro', reviewed_by: 'rev', moderator_notes: { rejectedPassages: [], note: 'Accusa non provata' },
  });

  it('il testo reinviato non si pubblica da solo, anche se il filtro lo trova pulito', async () => {
    db.tables.moderation_reports = [decided('request_edit', '2026-12-20T00:00:00Z')];
    expect(await runReviewSubmitScreening(db.client, 'b1')).toMatchObject({ result: 'under_review' });
    expect(bio().status).toBe('under_review');
    expect(db.tables.moderation_reports[1]).toMatchObject({ assigned_to: 'rev', ai_analysis: { cause: 'after_request' } });
  });

  it('un dubbio lieve non torna all’autore', async () => {
    db.tables.moderation_reports = [decided('request_edit', '2026-12-20T00:00:00Z')];
    screenText.mockResolvedValue({ passages: [minor], overall_severity: 1 });
    expect(await runReviewSubmitScreening(db.client, 'b1')).toMatchObject({ result: 'under_review' });
  });

  it('dopo un’approvazione successiva torna automatico', async () => {
    db.tables.moderation_reports = [decided('request_edit', '2026-12-20T00:00:00Z'), decided('publish', '2026-12-21T00:00:00Z')];
    expect(await runReviewSubmitScreening(db.client, 'b1')).toMatchObject({ result: 'published' });
  });
});

describe('«Chiedi una revisione»', () => {
  beforeEach(async () => {
    screenText.mockResolvedValue({ passages: [minor], overall_severity: 1 });
    await runReviewSubmitScreening(db.client, 'b1');
  });

  it('apre il caso con i dubbi già trovati, senza un nuovo controllo', async () => {
    const res = await post();
    expect(res.status).toBe(200);
    expect(screenText).toHaveBeenCalledTimes(1);
    expect(bio()).toMatchObject({ status: 'under_review', ai_screening_status: 'flagged' });
    expect(db.tables.moderation_reports[0]).toMatchObject({ assigned_to: 'rev', ai_analysis: { cause: 'author_request' } });
    expect(db.tables.publication_author_checks).toHaveLength(0);
  });

  it('se il testo o le foto sono cambiati la restituisce e chiede un nuovo invio', async () => {
    bio().final_version = `${TEXT} Frase nuova.`;
    expect((await post()).status).toBe(409);
    expect(bio().status).toBe('final_version');
    bio().final_version = TEXT;
    db.tables.biography_media[1].file_url = 'b1/altra.jpg';
    expect((await post()).status).toBe(409);
    expect(bio().status).toBe('final_version');
    expect(db.tables.moderation_reports ?? []).toHaveLength(0);
  });

  it('solo l’autore vede e chiede', async () => {
    const get = () => GET({ nextUrl: new URL('http://x/api?biographyId=b1') } as never);
    expect((await (await get()).json()).passages).toEqual([{ text: minor.text, section_key: 'freeflow', reason: minor.reason }]);
    caller = 'altro';
    expect((await get()).status).toBe(404);
    expect((await post()).status).toBe(404);
  });
});
