/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { LegalAcceptance, acceptanceCanWait } from '@/components/legal/LegalAcceptance';
import { translations } from '@/lib/i18n/translations';
import { LEGAL_ACCEPTANCE_VERSION } from '@/lib/legal/acceptance';
import { useWorkInProgress } from '@/lib/work-in-progress';

const copy = translations.it.acceptance;
let path = '/dashboard';
let found: { data: unknown; error: unknown };
vi.mock('next/navigation', () => ({ usePathname: () => path }));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ t: translations.it }) }));
const auth = { user: { id: 'u' }, session: { access_token: 't' }, accountStatus: 'active', signOut: vi.fn() };
vi.mock('@/lib/auth-context', () => ({ useAuth: () => auth }));
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: () => {
      const q = { select: () => q, eq: () => q, maybeSingle: async () => found };
      return q;
    },
  },
}));

const settle = () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); });

describe('accettazione dei testi', () => {
  beforeEach(() => {
    path = '/dashboard';
    found = { data: null, error: null };
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('chiede una volta, registra la versione letta e si chiude', async () => {
    const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => ({ ok: true, status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    render(<LegalAcceptance />);
    fireEvent.click(await screen.findByRole('button', { name: copy.accept }));
    await waitFor(() => expect(screen.queryByText(copy.title)).toBeNull());
    expect(JSON.parse(String(fetchMock.mock.calls[0][1].body))).toEqual({ version: LEGAL_ACCEPTANCE_VERSION });
  });

  it('se il salvataggio non riesce lo dice e resta aperta', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 500 })));
    render(<LegalAcceptance />);
    fireEvent.click(await screen.findByRole('button', { name: copy.accept }));
    expect((await screen.findByRole('alert')).textContent).toBe(copy.failed);
    expect(screen.getByText(copy.title)).toBeTruthy();
  });

  it('non compare a chi ha accettato, né se il controllo non riesce', async () => {
    for (const answer of [{ data: { version: 'x' }, error: null }, { data: null, error: { message: 'x' } }]) {
      found = answer;
      render(<LegalAcceptance />);
      await settle();
      expect(screen.queryByText(copy.title)).toBeNull();
      cleanup();
    }
  });

  it('non interrompe chi sta raccontando', async () => {
    const Working = () => {
      useWorkInProgress(true);
      return null;
    };
    const view = render(<><Working /><LegalAcceptance /></>);
    await settle();
    expect(screen.queryByText(copy.title)).toBeNull();
    view.rerender(<><LegalAcceptance /></>);
    expect(await screen.findByText(copy.title)).toBeTruthy();
  });

  it('senza accettare si possono leggere i testi, scaricare la biografia ed eliminare l’account', () => {
    for (const p of ['/privacy-policy', '/terms-of-service', '/settings', '/biography/x/view', '/onboarding', '/login'])
      expect(acceptanceCanWait(p), p).toBe(true);
    for (const p of ['/dashboard', '/biography/x/edit', '/biography/x/tell']) expect(acceptanceCanWait(p), p).toBe(false);
  });
});
