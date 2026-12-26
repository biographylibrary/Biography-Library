import { describe, expect, it } from 'vitest';
import { buildOnboardingUpdates } from '@/lib/onboarding/build-updates';
import type { OnboardingPatchBody, OnboardingProfileState } from '@/lib/onboarding/types';

const NOW = '2026-12-26T10:00:00.000Z';
const state = {
  onboarding_phase: 'wizard',
  onboarding_wizard_step: 'biography_type',
  legal_declaration_type: 'autobiography',
  legal_declaration_accepted_at: '2026-09-01T10:00:00.000Z',
} as OnboardingProfileState;

const updates = (body: OnboardingPatchBody) => {
  const built = buildOnboardingUpdates(state, body, NOW);
  return built.ok ? built.updates : null;
};

describe('dichiarazione legale e tipo di biografia', () => {
  it('chi passa a un memorial deve dichiarare di nuovo', () => {
    expect(updates({ action: 'advance_wizard', wizardStep: 'biography_type', biographyType: 'memorial' })).toMatchObject({
      legal_declaration_type: 'memorial',
      legal_declaration_accepted_at: null,
    });
    expect(updates({ biographyType: 'memorial' })).toMatchObject({ legal_declaration_accepted_at: null });
  });

  it('confermare lo stesso tipo non tocca la dichiarazione già resa', () => {
    const same = updates({ action: 'advance_wizard', wizardStep: 'biography_type', biographyType: 'autobiography' });
    expect(same).not.toHaveProperty('legal_declaration_accepted_at');
  });

  it('il passo legale registra la dichiarazione, con la data del server', () => {
    expect(updates({ action: 'advance_wizard', wizardStep: 'legal', biographyType: 'memorial' })).toMatchObject({
      legal_declaration_type: 'memorial',
      legal_declaration_accepted_at: NOW,
    });
  });
});
