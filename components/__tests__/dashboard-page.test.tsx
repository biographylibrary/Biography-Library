// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';

const auth = vi.hoisted(() => ({
  user: { id: 'u1', email: 'ada@example.org', email_confirmed_at: '2026-01-01', created_at: '2026-01-01' },
  loading: false,
}));
vi.mock('@/lib/auth-context', () => ({ useAuth: () => auth }));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ language: 'it', t: translations.it }) }));
const { push, refreshOnboarding, patchOnboarding, toastError, fetchBiographies } = vi.hoisted(() => ({
  push: vi.fn(),
  refreshOnboarding: vi.fn(async () => {}),
  patchOnboarding: vi.fn(),
  toastError: vi.fn(),
  fetchBiographies: vi.fn(),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('sonner', () => ({ toast: { error: toastError, success: vi.fn() } }));
vi.mock('@/lib/onboarding/onboarding-client', () => ({ patchOnboarding }));
vi.mock('@/components/onboarding/OnboardingGateProvider', () => ({ useOnboardingGate: () => ({ refreshOnboarding }) }));
vi.mock('@/components/dashboard/WhatsNew', () => ({ WhatsNew: () => null }));
vi.mock('@/components/dashboard/MainBiographyCard', () => ({
  MainBiographyCard: ({ onCreateClick }: { onCreateClick?: () => void }) => <button onClick={onCreateClick}>crea</button>,
}));
vi.mock('@/lib/client/resend-confirmation', () => ({}));
vi.mock('@/lib/biographies', () => ({
  fetchBiographies,
}));

import DashboardPage from '@/app/dashboard/page';

describe('Home', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it('annuncia l’attesa e poi spiega l’errore nella lingua scelta', async () => {
    fetchBiographies.mockResolvedValue({ data: null, error: 'permission denied for table biographies' });
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<DashboardPage />);
    expect(screen.getByRole('status').textContent).toBe(translations.it.common.loading);
    expect((await screen.findByRole('alert')).textContent).toBe(translations.it.toast.requestFailed);
    expect(log.mock.calls[0]?.join(' ')).toContain('permission denied');
  });
  it('crea una biografia ripartendo dalla guida iniziale, e se non si può lo dice', async () => {
    fetchBiographies.mockResolvedValue({ data: [], error: null });
    patchOnboarding.mockResolvedValueOnce({ error: 'offline' }).mockResolvedValueOnce({ error: null });
    render(<DashboardPage />);
    (await screen.findByText('crea')).click();
    await waitFor(() => expect(toastError).toHaveBeenCalledWith(translations.it.toast.requestFailed));
    expect(push).not.toHaveBeenCalled();

    screen.getByText('crea').click();
    await waitFor(() => expect(push).toHaveBeenCalledWith('/onboarding'));
    expect(patchOnboarding).toHaveBeenLastCalledWith({ action: 'restart_intro' });
    expect(refreshOnboarding).toHaveBeenCalledTimes(1);
  });
});
