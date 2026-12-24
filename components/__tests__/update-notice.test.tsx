// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { translations } from '@/lib/i18n/translations';
import { useWorkInProgress } from '@/lib/work-in-progress';

const state = vi.hoisted(() => ({ server: null as string | null, path: '/dashboard' }));
vi.mock('@/lib/app-version', async (original) => {
  const real = await original<typeof import('@/lib/app-version')>();
  return {
    ...real,
    fetchServerVersion: async () => state.server,
    isNewerVersion: (v: string | null) => real.isNewerVersion(v, '2026.12.24-0041'),
  };
});
vi.mock('next/navigation', () => ({ usePathname: () => state.path }));
vi.mock('@/lib/i18n/i18n-context', () => ({
  useTranslation: () => ({ t: translations.it, language: 'it' }),
}));

import { UpdateNotice } from '@/components/update-notice';

const copy = translations.it.appVersion;
function Page({ busy = false }: { busy?: boolean }) {
  useWorkInProgress(busy);
  return <UpdateNotice />;
}
const show = async (busy = false) => {
  const view = render(<Page busy={busy} />);
  await act(async () => {});
  return view;
};

beforeEach(() => {
  state.server = '2026.12.25-0800';
  state.path = '/dashboard';
});
afterEach(cleanup);

describe('avviso di aggiornamento', () => {
  it('appare quando l’app aperta è rimasta indietro', async () => {
    await show();
    expect(screen.getByText(copy.ready)).toBeTruthy();
    expect(screen.getByRole('button', { name: copy.update })).toBeTruthy();
  });

  it('non appare se la versione è la stessa o non si conosce', async () => {
    state.server = '2026.12.24-0041';
    await show();
    expect(screen.queryByText(copy.ready)).toBeNull();
    cleanup();
    state.server = null;
    await show();
    expect(screen.queryByText(copy.ready)).toBeNull();
  });

  it('aspetta la fine del lavoro in corso, poi appare', async () => {
    const view = await show(true);
    expect(screen.queryByText(copy.ready)).toBeNull();
    view.rerender(<Page busy={false} />);
    expect(screen.getByText(copy.ready)).toBeTruthy();
    view.rerender(<Page busy />);
    expect(screen.queryByText(copy.ready)).toBeNull();
  });

  it('non interrompe la procedura iniziale', async () => {
    state.path = '/onboarding';
    await show();
    expect(screen.queryByText(copy.ready)).toBeNull();
  });

  it('si può rimandare', async () => {
    await show();
    await userEvent.click(screen.getByRole('button', { name: copy.later }));
    expect(screen.queryByText(copy.ready)).toBeNull();
  });
});
