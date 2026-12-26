import { beforeEach, describe, expect, it, vi } from 'vitest';
import { jsPDF } from 'jspdf';

vi.mock('@/lib/supabase', () => ({ supabase: {} }));

import { loadBiographyDataForPdfExport, restoreListingCover } from '@/lib/server/final-pdf-artifacts';
import { createFakeDb } from './helpers/fake-supabase';

const BIO = { id: 'b', title: 'T', biography_mode: 'sections', content: { childhood: { text: 'vecchio' } }, status: 'published' };

describe('testo a sezioni del libro', () => {
  it('viene dai capitoli e, se non ce ne sono, dalla scheda', async () => {
    const chapters = [{ biography_id: 'b', section_key: 'family', content: 'nuovo' }];
    const load = (biography_sections: typeof chapters) =>
      loadBiographyDataForPdfExport(createFakeDb({ biographies: [BIO], biography_sections }).client, 'b');
    expect((await load(chapters)).content).toEqual({ family: { text: 'nuovo' } });
    expect((await load([])).content).toEqual({ childhood: { text: 'vecchio' } });
  });
});

describe('copertina del catalogo rifatta dal libro salvato', () => {
  const upload = vi.fn(async (..._args: unknown[]) => ({ error: null }));
  const setup = (status: string, file: ArrayBuffer | null) => {
    const db = createFakeDb({ biographies: [{ ...BIO, status, listing_cover_url: null }] });
    const download = vi.fn(async (_path: string) =>
      file ? { data: new Blob([file]), error: null } : { data: null, error: { message: 'manca' } }
    );
    const storage = {
      from: () => ({ download, upload, getPublicUrl: (path: string) => ({ data: { publicUrl: `https://x/${path}` } }) }),
    };
    return { db, download, svc: { ...(db.client as object), storage } as never };
  };
  const pdf = () => new jsPDF().text('Una vita', 20, 20).output('arraybuffer');

  beforeEach(() => upload.mockClear());

  it('legge il PDF, carica il JPEG e salva l\'indirizzo', async () => {
    const { db, download, svc } = setup('published', pdf());
    await restoreListingCover(svc, 'b');
    expect(download).toHaveBeenCalledWith('biography-exports/b/final.pdf');
    const [path, jpeg] = upload.mock.calls[0] as [string, Buffer];
    expect(path).toBe('biography-exports/b/listing-cover.jpg');
    expect(jpeg.subarray(0, 2).toString('hex')).toBe('ffd8');
    expect(db.tables.biographies[0].listing_cover_url).toBe('https://x/biography-exports/b/listing-cover.jpg');
  });

  it('non tocca una biografia che non è più pubblicata, né inventa una copertina senza PDF', async () => {
    const draft = setup('draft', pdf());
    await restoreListingCover(draft.svc, 'b');
    expect(draft.db.tables.biographies[0].listing_cover_url).toBeNull();
    await expect(restoreListingCover(setup('published', null).svc, 'b')).rejects.toThrow('final_pdf_unavailable');
  });
});
