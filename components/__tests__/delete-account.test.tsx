/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';

const m = vi.hoisted(() => ({
  signOut: vi.fn(),
  deleteAccount: vi.fn(),
  deleteAllRecordings: vi.fn(),
  clearStoryDraft: vi.fn(),
  toastError: vi.fn(),
}));
const user = { id: 'u1' };
vi.mock('@/lib/auth-context', () => ({ useAuth: () => ({ user, signOut: m.signOut }) }));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ language: 'it', t: translations.it }) }));
vi.mock('@/lib/biographies', () => ({ deleteAccount: m.deleteAccount }));
vi.mock('@/lib/biography-limits', () => ({ getUserBiographyCount: async () => 1 }));
vi.mock('@/lib/echo/recording-store', () => ({ deleteAllRecordings: m.deleteAllRecordings }));
vi.mock('@/lib/story/draft', () => ({ clearStoryDraft: m.clearStoryDraft }));
vi.mock('@/lib/supabase', () => ({
  supabase: { from: () => ({ select: () => ({ eq: async () => ({ data: [{ id: 'b1' }, { id: 'b2' }] }) }) }) },
}));
vi.mock('sonner', () => ({ toast: { error: m.toastError } }));
vi.mock('@/components/settings/delete-account-dialog', () => ({
  DeleteAccountDialog: ({ onConfirm }: { onConfirm: () => void }) => <button onClick={onConfirm}>elimina</button>,
}));

import { DeleteAccount } from '@/components/settings/DeleteAccount';

beforeEach(() => {
  Object.values(m).forEach((fn) => fn.mockReset());
  m.deleteAllRecordings.mockResolvedValue(undefined);
});
afterEach(cleanup);
const confirm = () => {
  render(<DeleteAccount />);
  fireEvent.click(screen.getByText('elimina'));
};

describe('DeleteAccount', () => {
  it('a eliminazione avvenuta non resta nulla sul dispositivo e si esce', async () => {
    m.deleteAccount.mockResolvedValue({ error: null });
    confirm();
    await waitFor(() => expect(m.signOut).toHaveBeenCalledWith({ redirectToLogin: true }));
    // Solo le sue: la bozza di chi usa lo stesso dispositivo resta.
    expect(m.clearStoryDraft.mock.calls).toEqual([['b1'], ['b2']]);
    expect(m.deleteAllRecordings).toHaveBeenCalledWith('u1');
  });

  it('se non riesce, avvisa e non tocca ciò che è sul dispositivo', async () => {
    m.deleteAccount.mockResolvedValue({ error: 'delete_failed' });
    confirm();
    await waitFor(() => expect(m.toastError).toHaveBeenCalled());
    expect(m.clearStoryDraft).not.toHaveBeenCalled();
    expect(m.deleteAllRecordings).not.toHaveBeenCalled();
    expect(m.signOut).not.toHaveBeenCalled();
  });
});
