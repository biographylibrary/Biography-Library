import { describe, expect, it } from 'vitest';
import { prepareSubmittedText, unifiedTextPatch } from '@/lib/server/publication-text';
import { reopenPublishedBiography } from '@/lib/server/biography-reopen';
import { publicationDates } from '@/lib/server/publication-dates';
import { computePublicFingerprint } from '@/lib/server/publication-fingerprint';
import { createFakeDb } from './helpers/fake-supabase';

const NOW = '2026-10-01T00:00:00.000Z';
const files = { final_pdf_url: 'x', export_txt_url: 'x', export_docx_url: 'x', listing_cover_url: 'x' };
const cleared = { final_pdf_url: null, export_txt_url: null, export_docx_url: null, listing_cover_url: null };

describe('testo unico all\'invio', () => {
  const row = { biography_mode: 'freeflow', content_freeflow: 'nuovo', final_version: 'vecchio' };

  it('dalla bozza vale il foglio, dalla versione finale e dalla bozza PDF ciò che l\'autore ha davanti', () => {
    expect(unifiedTextPatch(row, 'draft')).toEqual({ final_version: 'nuovo' });
    expect(unifiedTextPatch(row, 'revision_requested')).toEqual({ final_version: 'nuovo' });
    expect(unifiedTextPatch(row, 'final_version')).toEqual({ content_freeflow: 'vecchio' });
    expect(unifiedTextPatch(row, 'pdf_draft')).toEqual({ content_freeflow: 'vecchio' });
    expect(unifiedTextPatch({ ...row, final_version: null }, 'final_version')).toEqual({ final_version: 'nuovo' });
  });

  it('le biografie a sezioni e quelle senza foglio non si toccano', () => {
    expect(unifiedTextPatch({ ...row, biography_mode: 'sections' }, 'draft')).toEqual({});
    expect(unifiedTextPatch({ ...row, content_freeflow: '  ' }, 'draft')).toEqual({});
  });

  it('allinea il testo e toglie i file del testo precedente', async () => {
    const db = createFakeDb({ biographies: [{ id: 'b', status: 'under_review', ...row, ...files }] });
    expect(await prepareSubmittedText(db.client, 'b', 'draft')).toBeNull();
    expect(db.tables.biographies[0]).toMatchObject({ final_version: 'nuovo', ...cleared });
  });

  it('riferisce l\'errore di scrittura', async () => {
    const db = createFakeDb({ biographies: [{ id: 'b', ...row }] }, { failUpdate: () => ({ message: 'rete' }) });
    expect(await prepareSubmittedText(db.client, 'b', 'draft')).toBe('rete');
  });

  it('alla riapertura i vecchi file non sono più offerti', async () => {
    const db = createFakeDb({
      biographies: [{ id: 'b', user_id: 'u', status: 'published', published_at: '2025-01-01T00:00:00Z', ...row, ...files }],
    });
    await reopenPublishedBiography(db.client, { biographyId: 'b', userId: 'u' } as never);
    expect(db.tables.biographies[0]).toMatchObject({ status: 'draft', ...cleared });
  });
});

describe('date della pubblicazione', () => {
  const PUBLISHED = '2026-01-01T00:00:00.000Z';
  const make = (over: Record<string, unknown>) =>
    createFakeDb({
      biographies: [
        { id: 'b', status: 'under_review', biography_type: 'autobiography', title: 'T', final_version: 'Testo', published_at: null, provisional_until: null, translation_of: null, ...over },
      ],
    });
  const published = async (db: ReturnType<typeof make>) => {
    db.tables.publication_records = [
      { id: 'p', biography_id: 'b', kind: 'publication', outcome: 'published', fingerprint: await computePublicFingerprint(db.client, 'b'), created_at: PUBLISHED },
    ];
  };

  it('prima volta: published_at, e per un memorial il periodo provvisorio', async () => {
    expect(await publicationDates(make({}).client, 'b', NOW)).toEqual({ published_at: NOW });
    expect(await publicationDates(make({ biography_type: 'memorial' }).client, 'b', NOW)).toEqual({
      published_at: NOW,
      provisional_until: expect.any(String),
    });
  });

  it('dopo una riapertura con testo diverso: revised_at, e il memorial ha un nuovo periodo', async () => {
    const db = make({ biography_type: 'memorial', published_at: PUBLISHED, provisional_until: '2026-02-01T00:00:00Z' });
    await published(db);
    db.tables.biographies[0].final_version = 'Testo con un capitolo nuovo';
    const dates = await publicationDates(db.client, 'b', NOW);
    expect(dates.revised_at).toBe(NOW);
    expect(dates.provisional_until! > NOW).toBe(true);
    expect(dates.published_at).toBeUndefined();
  });

  it('stesso testo: nessuna data cambia', async () => {
    const db = make({ published_at: PUBLISHED });
    await published(db);
    expect(await publicationDates(db.client, 'b', NOW)).toEqual({});
  });

  it('traduzione: solo revised_at', async () => {
    const db = make({ biography_type: 'memorial', published_at: PUBLISHED, translation_of: 'o', status: 'revision_pending_review' });
    expect(await publicationDates(db.client, 'b', NOW)).toEqual({ revised_at: NOW });
  });
});
