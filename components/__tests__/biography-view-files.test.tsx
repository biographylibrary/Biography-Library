/** @vitest-environment jsdom */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

const ID = '11111111-1111-4111-8111-111111111111';
const t = translations.it;
const state = vi.hoisted(() => ({ client: {} as Record<string, unknown>, user: null as string | null }));
const generate = vi.hoisted(() => vi.fn(async (..._a: unknown[]) => undefined));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: (table: string) => (state.client.from as (t: string) => unknown)(table),
    rpc: async () => ({ data: null, error: null }),
    auth: {
      getSession: async () => ({
        data: { session: state.user ? { access_token: 'jwt', user: { id: state.user } } : null },
      }),
    },
  },
}));
vi.mock('next/navigation', () => ({
  useParams: () => ({ id: ID }),
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), back: vi.fn() }),
}));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ t, language: 'it' }) }));
vi.mock('@/lib/pdf-export', () => ({ generateBiographyPDF: generate }));
vi.mock('@/lib/pdf-readiness', async (original) => ({
  ...(await original<typeof import('@/lib/pdf-readiness')>()),
  checkBiographyPdfReadiness: async () => ({ ok: true, issues: [] }),
}));
const { empty } = vi.hoisted(() => ({ empty: () => null }));
vi.mock('@/components/logo', () => ({ Logo: empty }));
vi.mock('@/components/theme-toggle', () => ({ ThemeToggle: empty }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/components/editor/ReportBiographyModal', () => ({ ReportBiographyModal: empty }));
vi.mock('@/components/biography/BiographyViewGallery', () => ({ BiographyViewGallery: empty }));
vi.mock('@/components/biography/BookParts', () => ({ BookParts: empty }));
vi.mock('@/components/biography/PermanentIdentifier', () => ({ PermanentIdentifier: empty }));
vi.mock('@/components/view/read-in-switcher', () => ({ ReadInSwitcher: empty }));

import BiographyViewPage from '@/app/biography/[id]/view/page';

const file = (name: string) => `https://x/storage/v1/object/public/biography-exports/biography-exports/${ID}/${name}`;
let db: FakeDb;

function seed(over: Record<string, unknown> = {}) {
  db = createFakeDb({
    biographies: [
      {
        id: ID, user_id: 'autore', title: 'Una vita', author_name: 'Anna', biography_type: 'autobiography', biography_mode: 'freeflow',
        content: {}, content_freeflow: '<p>Il racconto intero.</p>', final_version: '<p>Il racconto intero.</p>', record_script: 'Latn',
        record_language_tag: 'it', status: 'published', visibility: 'public', created_at: '2026-01-01T00:00:00Z',
        published_at: '2026-02-01T00:00:00Z', translation_of: null, final_pdf_url: null, listing_cover_url: null, ...over,
      },
    ],
  });
  state.client = db.client as unknown as Record<string, unknown>;
}

beforeEach(() => {
  generate.mockClear();
  state.user = null;
  seed();
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, json: async () => ({}) })));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const pdfButton = () => screen.queryByText(t.view.downloadPdf);
const loaded = () => screen.findByText('Il racconto intero.');

describe('PDF nella pagina di lettura', () => {
  it('se il PDF del server manca, un lettore non vede il pulsante', async () => {
    render(<BiographyViewPage />);
    await loaded();
    expect(pdfButton()).toBeNull();
  });

  it('se manca, l\'autore crea il libro col racconto dentro', async () => {
    state.user = 'autore';
    render(<BiographyViewPage />);
    await waitFor(() => expect(pdfButton()).toBeTruthy());
    fireEvent.click(pdfButton()!);
    await waitFor(() => expect(generate).toHaveBeenCalled());
    expect(generate.mock.calls[0][0]).toMatchObject({
      biography_mode: 'freeflow',
      status: 'published',
      final_version: '<p>Il racconto intero.</p>',
      content_freeflow: '<p>Il racconto intero.</p>',
    });
  });

  it('biografia pubblica: file e copertina passano dalla rotta', async () => {
    seed({ final_pdf_url: file('final.pdf'), listing_cover_url: file('listing-cover.jpg') });
    const { container } = render(<BiographyViewPage />);
    await loaded();
    expect(pdfButton()!.closest('a')!.getAttribute('href')).toBe(`/api/biography/${ID}/files/pdf`);
    await waitFor(() => expect(container.innerHTML).toContain(`/api/biography/${ID}/files/cover`));
    expect(container.innerHTML).not.toContain('/storage/v1/object/public/');
  });

  it('riaperta: il vecchio PDF non si offre più', async () => {
    seed({ status: 'draft', record_script: 'Arab', final_pdf_url: file('final.pdf') });
    state.user = 'autore';
    render(<BiographyViewPage />);
    await loaded();
    expect(pdfButton()).toBeNull();
  });
});
