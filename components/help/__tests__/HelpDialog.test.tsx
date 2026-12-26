/** @vitest-environment jsdom */
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { HelpDialog } from '@/components/help/HelpDialog';
import { translations } from '@/lib/i18n/translations';
import { OPEN_ECHO_PANEL_EVENT } from '@/lib/onboarding/tour-mobile';

const copy = translations.it.helpDialog;
const push = vi.fn();
const state = vi.hoisted(() => ({
  auth: { user: { id: 'u1' }, role: 'user', accountStatus: 'active' },
  ai: true,
  status: 'draft' as string | null,
  reads: 0,
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ language: 'it', t: translations.it }) }));
vi.mock('@/lib/auth-context', () => ({ useAuth: () => state.auth }));
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: (table: string) => {
      const query = {
        select: () => query,
        eq: () => query,
        is: () => query,
        order: () => query,
        limit: () => query,
        maybeSingle: async () => {
          state.reads += 1;
          if (table === 'profiles') return { data: { ai_features_enabled: state.ai } };
          return { data: state.status && { status: state.status } };
        },
      };
      return query;
    },
  },
}));

function Host({ panel = false }: { panel?: boolean }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      {panel && (
        <div data-tour-id="echo-panel">
          <textarea data-tour-id="echo-input" aria-label="Echo" />
        </div>
      )}
      <HelpDialog open={open} onOpenChange={setOpen} isAuthenticated />
    </>
  );
}

const askEcho = async () => fireEvent.click(await screen.findByRole('button', { name: copy.askEcho }));

/** Aspetta che le due letture siano finite, così un pulsante in ritardo si vedrebbe. */
const expectNoButton = async () => {
  await act(async () => {
    await new Promise((done) => setTimeout(done, 0));
  });
  expect(state.reads).toBe(2);
  expect(screen.queryByRole('button', { name: copy.askEcho })).toBeNull();
};

describe('«Chiedi a Echo» nella finestra Aiuto', () => {
  beforeEach(() => {
    state.auth = { user: { id: 'u1' }, role: 'user', accountStatus: 'active' };
    state.ai = true;
    state.status = 'draft';
    state.reads = 0;
    push.mockClear();
    Element.prototype.scrollIntoView = vi.fn();
  });
  afterEach(cleanup);

  it('nell’editor apre il pannello e porta il cursore nel campo di Echo', async () => {
    const opened = vi.fn();
    window.addEventListener(OPEN_ECHO_PANEL_EVENT, opened);
    render(<Host panel />);
    await askEcho();
    expect(opened).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Echo')));
    expect(push).not.toHaveBeenCalled();
    window.removeEventListener(OPEN_ECHO_PANEL_EVENT, opened);
  });

  it('fuori dall’editor apre l’ultima biografia', async () => {
    render(<Host />);
    await askEcho();
    expect(push).toHaveBeenCalledWith('/workspace');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('non compare se le funzioni IA sono spente', async () => {
    state.ai = false;
    render(<Host panel />);
    await expectNoButton();
  });

  it.each(['final_version', 'pdf_draft', 'locked_pending_screening', 'under_review', 'published', 'removed'])(
    'non compare se l’ultima biografia è «%s»: il suo editor non ha Echo',
    async (status) => {
      state.status = status;
      render(<Host />);
      await expectNoButton();
    }
  );

  it('non compare a chi non ha ancora una biografia', async () => {
    state.status = null;
    render(<Host />);
    await expectNoButton();
  });

  it('non compare a chi è in lista d’attesa', () => {
    state.auth = { ...state.auth, accountStatus: 'waitlist' };
    render(<Host />);
    expect(screen.queryByRole('button', { name: copy.askEcho })).toBeNull();
    expect(state.reads).toBe(0);
  });
});
