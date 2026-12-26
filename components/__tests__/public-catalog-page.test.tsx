// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';

const t = translations.it.publicBiographies;
const state = vi.hoisted(() => ({ from: vi.fn(), error: false, bios: [] as unknown[] }));
vi.mock('@/lib/supabase', () => ({ supabase: { from: state.from } }));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ language: 'it', t: translations.it }) }));
vi.mock('@/hooks/use-public-catalog-initial-load', () => ({
  usePublicCatalogInitialLoad: () => ({
    featured: state.bios,
    mostRead: [],
    discover: [],
    editionsByOriginal: {},
    setEditionsByOriginal: vi.fn(),
    languageMenu: [],
    isLoading: false,
    error: state.error,
  }),
}));

import BiographiesPage from '@/app/biographies/page';

const bio = (extra = {}) => ({
  id: 'b1',
  slug: null,
  title: 'La mia vita',
  author_name: 'Ada Rossi',
  biography_type: 'autobiography',
  record_language_tag: 'it',
  chapters_count: 1,
  published_at: '2026-01-01',
  ...extra,
});

describe('catalogo pubblico', () => {
  afterEach(() => {
    cleanup();
    state.error = false;
    state.bios = [];
  });

  it('senza copertina pronta mostra subito quella grafica, senza interrogare le foto', () => {
    state.bios = [bio()];
    render(<BiographiesPage />);
    expect(screen.queryByRole('img')).toBeNull();
    // Nella copertina grafica e sotto la scheda.
    expect(screen.getAllByText('La mia vita')).toHaveLength(2);
    expect(state.from).not.toHaveBeenCalled();
  });

  it('con la copertina pronta la serve dalla rotta dei file', () => {
    state.bios = [bio({ listing_cover_url: 'https://x/biography-exports/b1/listing-cover.jpg' })];
    render(<BiographiesPage />);
    expect(screen.getByRole('img').getAttribute('src')).toBe('/api/biography/b1/files/cover');
  });

  it('ricerca e filtri hanno un nome', () => {
    render(<BiographiesPage />);
    expect(screen.getByRole('textbox', { name: t.searchPlaceholder })).toBeTruthy();
    expect(screen.getByRole('combobox', { name: t.filterLanguage })).toBeTruthy();
    expect(screen.getByRole('combobox', { name: t.filterType })).toBeTruthy();
  });

  it('un errore si legge nella lingua scelta, non come arriva dal database', () => {
    state.error = true;
    render(<BiographiesPage />);
    expect(screen.getByRole('alert').textContent).toBe(t.errorLoading);
  });
});
