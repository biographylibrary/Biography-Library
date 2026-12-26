import type { SupabaseClient } from '@supabase/supabase-js';
import { MANUAL_META } from '@/lib/help/manual-meta.generated';
import { KB_RETRIEVAL_VERSION } from '@/lib/agents/rag/kb-ranking';
import { KB_LOCALES, type KbLocale } from '@/lib/agents/kb/help-kb-sections';

/** Lock TTL: un processo morto non tiene Echo bloccato. */
export const KB_RESEED_LOCK_TTL_MS = 10 * 60 * 1000;

/** Il blocco è uno solo per tutte le lingue: sta sulla riga di questa. */
const LOCK_LOCALE: KbLocale = 'en';

export type KbIndexRow = {
  locale: string;
  version: string;
  content_hash: string;
  updated_at: string;
  reseed_locked_until: string | null;
};

/** Impronta del testo della guida e del modo di tagliarla: se cambia uno dei due, l'indice si rifà. */
export function buildKbContentHash(): string {
  return `${MANUAL_META.hash}.r${KB_RETRIEVAL_VERSION}`;
}

export function buildKbVersion(): string {
  return MANUAL_META.version;
}

export async function readKbIndexState(
  serviceClient: SupabaseClient,
  locale: KbLocale
): Promise<KbIndexRow | null> {
  const { data, error } = await serviceClient
    .from('kb_index_state')
    .select('locale, version, content_hash, updated_at, reseed_locked_until')
    .eq('locale', locale)
    .maybeSingle();
  if (error) {
    console.warn('[kb-index-state] read failed:', error.message);
    return null;
  }
  return (data as KbIndexRow | null) ?? null;
}

export function isKbIndexCurrent(row: KbIndexRow | null): boolean {
  if (!row) return false;
  return row.content_hash === buildKbContentHash() && row.version === buildKbVersion();
}

/**
 * Acquisisce il blocco dell'aggiornamento se è libero o scaduto. La scrittura vale solo se il
 * blocco è ancora com'era alla lettura: di due processi insieme ne passa uno.
 * Se l'aggiornamento fallisce il blocco non si rilascia: si riprova alla scadenza, non a ogni messaggio.
 */
export async function tryAcquireKbReseedLock(
  serviceClient: SupabaseClient,
  now = new Date()
): Promise<boolean> {
  const until = new Date(now.getTime() + KB_RESEED_LOCK_TTL_MS).toISOString();
  const existing = await readKbIndexState(serviceClient, LOCK_LOCALE);

  if (!existing) {
    const { error } = await serviceClient.from('kb_index_state').insert({
      locale: LOCK_LOCALE,
      version: buildKbVersion(),
      content_hash: '',
      updated_at: now.toISOString(),
      reseed_locked_until: until,
    });
    if (error) console.warn('[kb-index-state] lock failed:', error.message);
    return !error;
  }

  const previous = existing.reseed_locked_until;
  if (previous && new Date(previous).getTime() > now.getTime()) return false;

  const update = serviceClient
    .from('kb_index_state')
    .update({ reseed_locked_until: until })
    .eq('locale', LOCK_LOCALE);
  const { data, error } = await (previous
    ? update.eq('reseed_locked_until', previous)
    : update.is('reseed_locked_until', null)
  ).select('locale');
  if (error) console.warn('[kb-index-state] lock failed:', error.message);
  return !error && (data?.length ?? 0) > 0;
}

export async function releaseKbReseedLock(serviceClient: SupabaseClient): Promise<void> {
  const { error } = await serviceClient
    .from('kb_index_state')
    .update({ reseed_locked_until: null })
    .eq('locale', LOCK_LOCALE);
  if (error) console.warn('[kb-index-state] release failed:', error.message);
}

/** Registra che queste lingue sono allineate alla guida di questa versione dell'app. */
export async function markKbIndexed(serviceClient: SupabaseClient, locales: readonly KbLocale[]): Promise<void> {
  for (const locale of locales) {
    const { error } = await serviceClient.from('kb_index_state').upsert(
      {
        locale,
        version: buildKbVersion(),
        content_hash: buildKbContentHash(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'locale' }
    );
    if (error) throw error;
  }
}

export type KbDriftInfo = {
  buildVersion: string;
  buildHash: string;
  indexedVersion: string | null;
  indexedHash: string | null;
  drifted: boolean;
};

/** Confronta tutte le lingue: basta una non aggiornata. I valori «indexed» sono i suoi. */
export async function getKbIndexDrift(serviceClient: SupabaseClient): Promise<KbDriftInfo> {
  const rows = await Promise.all(KB_LOCALES.map((locale) => readKbIndexState(serviceClient, locale)));
  const behind = rows.findIndex((row) => !isKbIndexCurrent(row));
  const shown = rows[behind === -1 ? 0 : behind];
  return {
    buildVersion: buildKbVersion(),
    buildHash: buildKbContentHash(),
    indexedVersion: shown?.version ?? null,
    indexedHash: shown?.content_hash ?? null,
    drifted: behind !== -1,
  };
}
