import { expect, it } from 'vitest';
import { listPublishedBiographies } from '@/lib/server/publication-list';
import type { AnyClient } from '@/lib/server/service-client';

/** Un servizio dati che, come quello vero, non restituisce mai più di `limit` righe per volta. */
function pagedClient(ids: string[]) {
  const calls: Array<string | null> = [];
  const from = () => {
    let after: string | null = null;
    const query = {
      select: () => query,
      eq: () => query,
      gt: (_col: string, id: string) => ((after = id), query),
      order: () => query,
      limit: async (n: number) => {
        calls.push(after);
        return { data: ids.filter((id) => after === null || id > after).slice(0, n).map((id) => ({ id })), error: null };
      },
    };
    return query;
  };
  return { client: { from } as unknown as AnyClient, calls };
}

it('legge tutte le schede pubblicate anche oltre una pagina, una volta sola', async () => {
  const ids = Array.from({ length: 1234 }, (_, i) => `b${String(i).padStart(5, '0')}`);
  const { client, calls } = pagedClient(ids);
  expect((await listPublishedBiographies(client, 'id')).map((r) => r.id)).toEqual(ids);
  expect(calls).toEqual([null, 'b00499', 'b00999']);
});
