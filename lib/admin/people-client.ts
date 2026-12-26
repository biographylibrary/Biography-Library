import { fetchWithAgentAuth } from '@/lib/auth-token';

export type Person = { name: string | null; email: string | null };

const PER_REQUEST = 200;

/** Nomi delle persone citate in una pagina dello staff. Se non arrivano, la pagina si mostra senza. */
export async function fetchPeople(ids: Array<string | null | undefined>): Promise<Record<string, Person>> {
  const unique = Array.from(new Set(ids.filter((id): id is string => Boolean(id))));
  const people: Record<string, Person> = {};
  for (let i = 0; i < unique.length; i += PER_REQUEST) {
    try {
      const res = await fetchWithAgentAuth('/api/admin/people', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: unique.slice(i, i + PER_REQUEST) }),
      });
      if (!res.ok) throw new Error(`status ${res.status}`);
      const body = (await res.json()) as { people: Array<Person & { id: string }> };
      for (const { id, name, email } of body.people) people[id] = { name, email };
    } catch (err) {
      console.error('[people]', err);
    }
  }
  return people;
}
