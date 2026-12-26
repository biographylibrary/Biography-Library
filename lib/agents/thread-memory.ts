import { SupabaseClient } from '@supabase/supabase-js';
import { chat } from '@/lib/agents/infomaniak-client';
import {
  AGENT_COMPRESS_AFTER_MESSAGES,
  AGENT_CONTEXT_MESSAGE_LIMIT,
  AGENT_KEEP_RECENT_RAW,
  AGENT_SUMMARY_MAX_CHARS,
} from '@/lib/agents/agent-limits';
import type { AgentThreadRow } from '@/lib/agents/thread-service';
import { loadRecentThreadMessages } from '@/lib/agents/thread-service';
import { historyToChatMessages } from '@/lib/agents/run-agent-turn';
import type { ChatMessage } from '@/lib/agents/infomaniak-client';
import {
  filterToolNoise,
  formatAgentMemoryBlock,
  parseCompressionResponse,
  type ThreadMemoryFacts,
} from '@/lib/agents/thread-memory-format';

const FACT_TYPES = ['session_state', 'people', 'preferences', 'open_threads', 'decisions'] as const;
const COMPRESSION_META_TYPE = 'compression_meta';

/** Quanto testo nuovo entra in un riassunto. Il resto aspetta il giro dopo. */
const COMPRESS_MAX_ROWS = 200;
const COMPRESS_MESSAGE_CHARS = 4_000;
const COMPRESS_TOTAL_CHARS = 40_000;
const RETRY_BASE_MS = 10 * 60_000;
const RETRY_MAX_MS = 24 * 60 * 60_000;

const compressingThreads = new Set<string>();

async function loadThreadMemoryFacts(
  serviceClient: SupabaseClient,
  threadId: string
): Promise<ThreadMemoryFacts> {
  const { data, error } = await serviceClient
    .from('agent_memory_facts')
    .select('fact_type, fact_json')
    .eq('thread_id', threadId)
    .in('fact_type', [...FACT_TYPES]);

  if (error) throw error;

  const facts: ThreadMemoryFacts = {};
  for (const row of data ?? []) {
    const type = (row as { fact_type: string }).fact_type;
    const json = (row as { fact_json: Record<string, unknown> }).fact_json;
    if (type === 'session_state') {
      facts.currentFocus = json as ThreadMemoryFacts['currentFocus'];
    } else if (type === 'people') {
      facts.people = (json.people as ThreadMemoryFacts['people']) ?? [];
    } else if (type === 'preferences') {
      facts.preferences = json as ThreadMemoryFacts['preferences'];
    } else if (type === 'open_threads') {
      facts.openThreads = (json.items as string[]) ?? [];
    } else if (type === 'decisions') {
      facts.decisions = (json.items as string[]) ?? [];
    }
  }
  return facts;
}

type CompressionMeta = {
  messageCountAtCompress: number;
  compressedAt?: string;
  /** Ora dell'ultimo messaggio già riassunto. Manca nelle righe scritte prima del 2026-12-31. */
  compressedUntil?: string;
  failures?: number;
  retryAt?: string;
};

async function loadCompressionMeta(
  serviceClient: SupabaseClient,
  threadId: string
): Promise<CompressionMeta> {
  const { data, error } = await serviceClient
    .from('agent_memory_facts')
    .select('fact_json')
    .eq('thread_id', threadId)
    .eq('fact_type', COMPRESSION_META_TYPE)
    .maybeSingle();
  if (error) throw error;

  const json = (data as { fact_json?: Partial<CompressionMeta> } | null)?.fact_json;
  return { ...json, messageCountAtCompress: json?.messageCountAtCompress ?? 0 };
}

async function upsertFact(
  serviceClient: SupabaseClient,
  threadId: string,
  factType: string,
  factJson: Record<string, unknown>
): Promise<void> {
  const { data: existing } = await serviceClient
    .from('agent_memory_facts')
    .select('id')
    .eq('thread_id', threadId)
    .eq('fact_type', factType)
    .maybeSingle();

  const { error } = existing
    ? await serviceClient
        .from('agent_memory_facts')
        .update({ fact_json: factJson })
        .eq('id', (existing as { id: string }).id)
    : await serviceClient.from('agent_memory_facts').insert({
        thread_id: threadId,
        fact_type: factType,
        fact_json: factJson,
      });
  if (error) throw error;
}

