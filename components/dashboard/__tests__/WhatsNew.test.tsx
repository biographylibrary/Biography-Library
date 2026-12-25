/** @vitest-environment jsdom */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { WhatsNew } from '@/components/dashboard/WhatsNew';
import { NEWS } from '@/lib/whats-new';
import { translations } from '@/lib/i18n/translations';

vi.mock('@/lib/i18n/i18n-context', async () => {
  const { translations: all } = await import('@/lib/i18n/translations');
  return { useTranslation: () => ({ t: all.it, language: 'it' }) };
});

const w = translations.it.whatsNew;
const titles = () => screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);

beforeEach(() => localStorage.clear());
afterEach(cleanup);

it('mostra solo l’ultima novità e le altre a richiesta', () => {
  render(<WhatsNew userId="u" registeredAt="2020-01-01T00:00:00Z" />);
  expect(titles()).toEqual([NEWS[0].text.it.title]);
  fireEvent.click(screen.getByRole('button', { name: w.older }));
  expect(titles()).toEqual(NEWS.map((news) => news.text.it.title));
  expect(screen.queryByRole('button', { name: w.older })).toBeNull();
});
it('«Ho capito» le chiude tutte, anche senza averle aperte', () => {
  render(<WhatsNew userId="u" registeredAt="2020-01-01T00:00:00Z" />);
  fireEvent.click(screen.getByRole('button', { name: w.close }));
  cleanup();
  render(<WhatsNew userId="u" registeredAt="2020-01-01T00:00:00Z" />);
  expect(screen.queryByRole('heading')).toBeNull();
});
it('con una sola novità non c’è il pulsante delle precedenti', () => {
  render(<WhatsNew userId="u" registeredAt={new Date(Date.parse(NEWS[0].at) - 1000).toISOString()} />);
  expect(titles()).toHaveLength(1);
  expect(screen.queryByRole('button', { name: w.older })).toBeNull();
});
