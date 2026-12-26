/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';

const router = { push: vi.fn(), replace: vi.fn() };
const user = { id: 'u1' };
const gate = { languageGateResolved: true, onboardingState: { onboarding_phase: 'tour' }, refreshOnboarding: vi.fn() };
const patch = vi.fn();
const fetchBiographies = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('@/lib/auth-context', () => ({ useAuth: () => ({ user, loading: false }) }));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ language: 'it', t: translations.it }) }));
vi.mock('@/components/onboarding/OnboardingGateProvider', () => ({ useOnboardingGate: () => gate }));
vi.mock('@/components/onboarding/OnboardingWizard', () => ({ OnboardingWizard: () => <p>guida</p> }));
vi.mock('@/lib/onboarding/onboarding-client', () => ({ patchOnboarding: (...a: unknown[]) => patch(...a) }));
vi.mock('@/lib/biographies', () => ({ fetchBiographies: (...a: unknown[]) => fetchBiographies(...a) }));

import OnboardingPage from '@/app/onboarding/page';

beforeEach(() => {
  router.replace.mockReset();
  patch.mockReset().mockResolvedValue({ data: null, error: null });
  fetchBiographies.mockReset().mockResolvedValue({ data: [], error: null });
  gate.onboardingState = { onboarding_phase: 'tour' };
});
afterEach(cleanup);

describe('/onboarding', () => {
  it('chi ha chiuso il giro non viene richiuso nella guida', async () => {
    gate.onboardingState = { onboarding_phase: 'skipped' };
    render(<OnboardingPage />);
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/dashboard'));
    expect(patch).not.toHaveBeenCalled();
    expect(screen.queryByText('guida')).toBeNull();
  });

  it('giro senza più biografia: riparte dalla prima domanda', async () => {
    render(<OnboardingPage />);
    await waitFor(() => expect(patch).toHaveBeenCalledWith({ action: 'restart_intro' }));
  });

  it('un errore di lettura non vale «nessuna biografia»: si può riprovare', async () => {
    fetchBiographies.mockResolvedValueOnce({ data: null, error: 'rete' });
    fetchBiographies.mockResolvedValueOnce({ data: [{ id: 'b1' }], error: null });
    render(<OnboardingPage />);
    fireEvent.click(await screen.findByRole('button', { name: translations.it.dashboard.tryAgain }));
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/biography/b1/edit?tour=1'));
    expect(patch).not.toHaveBeenCalled();
  });
});
