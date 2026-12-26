import { SupabaseClient } from '@supabase/supabase-js';
import { createHash } from 'crypto';
import { embed } from '@/lib/agents/infomaniak-client';
import {
  HELP_KB_SECTIONS,
  KB_LOCALES,
  type KbLocale,
} from '@/lib/agents/kb/help-kb-sections';
import {
  isKbIndexCurrent,
  markKbIndexed,
  readKbIndexState,
  releaseKbReseedLock,
  tryAcquireKbReseedLock,
} from '@/lib/agents/rag/kb-index-state';
import { runAfterResponse } from '@/lib/server/run-after-response';
import {
  KB_PICK_K,
  parseEmbedding,
  pickKbChunks,
  rankKbChunks,
  splitKbSection,
  type KbChunkRow,
} from '@/lib/agents/rag/kb-ranking';

function hashText(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}

export type SeedHelpKbResult = {
  indexed: number;
  skipped: number;
  locales: KbLocale[];
};

const ACCOUNT_KB_SOURCE_KEYS = [
  'account_and_biography_model',
  'registration_and_onboarding',
  'faq',
] as const;

const ACCOUNT_QUERY_RE =
  /\b(account|accounts|biograph(y|ies)|memorial|autobiograph|onboarding|padre|madre|father|mother|famil(y|iar)|compte|comptes|biographie|konto|konten)\b/i;

const chunkKey = (locale: string, sourceKey: string, chunkIndex: number) =>
  `${locale}\0${sourceKey}\0${chunkIndex}`;

/** I pezzi della guida com'è scritta oggi, in queste lingue. */
function helpKbChunks(locales: KbLocale[]) {
  return locales.flatMap((locale) =>
    HELP_KB_SECTIONS.flatMap((section) =>
      splitKbSection(section.content[locale]).map((content, chunkIndex) => ({
        key: chunkKey(locale, section.sourceKey, chunkIndex),
        locale,
        sourceKey: section.sourceKey,
        chunkIndex,
        content,
      }))
    )
  );
}

/**
 * Elimina chiavi source_key obsolete e frammenti orfani
 * (stesso source_key ma chunk_index non più presente dopo un accorciamento).
 */
export async function pruneStaleKbChunks(serviceClient: SupabaseClient): Promise<number> {
  const expected = new Set(helpKbChunks([...KB_LOCALES]).map((chunk) => chunk.key));
  const { data, error } = await serviceClient
    .from('kb_chunks')
    .select('id, locale, source_key, chunk_index');
  if (error) throw error;

  const staleIds: string[] = [];
  for (const row of data ?? []) {
    const r = row as { id: string; locale: string; source_key: string; chunk_index: number };
    if (!expected.has(chunkKey(r.locale, r.source_key, r.chunk_index))) staleIds.push(r.id);
  }
  if (staleIds.length === 0) return 0;

  const { error: delError } = await serviceClient.from('kb_chunks').delete().in('id', staleIds);
  if (delError) throw delError;
  return staleIds.length;
}

export async function seedHelpKb(
  serviceClient: SupabaseClient,
  locales: KbLocale[] = [...KB_LOCALES],
  userId: string | null = null
): Promise<SeedHelpKbResult> {
  const { data, error: readError } = await serviceClient
    .from('kb_chunks')
    .select('locale, source_key, chunk_index, text_hash')
    .in('locale', locales);
  if (readError) throw readError;
  const existing = new Map(
    ((data ?? []) as { locale: string; source_key: string; chunk_index: number; text_hash: string }[]).map((r) => [
      chunkKey(r.locale, r.source_key, r.chunk_index),
      r.text_hash,
    ])
  );

  const chunks = helpKbChunks(locales).map((chunk) => ({ ...chunk, text_hash: hashText(chunk.content) }));
  const pending = chunks.filter((chunk) => existing.get(chunk.key) !== chunk.text_hash);
  const skipped = chunks.length - pending.length;

  if (pending.length === 0) {
    return { indexed: 0, skipped, locales };
  }

  const vectors = await embed(
    pending.map((p) => p.content),
    { purpose: 'embedding', userId }
  );

  for (let i = 0; i < pending.length; i++) {
    const p = pending[i];
    const { error } = await serviceClient.from('kb_chunks').upsert(
      {
        locale: p.locale,
        source_key: p.sourceKey,
        chunk_index: p.chunkIndex,
        content: p.content,
        text_hash: p.text_hash,
        embedding: vectors[i],
      },
      { onConflict: 'locale,source_key,chunk_index' }
    );
    if (error) throw error;
  }

  return { indexed: pending.length, skipped, locales };
}

