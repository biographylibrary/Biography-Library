import type { AnyClient } from '@/lib/server/service-client';

/** Il servizio dati taglia le risposte lunghe senza dirlo: le pagine restano sotto il suo limite. */
const PAGE_SIZE = 500;

/** Tutte le schede pubblicate, con le colonne chieste: a pagine, in ordine di id. */
export async function listPublishedBiographies<T extends { id: string }>(
  svc: AnyClient,
  columns: string
): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    let query = svc.from('biographies').select(columns).eq('status', 'published');
    if (rows.length > 0) query = query.gt('id', rows[rows.length - 1].id);
    const { data, error } = await query.order('id', { ascending: true }).limit(PAGE_SIZE);
    if (error) throw new Error(error.message);
    const page = (data ?? []) as unknown as T[];
    rows.push(...page);
    if (page.length < PAGE_SIZE) return rows;
  }
}
