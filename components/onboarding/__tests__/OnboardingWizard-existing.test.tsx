/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';

const push = vi.fn();
const patch = vi.fn();
const fetchBiographies = vi.fn();
const createBiography = vi.fn();
const onboardingState = {
  onboarding_phase: 'wizard',
  onboarding_wizard_step: 'path',
  legal_declaration_type: 'autobiography',
};
const user = { id: 'u1', email: 'prova@example.org', user_metadata: { name: 'Prova' } };

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/lib/auth-context', () => ({ useAuth: () => ({ user }) }));
vi.mock('@/lib/i18n/i18n-context', () => ({
  useTranslation: () => ({ language: 'it', t: translations.it }),
}));
vi.mock('@/components/onboarding/OnboardingGateProvider', () => ({
  useOnboardingGate: () => ({ onboardingState, refreshOnboarding: vi.fn() }),
}));
vi.mock('@/lib/onboarding/onboarding-client', () => ({
  patchOnboarding: (...a: unknown[]) => patch(...a),
}));
vi.mock('@/lib/biographies', () => ({
  ONE_BIOGRAPHY_PER_USER_ERROR: 'one',
  fetchBiographies: (...a: unknown[]) => fetchBiographies(...a),
  createBiography: (...a: unknown[]) => createBiography(...a),
}));
vi.mock('@/components/editor/TextLanguageField', () => ({ TextLanguageField: () => null }));
vi.mock('@/components/editor/LicenseChoiceDialog', () => ({ LicenseChoiceDialog: () => null }));

import { OnboardingWizard } from '@/components/onboarding/OnboardingWizard';

async function pressStart() {
  render(<OnboardingWizard />);
  fireEvent.change(
    await screen.findByPlaceholderText(translations.it.biography.titlePlaceholder),
    { target: { value: 'La mia storia' } }
  );
  fireEvent.click(screen.getByRole('button', { name: translations.it.onboardingWizard.startTour }));
}

describe('ultimo passo della guida', () => {
  beforeEach(() => {
    sessionStorage.clear();
    push.mockReset();
    createBiography.mockReset().mockResolvedValue({ data: { id: 'nuova' }, error: null });
    patch.mockReset().mockResolvedValue({ data: null, error: null });
  });
  afterEach(cleanup);

  it('con una biografia già presente apre quella, senza tornare al pannello', async () => {
    fetchBiographies.mockResolvedValue({ data: [{ id: 'esistente' }], error: null });
    await pressStart();
    await waitFor(() => expect(push).toHaveBeenCalledWith('/biography/esistente/edit?tour=1'));
    expect(patch).toHaveBeenCalledWith({ action: 'complete_wizard' });
    expect(createBiography).not.toHaveBeenCalled();
  });

  it('senza biografie ne crea una', async () => {
    fetchBiographies.mockResolvedValue({ data: [], error: null });
    await pressStart();
    await waitFor(() => expect(push).toHaveBeenCalledWith('/biography/nuova/edit?tour=1'));
  });
});