/** Rifà l'indice della guida: pezzi superati, pezzi cambiati, stato e blocco. */
export async function reseedHelpKb(
  serviceClient: SupabaseClient,
  locales: KbLocale[] = [...KB_LOCALES],
  userId: string | null = null
): Promise<SeedHelpKbResult & { pruned: number }> {
  const pruned = await pruneStaleKbChunks(serviceClient);
  const result = await seedHelpKb(serviceClient, locales, userId);
  await markKbIndexed(serviceClient, locales);
  await releaseKbReseedLock(serviceClient);
  return { pruned, ...result };
}

function kbLocale(locale: string): KbLocale {
  return KB_LOCALES.find((l) => l === locale.slice(0, 2)) ?? 'en';
}

/**
 * Allinea Echo all'impronta globale di build (`MANUAL_META.hash`).
 * Se diverge si rifà l'indice in background, un processo alla volta;
 * il turno di chat usa subito i chunk già presenti.
 */
export async function ensureHelpKbIndexed(
  serviceClient: SupabaseClient,
  locale = 'en',
  userId: string | null = null
): Promise<void> {
  const targetLocale = kbLocale(locale);

  const state = await readKbIndexState(serviceClient, targetLocale);
  if (isKbIndexCurrent(state)) {
    return;
  }

  const { count, error } = await serviceClient
    .from('kb_chunks')
    .select('*', { count: 'exact', head: true })
    .eq('locale', targetLocale);

  if (error) {
    console.warn('[kb-rag] ensureHelpKbIndexed count failed:', error);
    return;
  }
  if (!(await tryAcquireKbReseedLock(serviceClient))) return;

  // Prima indicizzazione (nessun chunk): sincrona, altrimenti Echo non ha contesto.
  if ((count ?? 0) === 0) {
    await reseedHelpKb(serviceClient, [targetLocale], userId).catch((err) =>
      console.error('[kb-rag] initial seed failed:', err)
    );
    return;
  }

  // Guida cambiata: aggiornamento in background; la chat risponde con i chunk esistenti.
  runAfterResponse(async () => {
    try {
      await reseedHelpKb(serviceClient, [...KB_LOCALES], userId);
    } catch (err) {
      console.error('[kb-rag] background reseed failed:', err);
    }
  });
}

/**
 * I pezzi già letti, per lingua. Ogni pezzo pesa qualche decina di kB: rileggerli a ogni messaggio
 * costava più della risposta. `updated_at` cambia a fine aggiornamento e fa rileggere tutto.
 */
const chunkCache = new Map<KbLocale, { version: string; rows: KbChunkRow[] }>();

async function loadKbChunks(serviceClient: SupabaseClient, locale: KbLocale): Promise<KbChunkRow[]> {
  const state = await readKbIndexState(serviceClient, locale);
  const version = state ? `${state.content_hash} ${state.updated_at}` : null;
  const cached = chunkCache.get(locale);
  if (cached && cached.version === version) return cached.rows;

  const { data, error } = await serviceClient
    .from('kb_chunks')
    .select('source_key, content, embedding')
    .eq('locale', locale);
  if (error) {
    console.warn('[kb-rag] chunk read failed:', error.message);
    return [];
  }
  const rows = ((data ?? []) as { source_key: string; content: string; embedding: unknown }[]).flatMap((r) => {
    const embedding = parseEmbedding(r.embedding);
    return embedding ? [{ sourceKey: r.source_key, content: r.content, embedding }] : [];
  });
  if (version && rows.length > 0) chunkCache.set(locale, { version, rows });
  return rows;
}

export async function retrieveKbContext(
  serviceClient: SupabaseClient,
  query: string,
  locale: string,
  k = KB_PICK_K,
  userId: string | null = null
): Promise<{ context: string; sources: string[] }> {
  let queryVec: number[];
  try {
    [queryVec] = await embed([query], { purpose: 'embedding', userId });
  } catch {
    return { context: '', sources: [] };
  }

  const pinnedKeys = ACCOUNT_QUERY_RE.test(query) ? ACCOUNT_KB_SOURCE_KEYS : [];

  for (const tryLocale of Array.from(new Set<KbLocale>([kbLocale(locale), 'en']))) {
    const rows = await loadKbChunks(serviceClient, tryLocale);
    const picked = pickKbChunks(rankKbChunks(queryVec, query, rows), pinnedKeys, k);
    if (!picked.length) continue;

    return {
      context: picked.map((s) => `[${s.sourceKey}] ${s.content}`).join('\n---\n'),
      sources: picked.map((s) => s.sourceKey),
    };
  }

  return { context: '', sources: [] };
}
