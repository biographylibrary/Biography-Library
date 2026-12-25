/** @vitest-environment jsdom */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

const t = translations.it;
const state = vi.hoisted(() => ({ db: null as unknown, fetch: null as unknown }));
vi.mock('@/lib/supabase', () => ({ supabase: { from: (table: string) => (state.db as FakeDb).client.from(table) } }));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ t, language: 'it' }) }));
const user = { id: 'rev' };
vi.mock('@/lib/auth-context', () => ({ useAuth: () => ({ user }) }));
vi.mock('next/navigation', () => ({ useParams: () => ({ id: 'b1' }), useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/lib/auth-token', () => ({ fetchWithAgentAuth: (...a: unknown[]) => (state.fetch as (...x: unknown[]) => unknown)(...a) }));

import ReadPage from '@/app/admin/review/[id]/read/page';

const json = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body });
let translate: Array<ReturnType<typeof json>>;
const calls: Array<Record<string, unknown>> = [];
function open(profileLanguage: string) {
  calls.length = 0;
  state.db = createFakeDb({ reviewer_languages: [], profiles: [{ id: 'rev', language: profileLanguage }] });
  state.fetch = vi.fn(async (url: string, init?: { body: string }) => {
    if (url.endsWith('/text')) {
      return json(200, {
        title: 'Vida', authorName: 'A', language: 'pt-PT',
        blocks: [{ key: 'freeflow', text: 'Primeiro paragrafo.\n\nO vizinho era um ladrao.' }],
        passages: [
          { text: 'O vizinho era um ladrao.', section_key: 'freeflow', reason: 'acusação', level: 3 },
          { text: '', section_key: 'photo:1', reason: 'documento', level: 1, media_id: 'f1' },
        ],
      });
    }
    if (url.endsWith('/cover-photo')) return json(200, { url: 'http://x/c.jpg' });
    if (url.endsWith('/gallery-photos')) return json(200, { photos: [{ id: 'f1', url: 'http://x/1.jpg', caption: 'Avô' }] });
    calls.push(JSON.parse(init!.body));
    return translate.shift();
  });
  return render(<ReadPage />);
}

beforeEach(() => {
  translate = [];
});
afterEach(cleanup);

describe('lettura del revisore', () => {
  it('chi legge la lingua non vede la traduzione', async () => {
    open('pt');
    await screen.findAllByText('Vida');
    await waitFor(() => expect(screen.getByText('Foto 1')).toBeTruthy());
    expect(screen.queryByRole('button', { name: t.admin.reviewTranslate })).toBeNull();
  });

  it('la foto segnalata si riconosce, con il motivo accanto', async () => {
    open('pt');
    const figure = (await screen.findByText('Foto 1')).closest('figure')!;
    expect(figure.textContent).toContain('documento');
    expect(screen.getByText(t.editor.authorCheck.cover).closest('figure')!.textContent).not.toContain('documento');
  });

  it('se qualcuno legge la lingua lo dice, poi traduce accanto all’originale e segna ciò che manca', async () => {
    translate = [
      json(409, { error: 'reader_available', readers: ['Paulo'] }),
      json(200, { parts: 2, passages: [{ text: 'Il vicino era un ladro.', reason: 'accusa' }, { text: null, reason: 'un documento' }] }),
      json(200, { items: [{ block: 0, paragraph: 0, text: 'Primo paragrafo.' }] }),
      json(200, { items: [{ block: 0, paragraph: 1, text: null }] }),
    ];
    const { container } = open('it');
    fireEvent.click(await screen.findByRole('button', { name: t.admin.reviewTranslate }));
    fireEvent.click(await screen.findByRole('button', { name: t.admin.reviewTranslateConfirm }));
    expect(screen.queryByText(/Paulo/)).toBeNull();
    await screen.findByText(t.admin.reviewTranslateDone);
    expect(calls.map((c) => [c.part, c.confirmed])).toEqual([[undefined, false], [undefined, true], [0, true], [1, true]]);
    expect(screen.getByText('Il vicino era un ladro.')).toBeTruthy();
    expect(screen.getByText(/Primo paragrafo\./)).toBeTruthy();
    expect(screen.getByText(t.admin.reviewTranslateMissing)).toBeTruthy();
    expect(container.querySelector('mark')?.textContent).toBe('O vizinho era um ladrao');
  });

  it('dopo un’interruzione riprende dalla parte mancante, senza ripetere le altre', async () => {
    translate = [
      json(200, { parts: 2, passages: [{ text: null, reason: null }, { text: null, reason: null }] }),
      json(200, { items: [{ block: 0, paragraph: 0, text: 'Uno.' }] }),
      json(500, { error: 'server_error' }),
      json(200, { items: [{ block: 0, paragraph: 1, text: 'Due.' }] }),
    ];
    open('it');
    fireEvent.click(await screen.findByRole('button', { name: t.admin.reviewTranslate }));
    fireEvent.click(await screen.findByRole('button', { name: t.admin.reviewTranslateRetry }));
    await screen.findByText(t.admin.reviewTranslateDone);
    expect(calls.map((c) => c.part)).toEqual([undefined, 0, 1, 1]);
    expect(screen.getAllByText(/Uno\./)).toHaveLength(1);
  });
});
