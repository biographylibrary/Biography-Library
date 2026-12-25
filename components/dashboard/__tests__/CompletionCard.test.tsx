/** @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CompletionCard } from '@/components/dashboard/CompletionCard';
import { translations } from '@/lib/i18n/translations';

const copy = translations.it.completion;
const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ language: 'it', t: translations.it }) }));
vi.mock('@/lib/auth-context', () => ({ useAuth: () => ({ session: { access_token: 't' } }) }));

const DAY = 86_400_000;
const bio = (days: number, extra = {}) => ({
  id: 'b',
  completion_due_at: new Date(Date.now() + days * DAY).toISOString(),
  visibility: 'private',
  ...extra,
});
const show = (biography: ReturnType<typeof bio>) => {
  const onChanged = vi.fn();
  render(<CompletionCard biography={biography} onChanged={onChanged} />);
  return onChanged;
};
const answer = (ok: boolean, body: unknown) =>
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok, json: async () => body })));

describe('scadenza nella Home', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('lontana dalla scadenza mostra solo la data', () => {
    show(bio(150));
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText(/Hai tempo fino al/)).toBeTruthy();
  });

  it('negli ultimi tre mesi propone le tre strade, e la proroga una volta sola', () => {
    show(bio(60));
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual([copy.publish, copy.link, copy.extend]);
    cleanup();
    show(bio(60, { completion_extended_at: '2027-01-01' }));
    expect(screen.queryByText(copy.extend)).toBeNull();
  });

  it('in pausa spiega che nulla è andato perso', () => {
    show(bio(-3, { is_frozen: true, frozen_reason: 'deadline' }));
    expect(screen.getByText(copy.pausedTitle)).toBeTruthy();
  });

  it('tace per chi ha pubblicato, condiviso o è bloccato dallo staff', () => {
    for (const extra of [
      { published_at: '2027-01-01' },
      { visibility: 'link-only' },
      { is_frozen: true, frozen_reason: 'admin_action' },
      { completion_due_at: undefined },
    ]) {
      show(bio(-3, extra));
      expect(document.body.textContent).toBe('');
      cleanup();
    }
  });

  it('mostra il link da dare ai familiari', async () => {
    answer(true, { dueAt: new Date().toISOString(), shareToken: 'abc' });
    show(bio(60));
    fireEvent.click(screen.getByText(copy.link));
    expect(await screen.findByText(/\/biography\/b\/view\?token=abc$/)).toBeTruthy();
  });

  it('chi vuole pubblicare va alla biografia; un errore si vede', async () => {
    answer(true, { dueAt: new Date().toISOString(), shareToken: null });
    show(bio(60));
    fireEvent.click(screen.getByText(copy.publish));
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith('/biography/b/edit'));
    cleanup();
    answer(false, { error: 'x' });
    show(bio(60));
    fireEvent.click(screen.getByText(copy.extend));
    expect((await screen.findByRole('alert')).textContent).toBe(copy.failed);
  });
});