/** Una voce assente resta com'era; una voce vuota si svuota, altrimenti i temi chiusi non spariscono mai. */
async function saveThreadMemoryFacts(
  serviceClient: SupabaseClient,
  threadId: string,
  facts: ThreadMemoryFacts
): Promise<void> {
  const save = (type: (typeof FACT_TYPES)[number], json: Record<string, unknown>) =>
    upsertFact(serviceClient, threadId, type, json);

  if (facts.currentFocus) await save('session_state', facts.currentFocus);
  if (facts.people) await save('people', { people: facts.people });
  if (facts.preferences) await save('preferences', facts.preferences);
  if (facts.openThreads) await save('open_threads', { items: facts.openThreads });
  if (facts.decisions) await save('decisions', { items: facts.decisions });
}

type ConversationRow = { role: 'user' | 'assistant'; content: string; created_at: string };

/** Solo ciò che si sono detti autore ed Echo: mai le risposte degli strumenti, che contengono la biografia. */
function conversationRows(serviceClient: SupabaseClient, threadId: string) {
  return serviceClient
    .from('agent_messages')
    .select('role, content, created_at')
    .eq('thread_id', threadId)
    .in('role', ['user', 'assistant']);
}

/** Ora dell'ennesimo messaggio contando dal più recente, o `null` se ce ne sono meno. */
async function nthRecentAt(
  serviceClient: SupabaseClient,
  threadId: string,
  n: number,
  before?: string
): Promise<string | null> {
  let query = conversationRows(serviceClient, threadId);
  if (before) query = query.lte('created_at', before);
  const { data, error } = await query.order('created_at', { ascending: false }).limit(n);
  if (error) throw error;
  const rows = (data ?? []) as ConversationRow[];
  return rows.length < n ? null : rows[n - 1].created_at;
}

/**
 * I messaggi non ancora riassunti, senza i più recenti che Echo rilegge per intero.
 * `until` è l'ora dell'ultimo preso; `complete` dice se ne restano altri per il giro dopo.
 */
async function loadNewMessages(
  serviceClient: SupabaseClient,
  threadId: string,
  meta: CompressionMeta
): Promise<{ text: string; until: string; complete: boolean } | null> {
  const cutoff = await nthRecentAt(serviceClient, threadId, AGENT_KEEP_RECENT_RAW);
  if (!cutoff) return null;
  // Le conversazioni riassunte dalla versione precedente non hanno il segno: allora si riassumeva
  // tutto tranne gli ultimi AGENT_KEEP_RECENT_RAW messaggi di quel momento.
  const after =
    meta.compressedUntil ??
    (meta.compressedAt
      ? await nthRecentAt(serviceClient, threadId, AGENT_KEEP_RECENT_RAW + 1, meta.compressedAt)
      : null);

  let query = conversationRows(serviceClient, threadId).lt('created_at', cutoff);
  if (after) query = query.gt('created_at', after);
  const { data, error } = await query.order('created_at', { ascending: true }).limit(COMPRESS_MAX_ROWS);
  if (error) throw error;
  const rows = (data ?? []) as ConversationRow[];
  if (!rows.length) return null;

  const lines: string[] = [];
  let used = 0;
  let taken = 0;
  for (const row of rows) {
    const content = row.content.trim().slice(0, COMPRESS_MESSAGE_CHARS);
    if (used + content.length > COMPRESS_TOTAL_CHARS) break;
    used += content.length;
    taken += 1;
    if (content) lines.push(`${row.role.toUpperCase()}: ${content}`);
  }
  return {
    text: lines.join('\n'),
    until: rows[taken - 1].created_at,
    complete: taken === rows.length && rows.length < COMPRESS_MAX_ROWS,
  };
}

