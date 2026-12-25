import { describe, expect, it, vi } from 'vitest';

let current: unknown = null;
const seen: Array<[string, unknown]> = [];

vi.mock('@/lib/um-id-url', () => ({ umIdBaseUrl: () => 'https://id.example.test' }));
vi.mock('@/lib/server/render-pdf-first-page-jpeg', () => ({ renderPdfFirstPageToJpegBuffer: vi.fn() }));
vi.mock('@/lib/server/register-pdf-cover-rasterizer', () => ({}));
vi.mock('@/lib/pdf-export', () => ({
  setPdfExportSupabaseClient: (client: unknown) => {
    current = client;
  },
  checkBiographyPdfReadiness: async () => ({ ok: true, issues: [] }),
  generateBiographyPDF: async (bio: { title: string }) => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    seen.push([bio.title, current]);
    if (bio.title === 'guasto') throw new Error('PHOTO_UNAVAILABLE');
    return new ArrayBuffer(4);
  },
}));

import { renderFinalPdf } from '@/lib/server/final-pdf-artifacts';
import { createFakeDb } from './helpers/fake-supabase';

describe('un PDF alla volta', () => {
  it('ogni libro si crea col proprio client, anche se il precedente è fallito', async () => {
    const make = (title: string) => createFakeDb({ biographies: [{ id: 'b', title }] }).client;
    const [a, b, c] = [make('primo'), make('guasto'), make('terzo')];
    const results = await Promise.allSettled([a, b, c].map((client) => renderFinalPdf(client, 'b', 'it')));
    expect(results.map((r) => r.status)).toEqual(['fulfilled', 'rejected', 'fulfilled']);
    expect(seen.map(([title]) => title)).toEqual(['primo', 'guasto', 'terzo']);
    [a, b, c].forEach((client, i) => expect(seen[i][1] === client, `libro ${i}`).toBe(true));
    expect(current).toBeNull();
  });
});
