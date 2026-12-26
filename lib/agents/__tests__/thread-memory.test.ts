import { beforeEach, describe, expect, it, vi } from 'vitest';

const chat = vi.fn();
vi.mock('@/lib/agents/infomaniak-client', () => ({ chat: (...a: unknown[]) => chat(...a) }));

import { createFakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';
import { maybeCompressThreadMemory } from '@/lib/agents/thread-memory';
import {
  filterToolNoise,
  formatAgentMemoryBlock,
  parseCompressionResponse,
  type MemoryMessageRow,
} from '@/lib/agents/thread-memory-format';

function msg(
  partial: Partial<MemoryMessageRow> & Pick<MemoryMessageRow, 'role' | 'content'>
): MemoryMessageRow {
  return {
    tool_calls: partial.tool_calls ?? null,
    created_at: partial.created_at ?? new Date().toISOString(),
    ...partial,
  };
}

describe('filterToolNoise', () => {
  it('keeps tool rows in the last few user turns', () => {
    const rows: MemoryMessageRow[] = [
      msg({ role: 'user', content: 'old question', created_at: '2026-01-01T00:00:00Z' }),
      msg({
        role: 'assistant',
        content: '',
        tool_calls: [{ id: '1' }],
        created_at: '2026-01-01T00:00:01Z',
      }),
      msg({ role: 'tool', content: '{"ok":true}', created_at: '2026-01-01T00:00:02Z' }),
      msg({ role: 'user', content: 'recent', created_at: '2026-01-02T00:00:00Z' }),
      msg({
        role: 'assistant',
        content: '',
        tool_calls: [{ id: '2' }],
        created_at: '2026-01-02T00:00:01Z',
      }),
      msg({ role: 'tool', content: '{"ok":true}', created_at: '2026-01-02T00:00:02Z' }),
      msg({ role: 'assistant', content: 'answer', created_at: '2026-01-02T00:00:03Z' }),
    ];

    const filtered = filterToolNoise(rows, 1);
    expect(filtered.some((r) => r.role === 'tool' && r.created_at.startsWith('2026-01-01'))).toBe(
      false
    );
    expect(filtered.filter((r) => r.role === 'tool')).toHaveLength(1);
  });
});

describe('formatAgentMemoryBlock', () => {
  it('returns empty string when no memory exists', () => {
    expect(formatAgentMemoryBlock('', {})).toBe('');
  });

  it('formats summary and structured facts', () => {
    const block = formatAgentMemoryBlock('We discussed childhood school years.', {
      currentFocus: { sectionKey: 'childhood', topic: 'elementary school' },
      people: [{ name: 'Maria', relation: 'mother' }],
      openThreads: ['missing move date'],
    });

    expect(block).toContain('Conversation summary');
    expect(block).toContain('childhood');
    expect(block).toContain('Maria (mother)');
    expect(block).toContain('missing move date');
  });
});

describe('parseCompressionResponse', () => {
  it('parses JSON summary and facts from model output', () => {
    const parsed = parseCompressionResponse(
      `Here you go:
{
  "summary": "User is writing about childhood.",
  "facts": {
    "currentFocus": { "sectionKey": "childhood", "topic": "school" },
    "openThreads": ["dates for Zurich move"]
  }
}`,
      1500
    );

    expect(parsed?.summary).toContain('childhood');
    expect(parsed?.facts.currentFocus?.sectionKey).toBe('childhood');
    expect(parsed?.facts.openThreads).toEqual(['dates for Zurich move']);
  });

  it('una voce malformata si scarta, una lista vuota resta vuota', () => {
    const facts = (json: unknown) =>
      parseCompressionResponse(JSON.stringify({ summary: 's', facts: json }), 1500)?.facts;
    expect(facts({ openThreads: [], people: 'Maria', decisions: [1, 'terza persona'] })).toEqual({
      openThreads: [],
      decisions: ['terza persona'],
    });
    expect(facts(undefined)).toEqual({});
  });
});

describe('maybeCompressThreadMemory', () => {
  const at = (n: number) => new Date(Date.UTC(2026, 0, 1) + n * 60_000).toISOString();
  const message = (n: number, over: Record<string, unknown> = {}) => ({
    id: `m${n}`,
    thread_id: 't',
    role: n % 2 ? 'assistant' : 'user',
    content: `testo-${n}.`,
    created_at: at(n),
    ...over,
  });
  const answer = (facts: Record<string, unknown> = {}) => ({
    content: JSON.stringify({ summary: 'Riassunto nuovo.', facts }),
  });
  const setup = (messages: ReturnType<typeof message>[], facts: Record<string, unknown>[] = [], options = {}) =>
    createFakeDb(
      {
        agent_threads: [
          { id: 't', user_id: 'u', biography_id: 'b', locale: 'it', rolling_summary: '', message_count: messages.length },
        ],
        agent_messages: messages,
        agent_memory_facts: facts.map((f, i) => ({ id: `f${i}`, thread_id: 't', ...f })),
      },
      options
    );
  const fact = (db: ReturnType<typeof setup>, type: string) =>
    db.tables.agent_memory_facts.find((f) => f.fact_type === type)?.fact_json as Record<string, unknown>;
  const sent = (call = 0) => (chat.mock.calls[call][0] as { messages: { content: string }[] }).messages[1].content;
  const add = (db: ReturnType<typeof setup>, rows: ReturnType<typeof message>[]) => {
    db.tables.agent_messages.push(...rows);
    db.tables.agent_threads[0].message_count = db.tables.agent_messages.length;
  };
  const range = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => message(from + i));

  beforeEach(() => {
    chat.mockReset();
    chat.mockResolvedValue(answer());
  });

  it('manda solo la conversazione: mai le risposte degli strumenti, che contengono la biografia', async () => {
    const db = setup([
      message(0),
      message(1, { role: 'tool', content: 'TESTO INTERO DELLA BIOGRAFIA' }),
      ...range(2, 60),
    ]);
    await maybeCompressThreadMemory(db.client, 't');
    expect(sent()).toContain('testo-0.');
    expect(sent()).not.toContain('TESTO INTERO');
    // Gli ultimi 30 messaggi Echo li rilegge per intero.
    expect(sent()).toContain('testo-29.');
    expect(sent()).not.toContain('testo-30.');
    expect(db.tables.agent_threads[0].rolling_summary).toBe('Riassunto nuovo.');
  });

  it('la volta dopo manda solo i messaggi nuovi', async () => {
    const db = setup(range(0, 60));
    await maybeCompressThreadMemory(db.client, 't');
    await maybeCompressThreadMemory(db.client, 't');
    expect(chat).toHaveBeenCalledTimes(1);
    add(db, range(60, 90));
    await maybeCompressThreadMemory(db.client, 't');
    expect(chat).toHaveBeenCalledTimes(2);
    expect(sent(1)).not.toContain('testo-29.');
    expect(sent(1)).toContain('testo-30.');
    expect(sent(1)).toContain('testo-59.');
    expect(sent(1)).not.toContain('testo-60.');
  });

  it('una conversazione riassunta dalla versione precedente riparte da dove era arrivata', async () => {
    const db = setup(range(0, 90), [
      { fact_type: 'compression_meta', fact_json: { messageCountAtCompress: 60, compressedAt: at(59) } },
    ]);
    await maybeCompressThreadMemory(db.client, 't');
    expect(sent()).not.toContain('testo-29.');
    expect(sent()).toContain('testo-30.');
  });

  it('un arretrato lungo si riassume a pezzi, senza saltare messaggi', async () => {
    const db = setup(Array.from({ length: 60 }, (_, i) => message(i, { content: `testo-${i}. ${'x'.repeat(3000)}` })));
    await maybeCompressThreadMemory(db.client, 't');
    await maybeCompressThreadMemory(db.client, 't');
    await maybeCompressThreadMemory(db.client, 't');
    const all = chat.mock.calls.map((_, i) => sent(i));
    for (let n = 0; n < 30; n++) expect(all.filter((t) => t.includes(`testo-${n}.`))).toHaveLength(1);
    expect(all.length).toBeGreaterThan(1);
    expect(all.every((t) => t.length < 45_000)).toBe(true);
  });

  it('dopo un errore aspetta prima di riprovare, e sempre di più', async () => {
    vi.useFakeTimers({ now: Date.UTC(2026, 5, 1), toFake: ['Date'] });
    try {
      const db = setup(range(0, 60));
      chat.mockResolvedValue({ content: '{"summary": "tronc' });
      await expect(maybeCompressThreadMemory(db.client, 't')).rejects.toThrow();
      await maybeCompressThreadMemory(db.client, 't');
      expect(chat).toHaveBeenCalledTimes(1);
      vi.setSystemTime(Date.UTC(2026, 5, 1, 0, 11));
      await expect(maybeCompressThreadMemory(db.client, 't')).rejects.toThrow();
      vi.setSystemTime(Date.UTC(2026, 5, 1, 0, 25));
      await maybeCompressThreadMemory(db.client, 't');
      expect(chat).toHaveBeenCalledTimes(2);
      vi.setSystemTime(Date.UTC(2026, 5, 1, 0, 32));
      chat.mockResolvedValue(answer());
      await maybeCompressThreadMemory(db.client, 't');
      expect(sent(2)).toContain('testo-0.');
      expect(fact(db, 'compression_meta')).not.toHaveProperty('retryAt');
    } finally {
      vi.useRealTimers();
    }
  });

  it('un tema chiuso sparisce; ciò di cui il modello non parla resta', async () => {
    const db = setup(range(0, 60), [
      { fact_type: 'open_threads', fact_json: { items: ['data del trasloco'] } },
      { fact_type: 'people', fact_json: { people: [{ name: 'Maria' }] } },
    ]);
    chat.mockResolvedValue(answer({ openThreads: [] }));
    await maybeCompressThreadMemory(db.client, 't');
    expect(fact(db, 'open_threads')).toEqual({ items: [] });
    expect(fact(db, 'people')).toEqual({ people: [{ name: 'Maria' }] });
  });

  it('se il riassunto non si salva il segno non avanza', async () => {
    const db = setup(range(0, 60), [], {
      failUpdate: (table: string) => (table === 'agent_threads' ? { message: 'boom' } : null),
    });
    await expect(maybeCompressThreadMemory(db.client, 't')).rejects.toBeTruthy();
    expect(fact(db, 'compression_meta')).not.toHaveProperty('compressedUntil');
  });
});
