/** @vitest-environment jsdom */
import React from 'react';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';

const t = translations.it;
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ t, language: 'it' }) }));
vi.mock('@/lib/supabase', () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: { access_token: 'jwt' } } }) } },
}));

import { ReportBiographyModal } from '@/components/editor/ReportBiographyModal';

// Ciò che l'elenco a discesa usa e jsdom non ha.
beforeAll(() => {
  Object.assign(HTMLElement.prototype, {
    hasPointerCapture: () => false,
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
    scrollIntoView: () => undefined,
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('senza rete la finestra lo dice e permette di riprovare', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
  const onSuccess = vi.fn();
  render(<ReportBiographyModal biographyId="b1" open onOpenChange={vi.fn()} onSuccess={onSuccess} />);
  fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' });
  fireEvent.click(await screen.findByRole('option', { name: t.view.reportTypeDefamation }));
  fireEvent.click(await screen.findByRole('button', { name: t.view.reportSubmit }));
  expect((await screen.findByRole('alert')).textContent).toBe(t.view.reportError);
  await waitFor(() => expect((screen.getByRole('button', { name: t.view.reportSubmit }) as HTMLButtonElement).disabled).toBe(false));
  expect(onSuccess).not.toHaveBeenCalled();
});