async function compressThreadMessages(
  serviceClient: SupabaseClient,
  thread: AgentThreadRow,
  messageBlock: string,
  existingFacts: ThreadMemoryFacts
): Promise<{ summary: string; facts: ThreadMemoryFacts } | null> {
  const locale = thread.locale || 'en';
  const existingSummary = thread.rolling_summary?.trim() ?? '';

  const systemPrompt = `You maintain rolling memory for a biography-writing assistant chat.
Respond with JSON only, no markdown fences:
{
  "summary": "updated narrative summary in ${locale}, max ${AGENT_SUMMARY_MAX_CHARS} characters",
  "facts": {
    "currentFocus": { "sectionKey": "optional section key", "topic": "optional topic" },
    "people": [{ "name": "...", "relation": "..." }],
    "preferences": { "tone": "...", "language": "..." },
    "openThreads": ["unfinished topics"],
    "decisions": ["user choices or rejections"]
  }
}
Merge new information with existing memory. Keep still-relevant people and open threads. Drop resolved open threads.
Always return every key of "facts" with its full updated value: an empty list or object clears it.`;

  const userContent = [
    existingSummary ? `Previous summary:\n${existingSummary}` : 'Previous summary: (none)',
    `Existing structured facts:\n${JSON.stringify(existingFacts)}`,
    `New messages to incorporate:\n${messageBlock}`,
  ].join('\n\n');

  const result = await chat({
    role: 'onboarding',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
    // Riassunto e fatti insieme: con meno spazio il JSON arrivava troncato, quindi illeggibile.
    max_tokens: 2048,
    timeoutMs: 60_000,
    temperature: 0.2,
    stream: false,
    usage: {
      purpose: 'memory_compression',
      userId: thread.user_id,
      biographyId: thread.biography_id,
    },
  });

  return parseCompressionResponse(result.content ?? '', AGENT_SUMMARY_MAX_CHARS);
}

export async function buildAgentContext(
  serviceClient: SupabaseClient,
  thread: AgentThreadRow
): Promise<{ history: ChatMessage[]; memoryBlock: string }> {
  const [recentRows, facts] = await Promise.all([
    loadRecentThreadMessages(serviceClient, thread.id, AGENT_CONTEXT_MESSAGE_LIMIT),
    loadThreadMemoryFacts(serviceClient, thread.id),
  ]);

  const filtered = filterToolNoise(recentRows);
  const memoryBlock = formatAgentMemoryBlock(thread.rolling_summary, facts);
  const history = historyToChatMessages(filtered);

  return { history, memoryBlock };
}

export async function maybeCompressThreadMemory(
  serviceClient: SupabaseClient,
  threadId: string
): Promise<void> {
  if (compressingThreads.has(threadId)) return;
  compressingThreads.add(threadId);

  try {
    const { data: thread, error: threadError } = await serviceClient
      .from('agent_threads')
      .select('*')
      .eq('id', threadId)
      .maybeSingle();

    if (threadError || !thread) return;

    const threadRow = thread as AgentThreadRow;
    const messageCount = threadRow.message_count ?? 0;
    const meta = await loadCompressionMeta(serviceClient, threadId);

    if (messageCount - meta.messageCountAtCompress < AGENT_COMPRESS_AFTER_MESSAGES) return;
    if (meta.retryAt && Date.now() < Date.parse(meta.retryAt)) return;

    const pending = await loadNewMessages(serviceClient, threadId, meta);
    if (!pending) return;

    try {
      if (pending.text) {
        const existingFacts = await loadThreadMemoryFacts(serviceClient, threadId);
        const compressed = await compressThreadMessages(serviceClient, threadRow, pending.text, existingFacts);
        if (!compressed) throw new Error('unreadable compression response');

        await saveThreadMemoryFacts(serviceClient, threadId, compressed.facts);
        const { error } = await serviceClient
          .from('agent_threads')
          .update({ rolling_summary: compressed.summary })
          .eq('id', threadId);
        if (error) throw error;
      }
    } catch (err) {
      // Senza attesa ogni messaggio dell'autore ripeterebbe la stessa chiamata fallita.
      const failures = (meta.failures ?? 0) + 1;
      const wait = Math.min(RETRY_BASE_MS * 2 ** (failures - 1), RETRY_MAX_MS);
      await upsertFact(serviceClient, threadId, COMPRESSION_META_TYPE, {
        ...meta,
        failures,
        retryAt: new Date(Date.now() + wait).toISOString(),
      });
      throw err;
    }

    await upsertFact(serviceClient, threadId, COMPRESSION_META_TYPE, {
      messageCountAtCompress: pending.complete ? messageCount : meta.messageCountAtCompress,
      compressedAt: new Date().toISOString(),
      compressedUntil: pending.until,
    });
  } finally {
    compressingThreads.delete(threadId);
  }
}
