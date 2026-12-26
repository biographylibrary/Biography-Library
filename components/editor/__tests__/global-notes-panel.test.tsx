/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GlobalNotesPanel } from '@/components/editor/GlobalNotesPanel';
import { translations } from '@/lib/i18n/translations';

const t = translations.it;
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ language: 'it', t: translations.it }) }));
const toast = vi.hoisted(() => ({ error: vi.fn() }));
vi.mock('sonner', () => ({ toast }));

const db = vi.hoisted(() => ({ rows: {} as Record<string, unknown[] | null>, writeError: null as unknown }));
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: (table: string) => {
      const read = {
        select: () => read,
        eq: () => read,
        order: async () => ({ data: db.rows[table], error: db.rows[table] ? null : { message: 'offline' } }),
        insert: async () => ({ error: db.writeError }),
      };
      return read;
    },
  },
}));

const note = { id: 'n1', content: 'Chiedere alla zia', created_at: '2026-01-01', updated_at: '2026-01-01' };
const todo = (id: string, is_completed: boolean) => ({
  id, is_completed, description: id, priority: 'medium', due_date: null, created_at: '2026-01-01',
});
const onCountsChange = vi.fn();
const panel = (open: boolean) => (
  <GlobalNotesPanel biographyId="b1" open={open} onOpenChange={() => {}} onCountsChange={onCountsChange} />
);

beforeEach(() => {
  vi.clearAllMocks();
  db.rows = { section_notes: [note], section_todos: [todo('a', false), todo('b', true)] };
  db.writeError = null;
});
afterEach(cleanup);

describe('note e promemoria', () => {
  it('conta già a finestra chiusa, senza passare da zero', async () => {
    render(panel(false));
    await waitFor(() => expect(onCountsChange).toHaveBeenCalledWith(1, 1));
    expect(onCountsChange).not.toHaveBeenCalledWith(0, 0);
  });

  it('se la lettura non riesce lo dice, invece di «nessuna nota»', async () => {
    db.rows = { section_notes: null, section_todos: null };
    render(panel(true));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(t.toast.requestFailed));
    expect(screen.queryByText(t.notesAndTodos.noNotes)).toBeNull();
    expect(onCountsChange).not.toHaveBeenCalled();
  });

  it('una nota non salvata resta nel campo', async () => {
    db.writeError = { message: 'offline' };
    render(panel(true));
    await screen.findByText(note.content);
    const field = screen.getByPlaceholderText(t.notesAndTodos.addNotePlaceholder) as HTMLTextAreaElement;
    fireEvent.change(field, { target: { value: 'Data del matrimonio' } });
    fireEvent.click(screen.getByText(t.notesAndTodos.addNote));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(t.toast.requestFailed));
    expect(field.value).toBe('Data del matrimonio');
  });
});
