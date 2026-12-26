/** @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MainBiographyCard } from '@/components/dashboard/MainBiographyCard';
import { translations } from '@/lib/i18n/translations';
import type { Biography } from '@/lib/biographies';

const t = translations.it;
const from = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase', () => ({ supabase: { from } }));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ language: 'it', t: translations.it }) }));
vi.mock('@/lib/auth-context', () => ({ useAuth: () => ({ session: null }) }));
vi.mock('@/components/logo', () => ({ Logo: () => null }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

const bio = (extra: Partial<Biography> = {}) =>
  ({
    id: 'b1',
    title: 'La mia vita',
    status: 'draft',
    visibility: 'link-only',
    biography_mode: 'freeflow',
    content: {},
    ...extra,
  }) as Biography;

const show = (biography: Biography | null, onDeleteClick = vi.fn()) => {
  render(
    <MainBiographyCard biography={biography} userName="Ada" onDeleteClick={onDeleteClick} onChanged={vi.fn()} onCreateClick={vi.fn()} />
  );
  return onDeleteClick;
};

describe('scheda della biografia nella Home', () => {
  afterEach(cleanup);

  it('il cestino c’è anche per una vecchia bozza a sezioni mai aperta su questo dispositivo', () => {
    const onDeleteClick = show(bio({ biography_mode: 'sections' }));
    fireEvent.click(screen.getByRole('button', { name: t.deleteDialog.deleteBiographyLink }));
    expect(onDeleteClick).toHaveBeenCalledTimes(1);
  });

  it('mostra stato e visibilità senza interrogare il database', () => {
    show(bio({ status: 'revision_requested' }));
    expect(screen.getByText(`${t.dashboard.statusRevisionRequested}. ${t.dashboard.family}.`)).toBeTruthy();
    expect(from).not.toHaveBeenCalled();
  });

  it('senza biografia propone di iniziare', () => {
    show(null);
    expect(screen.getByRole('button', { name: t.dashboard.startWriting })).toBeTruthy();
    expect(screen.queryByRole('button', { name: t.deleteDialog.deleteBiographyLink })).toBeNull();
  });
});
