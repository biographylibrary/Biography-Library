import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { as, BIO, createTestDb, U } from './harness';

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

  it("chi ha lavorato nella redazione può eliminarsi: i registri restano, senza il suo nome", async () => {
    // Come in produzione prima della migrazione.
    await db.exec(`
      create table public.admin_action_log (
        performed_by uuid not null references public.profiles(id) on delete set null, action_type text);
      create table public.role_change_log (
        changed_by uuid not null references public.profiles(id) on delete set null,
        target_user uuid not null references public.profiles(id) on delete cascade);
      create table public.reviewer_languages (
        user_id uuid not null references public.profiles(id) on delete cascade, assigned_by uuid,
        constraint reviewer_languages_assigned_by_fkey foreign key (assigned_by) references public.profiles(id));
      insert into public.admin_action_log values ('${U.staff}', 'user_suspend');
      insert into public.role_change_log values ('${U.staff}', '${U.other}');
      insert into public.reviewer_languages values ('${U.other}', '${U.staff}');
    `);
    const remove = async () =>
      (await as<{ r: { success: boolean } }>(db, 'authenticated', U.staff, 'select public.delete_user_account() as r'))[0].r;
    expect(await remove()).toMatchObject({ success: false });

    await db.exec(readFileSync('supabase/migrations/20261231130000_account_deletion_staff_logs.sql', 'utf8'));
    expect(await remove()).toMatchObject({ success: true });
    // La versione vecchia dell'app la chiama quando il server ha già eliminato l'account.
    expect(await remove()).toMatchObject({ success: true });
    expect(await count('public.admin_action_log where performed_by is null')).toBe(1);
    expect(await count('public.role_change_log where changed_by is null')).toBe(1);
    expect(await count('public.reviewer_languages where assigned_by is null')).toBe(1);
  });
});
