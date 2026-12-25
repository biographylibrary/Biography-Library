import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { as, BIO, createTestDb, U } from './harness';

// Ogni prova crea un database da zero: su un computer carico 5 secondi non bastano.
vi.setConfig({ testTimeout: 30_000 });

describe('chi racconta elimina i propri dati', () => {
  let db: PGlite;
  const count = async (from: string) =>
    (await db.query<{ n: number }>(`select count(*)::int as n from ${from}`)).rows[0].n;

  beforeEach(async () => {
    db = await createTestDb();
    // Tabelle vecchie che la funzione svuota e che l'ambiente di prova non crea.
    for (const table of ['conversation_checkpoints', 'narrative_structures', 'ai_rate_limits']) {
      await db.exec(`create table if not exists public.${table} (user_id uuid)`);
    }
    for (const id of [BIO.draft, BIO.published]) {
      await db.exec(
        `insert into public.biography_media (id, biography_id, user_id, file_url) values (gen_random_uuid(), '${id}', '${U.author}', 'x')`
      );
    }
    await db.exec(
      `insert into public.biography_stories (id, biography_id, body) values (gen_random_uuid(), '${BIO.draft}', 'x')`
    );
  });

  it('una biografia sparisce con i suoi racconti, ma non per mano di altri', async () => {
    const sql = `delete from public.biographies where id = '${BIO.draft}'`;
    await as(db, 'authenticated', U.other, sql);
    expect(await count(`public.biographies where id = '${BIO.draft}'`)).toBe(1);
    await as(db, 'authenticated', U.author, sql);
    expect(await count(`public.biographies where id = '${BIO.draft}'`)).toBe(0);
    expect(await count('public.biography_stories')).toBe(0);
    expect(await count(`public.biography_media where biography_id = '${BIO.draft}'`)).toBe(0);
  });

  it("l'account sparisce con tutte le biografie, e gli altri restano", async () => {
    const [row] = await as<{ r: { success: boolean; error?: string } }>(
      db, 'authenticated', U.author, 'select public.delete_user_account() as r'
    );
    expect(row.r).toMatchObject({ success: true });
    expect(await count(`auth.users where id = '${U.author}'`)).toBe(0);
    expect(await count(`public.biographies where user_id = '${U.author}'`)).toBe(0);
    expect(await count('public.biography_media')).toBe(0);
    expect(await count(`public.biographies where id = '${BIO.otherDraft}'`)).toBe(1);
  });
});
