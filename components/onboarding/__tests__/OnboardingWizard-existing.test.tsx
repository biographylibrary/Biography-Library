/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';

const replace = vi.fn();
const patch = vi.fn();
const fetchBiographies = vi.fn();
const createBiography = vi.fn();
const onboardingState = {
  onboarding_phase: 'wizard',
  onboarding_wizard_step: 'path',
  legal_declaration_type: 'autobiography',
};
const toast = vi.hoisted(() => ({ error: vi.fn(), info: vi.fn() }));
vi.mock('sonner', () => ({ toast }));
const user = { id: 'u1', email: 'prova@example.org', user_metadata: { name: 'Prova' } };

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));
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
  DECLARATION_REQUIRED_ERROR: 'declaration_required',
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
    onboardingState.onboarding_wizard_step = 'path';
    toast.error.mockReset();
    replace.mockReset();
    createBiography.mockReset().mockResolvedValue({ data: { id: 'nuova' }, error: null });
    patch.mockReset().mockResolvedValue({ data: null, error: null });
  });
  afterEach(cleanup);

  it('con una biografia già presente apre quella, senza tornare al pannello', async () => {
    fetchBiographies.mockResolvedValue({ data: [{ id: 'esistente' }], error: null });
    await pressStart();
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/biography/esistente/edit?tour=1'));
    expect(patch).toHaveBeenCalledWith(expect.objectContaining({ action: 'complete_wizard' }));
    expect(sessionStorage.getItem('bl_onboarding_wizard_draft')).toBeNull();
    expect(createBiography).not.toHaveBeenCalled();
  });

  it('senza biografie ne crea una', async () => {
    fetchBiographies.mockResolvedValue({ data: [], error: null });
    await pressStart();
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/biography/nuova/edit?tour=1'));
  });

  it('senza la dichiarazione giusta torna al passo che la chiede, e non mostra codici', async () => {
    fetchBiographies.mockResolvedValue({ data: [], error: null });
    createBiography.mockResolvedValue({ data: null, error: 'declaration_required' });
    await pressStart();
    await screen.findByText(translations.it.declaration.title);
    expect(toast.error).toHaveBeenCalledWith(translations.it.onboardingWizard.declarationRequired);
    expect(replace).not.toHaveBeenCalled();
  });

  it('se non si sa se una biografia c’è già, non ne crea un’altra', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fetchBiographies.mockResolvedValue({ data: null, error: 'dettaglio tecnico' });
    await pressStart();
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(translations.it.biography.failedToCreate));
    expect(createBiography).not.toHaveBeenCalled();
  });
});

describe('primo passo della guida', () => {
  beforeEach(() => {
    onboardingState.onboarding_wizard_step = 'biography_type';
    toast.error.mockReset();
    patch.mockReset().mockResolvedValue({ data: null, error: null });
  });
  afterEach(cleanup);

  it('le scelte sono pulsanti che dicono quale è attiva', async () => {
    render(<OnboardingWizard />);
    const memorial = screen.getByRole('button', { name: new RegExp(translations.it.biographyType.deceased) });
    expect(memorial.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(memorial);
    expect(memorial.getAttribute('aria-pressed')).toBe('true');
  });

  it('se il server non registra il passo, si resta dove si è con un avviso', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    patch.mockResolvedValue({ data: null, error: 'update_failed' });
    render(<OnboardingWizard />);
    fireEvent.click(screen.getByRole('button', { name: translations.it.writingModeOnboarding.continueButton }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(translations.it.toast.requestFailed));
    expect(screen.getByText(translations.it.biographyType.title)).toBeTruthy();
    expect(screen.queryByText(translations.it.declaration.title)).toBeNull();
  });
});
