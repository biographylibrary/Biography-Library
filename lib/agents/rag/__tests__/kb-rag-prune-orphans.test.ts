import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

vi.mock('@/lib/agents/infomaniak-client', () => ({
  embed: vi.fn(async (texts: string[]) => texts.map(() => [0.1, 0.2])),
}));

vi.mock('@/lib/help/manual-meta.generated', () => ({
  MANUAL_META: {
    version: '9.9',
    date: '2026-10-15',
    hash: 'hash-build',
    languages: { en: { version: '9.9', date: '2026-10-15', hash: 'hash-build' } },
  },
}));

import { ensureHelpKbIndexed, pruneStaleKbChunks, reseedHelpKb, retrieveKbContext } from '@/lib/agents/rag/kb-rag';
import { embed } from '@/lib/agents/infomaniak-client';
import { HELP_KB_SECTIONS } from '@/lib/agents/kb/help-kb-sections';

let db: FakeDb;

beforeEach(() => {
  db = createFakeDb({ kb_chunks: [] });
});

describe('pruneStaleKbChunks orphan chunk_index', () => {
  it('elimina frammenti con chunk_index non più atteso (prova di rottura se prune sparisce)', async () => {
    const sourceKey = HELP_KB_SECTIONS[0].sourceKey;
    db = createFakeDb({
      kb_chunks: [
        { id: 'keep', locale: 'en', source_key: sourceKey, chunk_index: 0, content: 'a', text_hash: '1' },
        { id: 'orphan', locale: 'en', source_key: sourceKey, chunk_index: 99, content: 'old', text_hash: '2' },
        { id: 'stale-key', locale: 'en', source_key: 'removed_section', chunk_index: 0, content: 'x', text_hash: '3' },
      ],
    });

    const removed = await pruneStaleKbChunks(db.client);
    expect(removed).toBeGreaterThanOrEqual(2);
    const ids = db.tables.kb_chunks.map((r) => r.id);
    expect(ids).toContain('keep');
    expect(ids).not.toContain('orphan');
    expect(ids).not.toContain('stale-key');
  });
});

describe('indice della guida', () => {
  it('senza modifiche il secondo aggiornamento non chiede nessun vettore, e lo stato vale per tutte le lingue', async () => {
    const first = await reseedHelpKb(db.client);
    expect(first.indexed).toBeGreaterThan(HELP_KB_SECTIONS.length);
    expect(db.tables.kb_index_state).toHaveLength(4);
    vi.mocked(embed).mockClear();
    expect(await reseedHelpKb(db.client)).toMatchObject({ indexed: 0, pruned: 0, skipped: first.indexed });
    expect(embed).not.toHaveBeenCalled();
  });

  it('i pezzi si leggono dal database una volta sola, finché la guida non cambia', async () => {
    await reseedHelpKb(db.client, ['en']);
    for (const row of db.tables.kb_chunks) row.embedding = '[0.1,0.2]'; // come PostgREST
    const reads: string[] = [];
    const client = { from: (t: string) => (reads.push(t), db.client.from(t)) } as unknown as typeof db.client;

    const first = await retrieveKbContext(client, 'grammar limit', 'en');
    expect(first.sources).toHaveLength(5);
    expect(await retrieveKbContext(client, 'grammar limit', 'en')).toEqual(first);
    expect(reads.filter((t) => t === 'kb_chunks')).toHaveLength(1);

    db.tables.kb_index_state.find((r) => r.locale === 'en')!.updated_at = '2099-01-01T00:00:00Z';
    await retrieveKbContext(client, 'grammar limit', 'en');
    expect(reads.filter((t) => t === 'kb_chunks')).toHaveLength(2);
  });

  it('se i vettori non arrivano, il messaggio dopo non riprova subito', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(embed).mockClear();
    vi.mocked(embed).mockRejectedValueOnce(new Error('giù'));
    await ensureHelpKbIndexed(db.client, 'it');
    await ensureHelpKbIndexed(db.client, 'it');
    expect(embed).toHaveBeenCalledTimes(1);
    expect(db.tables.kb_chunks).toHaveLength(0);
  });
});
