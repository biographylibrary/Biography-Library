import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  row: null as { moderator_notes: Record<string, unknown> | null } | null,
  written: [] as Record<string, unknown>[],
}));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: h.row, error: null }) }) }),
      update: (patch: Record<string, unknown>) => ({
        eq: async () => {
          h.written.push(patch);
          return { error: null };
        },
      }),
    }),
  },
}));

import { saveModeratorNotes } from '@/lib/moderation/moderation-actions';

describe('note interne dello staff', () => {
  beforeEach(() => {
    h.written = [];
  });

  it('non cancellano il motivo e i passaggi scritti all\'autore', async () => {
    const rejectedPassages = [{ section_key: 'infanzia', ai_reason: 'Dati di un minore' }];
    h.row = { moderator_notes: { note: 'Togli il cognome', rejectedPassages, text: 'vecchia' } };
    expect(await saveModeratorNotes('r1', 'nuova')).toEqual({ error: null });
    expect(h.written).toEqual([
      { moderator_notes: { note: 'Togli il cognome', rejectedPassages, text: 'nuova' } },
    ]);
  });

  it('se la segnalazione non si legge, non scrive nulla', async () => {
    h.row = null;
    expect((await saveModeratorNotes('r1', 'nuova')).error).toBeTruthy();
    expect(h.written).toEqual([]);
  });
});
