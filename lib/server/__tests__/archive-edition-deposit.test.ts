import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb, type FakeDb } from './helpers/fake-supabase';

const syncArchivePackage = vi.fn(async (..._a: unknown[]) => ({ deposited: true, version: 2 }));
const writeTextFiles = vi.fn(async (..._a: unknown[]) => undefined);
const writePdf = vi.fn(async (..._a: unknown[]) => ({
  finalPdfUrl: 'https://x/biography-exports/final.pdf' as string,
  listingCoverUrl: 'https://x/biography-exports/listing-cover.jpg' as string | null,
}));
const restoreCover = vi.fn(async (..._a: unknown[]) => undefined);
const running: Promise<void>[] = [];

vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('@/lib/agents/purge-agent-memory', () => ({
  purgeAgentMemoryForBiography: vi.fn(async () => undefined),
}));
vi.mock('@/lib/server/email/publication-helpers', () => ({
  notifyAuthorPublicationEmail: vi.fn(async () => undefined),
  notifyReviewerAssignedEmail: vi.fn(),
}));
vi.mock('@/lib/server/um-id-registry', () => ({
  ensureUmIdFor: vi.fn(async () => ({ umIdCanonical: 'UM-1' })),
}));
vi.mock('@/lib/server/archive-package-store', () => ({
  syncArchivePackage: (...a: unknown[]) => syncArchivePackage(...a),
}));
vi.mock('@/lib/server/permanence-stored-exports', () => ({
  generateAndStorePermanenceTextExports: (...a: unknown[]) => writeTextFiles(...a),
}));
vi.mock('@/lib/server/final-pdf-artifacts', () => ({
  restoreListingCover: (...a: unknown[]) => restoreCover(...a),
  generateUploadFinalPdf: (...a: unknown[]) => writePdf(...a),
}));
vi.mock('@/lib/server/run-after-response', () => ({
  runAfterResponse: (task: () => Promise<void>) => void running.push(task()),
}));
vi.mock('@/lib/agents/screening/run-publication-screening', () => ({
  runPublicationScreening: vi.fn(async () => ({ passages: [], overall_severity: 0 })),
}));

import { afterPublication, refreshPublishedFiles, retryMissingFiles } from '@/lib/server/after-publication';
import { runReviewSubmitScreening } from '@/lib/server/review-submit-pipeline';

const FINAL = 'Testo finale abbastanza lungo per lo screening.';

const row = (over: Record<string, unknown>) => ({
  user_id: 'author-1',
  title: 'Titolo',
  author_name: '',
  content: {},
  content_freeflow: null,
  record_language_tag: 'it',
  record_script: 'Latn',
  final_version: FINAL,
  biography_mode: 'freeflow',
  biography_type: 'autobiography',
  published_at: null,
  provisional_until: null,
  translation_of: null,
  ai_screening_status: 'pending',
  ...over,
});

let db: FakeDb;
const bio = (id = 'bio-1') => db.tables.biographies.find((b) => b.id === id)!;

async function publish(id = 'bio-1') {
  const result = await runReviewSubmitScreening(db.client, id);
  await Promise.all(running);
  return result.result;
}

