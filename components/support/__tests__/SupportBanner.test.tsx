/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SupportBanner, supportBannerAllowed } from '@/components/support/SupportBanner';
import { translations } from '@/lib/i18n/translations';

const copy = translations.it.supportBanner;
let path = '/dashboard';
let live = true;
let profile: { data: unknown; error: unknown };
vi.mock('next/navigation', () => ({ usePathname: () => path }));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ t: translations.it }) }));
const auth = { user: { id: 'u' }, accountStatus: 'active' };
vi.mock('@/lib/auth-context', () => ({ useAuth: () => auth }));
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: () => {
      const q = { select: () => q, eq: () => q, maybeSingle: async () => profile };
      return q;
    },
  },
}));

const show = async () => {
  const view = render(<SupportBanner />);
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  return view;
};

describe('invito a sostenere', () => {
  beforeEach(() => {
    sessionStorage.clear();
    path = '/dashboard';
    live = true;
    profile = { data: { supporter_since: null }, error: null };
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ live }) })));
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('compare, si chiude e torna alla sessione successiva', async () => {
    const view = await show();
    fireEvent.click(screen.getByRole('button', { name: copy.close }));
    expect(screen.queryByText(copy.text)).toBeNull();
    view.unmount();
    await show();
    expect(screen.queryByText(copy.text)).toBeNull();
    cleanup();
    sessionStorage.clear();
    await show();
    expect(screen.getByText(copy.text)).toBeTruthy();
  });

  it('torna anche riaprendo l’app dopo mezz’ora, non dopo un attimo', async () => {
    await show();
    fireEvent.click(screen.getByRole('button', { name: copy.close }));
    const clock = vi.spyOn(Date, 'now');
    const leaveFor = (minutes: number) => {
      const state = vi.spyOn(document, 'visibilityState', 'get');
      clock.mockReturnValue(1_000_000);
      state.mockReturnValue('hidden');
      fireEvent(document, new Event('visibilitychange'));
      clock.mockReturnValue(1_000_000 + minutes * 60_000);
      state.mockReturnValue('visible');
      fireEvent(document, new Event('visibilitychange'));
    };
    leaveFor(5);
    expect(screen.queryByText(copy.text)).toBeNull();
    leaveFor(31);
    expect(screen.getByText(copy.text)).toBeTruthy();
    vi.restoreAllMocks();
  });

  it.each([
    ['la pagina è spenta', () => { live = false; }],
    ['la persona sostiene già', () => { profile = { data: { supporter_since: '2027-01-01' }, error: null }; }],
    ['non si sa se sostiene', () => { profile = { data: null, error: { message: 'x' } }; }],
    ['si sta scrivendo', () => { path = '/biography/b/edit'; }],
  ])('non compare se %s', async (_name, prepare) => {
    prepare();
    await show();
    expect(screen.queryByText(copy.text)).toBeNull();
  });

  it('mai dove si scrive, si racconta o si entra', () => {
    for (const p of ['/', '/biography/x/edit', '/biography/x/tell', '/support-us', '/login', '/onboarding', '/admin/users'])
      expect(supportBannerAllowed(p), p).toBe(false);
    for (const p of ['/dashboard', '/settings', '/biographies', '/biography/x/view'])
      expect(supportBannerAllowed(p), p).toBe(true);
  });
});
