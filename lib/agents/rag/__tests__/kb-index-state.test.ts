import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

vi.mock('@/lib/help/manual-meta.generated', () => ({
  MANUAL_META: {
    version: '1.13',
    date: '2026-10-15',
    hash: 'abc123',
    languages: { en: { version: '1.13', date: '2026-10-15', hash: 'abc123' } },
  },
}));

import {
  buildKbContentHash,
  isKbIndexCurrent,
  tryAcquireKbReseedLock,
  getKbIndexDrift,
  markKbIndexed,
  releaseKbReseedLock,
  KB_RESEED_LOCK_TTL_MS,
} from '@/lib/agents/rag/kb-index-state';

let db: FakeDb;

beforeEach(() => {
  db = createFakeDb({ kb_index_state: [] });
});

describe('kb_index_state lock', () => {
  it('il TTL del lock non supera dieci minuti (prova di rottura se allungato o tolto)', () => {
    // Se KB_RESEED_LOCK_TTL_MS diventa enorme (o Infinity), la prova «dopo TTL»
    // resta verde perché aspetta quel valore. Questo assert deve diventare rosso.
    expect(Number.isFinite(KB_RESEED_LOCK_TTL_MS)).toBe(true);
    expect(KB_RESEED_LOCK_TTL_MS).toBe(10 * 60 * 1000);
    expect(KB_RESEED_LOCK_TTL_MS).toBeLessThanOrEqual(10 * 60 * 1000);
    expect(KB_RESEED_LOCK_TTL_MS).toBeGreaterThan(0);
  });

  it('acquisisce il lock se assente', async () => {
    expect(await tryAcquireKbReseedLock(db.client)).toBe(true);
    expect(db.tables.kb_index_state[0].reseed_locked_until).toBeTruthy();
  });

  it('rifiuta un secondo lock finché non scade', async () => {
    const now = new Date('2026-10-15T12:00:00Z');
    expect(await tryAcquireKbReseedLock(db.client, now)).toBe(true);
    expect(await tryAcquireKbReseedLock(db.client, now)).toBe(false);
  });

  it('dopo TTL scaduto il lock si può riprendere', async () => {
    const t0 = new Date('2026-10-15T12:00:00Z');
    expect(await tryAcquireKbReseedLock(db.client, t0)).toBe(true);
    const afterTtl = new Date(t0.getTime() + KB_RESEED_LOCK_TTL_MS + 1000);
    expect(await tryAcquireKbReseedLock(db.client, afterTtl)).toBe(true);
  });

  it('di due processi che leggono lo stesso stato ne passa uno solo', async () => {
    const now = new Date('2026-10-15T12:00:00Z');
    db = createFakeDb({
      kb_index_state: [{ locale: 'en', version: 'x', content_hash: 'x', reseed_locked_until: null }],
    });
    const both = () =>
      Promise.all([tryAcquireKbReseedLock(db.client, now), tryAcquireKbReseedLock(db.client, now)]);
    expect((await both()).filter(Boolean)).toHaveLength(1);
    // Lo stesso con un blocco scaduto, lasciato da un aggiornamento fallito.
    db.tables.kb_index_state[0].reseed_locked_until = '2026-10-15T11:00:00.000Z';
    expect((await both()).filter(Boolean)).toHaveLength(1);
  });

  it('basta una lingua non aggiornata perché la guida risulti da aggiornare', async () => {
    await markKbIndexed(db.client, ['en', 'fr', 'de']);
    expect((await getKbIndexDrift(db.client)).drifted).toBe(true);
    await markKbIndexed(db.client, ['it']);
    expect(await getKbIndexDrift(db.client)).toMatchObject({ drifted: false, indexedVersion: '1.13' });
  });

  it('a fine aggiornamento lo stato è quello nuovo e il blocco è tolto', async () => {
    await tryAcquireKbReseedLock(db.client);
    await markKbIndexed(db.client, ['en']);
    await releaseKbReseedLock(db.client);
    const row = db.tables.kb_index_state[0];
    expect(row.reseed_locked_until).toBeNull();
    expect(row.content_hash).toBe(buildKbContentHash());
    // L'impronta comprende il modo di tagliare e cercare: cambiandolo, l'indice si rifà da solo.
    expect(row.content_hash).toMatch(/^abc123\.r\d+$/);
    expect(isKbIndexCurrent(row as never)).toBe(true);
  });
});