beforeEach(() => {
  vi.clearAllMocks();
  running.length = 0;
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

describe('dopo la pubblicazione automatica', () => {
  const editionDb = (publishedAt: string | null) =>
    createFakeDb({
      biographies: [
        row({ id: 'orig', status: 'published', published_at: '2026-09-01T00:00:00Z' }),
        row({ id: 'bio-1', status: 'locked_pending_screening', translation_of: 'orig', published_at: publishedAt }),
      ],
      biography_media: [{ id: 'c', biography_id: 'orig', layout: 'cover' }],
    });

  it.each([
    ['prima pubblicazione', null],
    ['ripubblicazione', '2026-09-15T00:00:00Z'],
  ])('traduzione, %s: il pacchetto è quello dell\'originale', async (_name, publishedAt) => {
    db = editionDb(publishedAt);
    expect(await publish()).toBe('published');
    expect(syncArchivePackage.mock.calls.map((c) => c.slice(1))).toEqual([['orig', 'edition_published']]);
    expect(bio().final_pdf_url).toContain('final.pdf');
  });

  it('i file si scrivono quando la scheda è già pubblicata, e prima dell\'archivio', async () => {
    db = createFakeDb({
      biographies: [row({ id: 'bio-1', status: 'locked_pending_screening' })],
      biography_media: [{ id: 'c', biography_id: 'bio-1', layout: 'cover' }],
    });
    const seen: string[] = [];
    writeTextFiles.mockImplementation(async () => void seen.push(`testo:${bio().status}`));
    writePdf.mockImplementationOnce(async () => {
      seen.push(`pdf:${bio().status}`);
      return { finalPdfUrl: 'https://x/final.pdf', listingCoverUrl: null };
    });
    syncArchivePackage.mockImplementationOnce(async () => {
      seen.push('archivio');
      return { deposited: true, version: 1 };
    });
    expect(await publish()).toBe('published');
    expect(seen).toEqual(['testo:published', 'pdf:published', 'archivio']);
    expect(syncArchivePackage).toHaveBeenCalledWith(expect.anything(), 'bio-1', 'publication');
  });

  it('PDF e archivio non riusciti: la scheda resta pubblicata', async () => {
    writePdf.mockRejectedValueOnce(new Error('PHOTO_UNAVAILABLE'));
    syncArchivePackage.mockRejectedValueOnce(new Error('archive_boom'));
    db = editionDb(null);
    expect(await publish()).toBe('published');
    expect(bio().status).toBe('published');
    expect(writeTextFiles).toHaveBeenCalled();
    expect(vi.mocked(console.error).mock.calls.flat().join(' ')).toMatch(/PHOTO_UNAVAILABLE.*archive_boom/s);
  });
});

describe('refreshPublishedFiles', () => {
  it('scheda non pubblicata: nessun file', async () => {
    db = createFakeDb({ biographies: [row({ id: 'bio-1', status: 'draft' })] });
    await refreshPublishedFiles(db.client, 'bio-1');
    expect(writeTextFiles).not.toHaveBeenCalled();
  });

  it('riaperta mentre si crea il PDF: il vecchio PDF non torna sulla scheda', async () => {
    db = createFakeDb({
      biographies: [row({ id: 'bio-1', status: 'published' })],
      biography_media: [{ id: 'c', biography_id: 'bio-1', layout: 'cover' }],
    });
    writePdf.mockImplementationOnce(async () => {
      bio().status = 'draft';
      return { finalPdfUrl: 'https://x/final.pdf', listingCoverUrl: null };
    });
    await refreshPublishedFiles(db.client, 'bio-1');
    expect(bio().final_pdf_url ?? null).toBeNull();
  });

  it('scrittura non coperta: testo e Word, niente PDF', async () => {
    db = createFakeDb({
      biographies: [row({ id: 'bio-1', status: 'published', record_script: 'Arab' })],
      biography_media: [{ id: 'c', biography_id: 'bio-1', layout: 'cover' }],
    });
    await afterPublication(db.client, 'bio-1');
    expect(writeTextFiles).toHaveBeenCalled();
    expect(writePdf).not.toHaveBeenCalled();
  });
});

describe('retryMissingFiles', () => {
  it('rifà solo i file mancanti delle schede pubblicate e riferisce gli errori', async () => {
    const ready = { status: 'published', export_txt_url: 'x', export_docx_url: 'x' };
    db = createFakeDb({
      biographies: [
        row({ id: 'intera', ...ready, final_pdf_url: 'x', listing_cover_url: 'x' }),
        row({ id: 'copertina-persa', ...ready, final_pdf_url: 'x' }),
        row({ id: 'senza-pdf', ...ready }),
        row({ id: 'senza-copertina', ...ready }),
        row({ id: 'bozza', status: 'draft' }),
        row({ id: 'guasta', status: 'published', final_pdf_url: 'x', listing_cover_url: 'x' }),
      ],
      biography_media: [{ id: 'c', biography_id: 'senza-pdf', layout: 'cover' }],
    });
    writeTextFiles.mockImplementation(async (_svc, id) => {
      if (id === 'guasta') throw new Error('storage');
    });
    expect(await retryMissingFiles(db.client)).toEqual({ refreshed: 2, failed: ['guasta'] });
    // Il PDF c'è già: si rifà solo la copertina dell'elenco.
    expect(restoreCover.mock.calls.map((c) => c[1])).toEqual(['copertina-persa']);
    expect(bio('senza-pdf').final_pdf_url).toContain('final.pdf');
  });
});
