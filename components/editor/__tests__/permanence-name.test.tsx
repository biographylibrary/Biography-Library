/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { PermanencePanel } from '@/components/editor/permanence/PermanencePanel';
import { translations } from '@/lib/i18n/translations';

const db = vi.hoisted(() => ({ stored: null as string | null, updates: [] as Record<string, unknown>[] }));

vi.mock('@/lib/i18n/i18n-context', async () => {
  const { translations: all } = await import('@/lib/i18n/translations');
  return { useTranslation: () => ({ t: all.it, language: 'it' }) };
});
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({
        eq: () => {
          const rows = Promise.resolve({ data: [], error: null });
          return Object.assign(rows, {
            in: () => rows,
            maybeSingle: async () => ({ data: { name_as_written: db.stored }, error: null }),
          });
        },
      }),
      update: (fields: Record<string, unknown>) => {
        if (table === 'biographies') db.updates.push(fields);
        return { eq: async () => ({ error: null }) };
      },
    }),
  },
}));

const p = translations.it.permanence;
const open = async (type: 'autobiography' | 'memorial', defaultName: string, onNameSaved?: (name: string) => void) => {
  render(
    <PermanencePanel
      biographyId="b1"
      defaultName={defaultName}
      recordLanguageTag="it"
      recordScript="Latn"
      isAutobiography={type === 'autobiography'}
      onNameSaved={onNameSaved}
    />
  );
  return (await screen.findAllByRole('textbox'))[0] as HTMLInputElement;
};
const save = async () => {
  fireEvent.click(screen.getByRole('button', { name: p.save }));
  await waitFor(() => expect(db.updates).toHaveLength(1));
  return db.updates[0].name_as_written;
};

describe('«I miei dati»: il nome', () => {
  beforeEach(() => {
    db.stored = null;
    db.updates = [];
  });
  afterEach(cleanup);

  it('propone il nome dell’autore e, se non cambia, non lo fissa', async () => {
    expect((await open('autobiography', 'Elena Rossi')).value).toBe('Elena Rossi');
    expect(await save()).toBeNull();
  });
  it('conserva un nome scritto diverso e lo ritrova alla riapertura', async () => {
    fireEvent.change(await open('autobiography', 'Elena Rossi'), { target: { value: 'Rossi Elena' } });
    expect(await save()).toBe('Rossi Elena');
    cleanup();
    db.stored = 'Rossi Elena';
    expect((await open('autobiography', 'Elena Rossi')).value).toBe('Rossi Elena');
  });
  it('in un memorial il nome resta il titolo', async () => {
    const saved = vi.fn();
    fireEvent.change(await open('memorial', 'Gino', saved), { target: { value: 'Gino Bianchi' } });
    expect(await save()).toBeNull();
    await waitFor(() => expect(saved).toHaveBeenCalledWith('Gino Bianchi'));
  });
  it('l’editor non copia il titolo nel nome, né il nome nel titolo di un’autobiografia', () => {
    const page = readFileSync('app/biography/[id]/edit/page.tsx', 'utf8');
    expect(page).not.toMatch(/name_as_written/);
    expect(page).toMatch(/defaultName=\{biographyType === 'memorial' \? title : authorName\}/);
    expect(page).toMatch(/onNameSaved=\{\s*biographyType === 'memorial'\s*\?/);
  });
});
