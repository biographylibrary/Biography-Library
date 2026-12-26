import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createProductionSchema } from './production-schema';

/**
 * Che cosa è aperto nel database vero, voce per voce. Se una migrazione nuova fa fallire un
 * elenco, va deciso se l'apertura è voluta: solo in quel caso si aggiorna l'elenco.
 */
let db: PGlite;

beforeAll(async () => {
  db = await createProductionSchema();
});
afterAll(async () => {
  await db.close();
});

/** La prima colonna di ogni riga. */
async function list(sql: string, params: unknown[] = []): Promise<string[]> {
  const { rows } = await db.query<Record<string, string>>(sql, params);
  return rows.map((row) => Object.values(row)[0]);
}

describe('funzioni', () => {
  const callable = (role: string) =>
    list(
      `select p.proname from pg_proc p
        where p.pronamespace = 'public'::regnamespace and p.prorettype <> 'trigger'::regtype
          and has_function_privilege($1, p.oid, 'EXECUTE') order by 1`,
      [role]
    );

  it('eseguibili senza accesso', async () => {
    expect(await callable('anon')).toEqual([
      'biography_public_read_allowed',
      'get_biography_by_share_token',
      'increment_view_count',
    ]);
  });

  it('eseguibili da chi ha un account', async () => {
    expect(await callable('authenticated')).toEqual([
      'add_biography_story',
      'admin_active_users',
      'admin_ai_usage',
      'author_text_writable_statuses',
      'biographies_author_text_columns',
      'biographies_insert_defaults',
      'biographies_server_owned_columns',
      'biography_public_read_allowed',
      'change_biography_text',
      'delete_user_account',
      'get_ai_usage',
      'get_biography_by_share_token',
      'get_my_account_status',
      'get_my_role',
      'increment_view_count',
      'profiles_insert_defaults',
      'profiles_server_owned_columns',
    ]);
  });

  it('ogni funzione nominata da una regola di accesso è eseguibile da chi quella regola riguarda', async () => {
    expect(
      await list(`
        select pol.tablename || ': ' || p.proname || ' per ' || r.role
          from pg_policies pol
          cross join lateral unnest(
            case when pol.roles = '{public}' then '{anon,authenticated}'::name[] else pol.roles end) as r(role)
          join pg_proc p on p.pronamespace = 'public'::regnamespace
           and concat(pol.qual, ' ', pol.with_check) ~ ('\\m' || p.proname || '\\(')
         where pol.schemaname = 'public' and not has_function_privilege(r.role::text, p.oid, 'EXECUTE')`)
    ).toEqual([]);
  });

  it('il percorso di ricerca è sempre fissato', async () => {
    expect(
      await list(`
        select proname from pg_proc
         where pronamespace = 'public'::regnamespace
           and not exists (select 1 from unnest(proconfig) c where c like 'search_path=%')`)
    ).toEqual([]);
  });
});

describe('tabelle', () => {
  it('hanno tutte le regole di accesso attive', async () => {
    expect(
      await list(`select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`)
    ).toEqual([]);
  });

  it('gli anonimi non hanno alcun permesso di scrittura, chi ha un account nessuno di struttura', async () => {
    await db.exec('create table public.zz_nuova (id integer)');
    try {
      const allowed = (role: string, privileges: string[]) =>
        list(
          `select c.relname || ' ' || priv
             from pg_class c, unnest($2::text[]) priv
            where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v')
              and (has_table_privilege($1, c.oid, priv)
                or (priv in ('INSERT', 'UPDATE', 'REFERENCES') and has_any_column_privilege($1, c.oid, priv)))`,
          [role, privileges]
        );
      const structure = ['TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN'];
      expect(await allowed('anon', ['INSERT', 'UPDATE', 'DELETE', ...structure])).toEqual([]);
      expect(await allowed('authenticated', structure)).toEqual([]);
    } finally {
      await db.exec('drop table public.zz_nuova');
    }
  });

  it('dal browser si creano righe solo in queste', async () => {
    expect(
      await list(`
        select distinct tablename::text from pg_policies
         where schemaname = 'public' and permissive = 'PERMISSIVE' and cmd in ('INSERT', 'ALL')
           and roles && '{authenticated,public}'::name[]
           and coalesce(with_check, qual) <> 'false'
           and has_any_column_privilege('authenticated',
             (select oid from pg_class where relname = tablename and relnamespace = 'public'::regnamespace), 'INSERT')
         order by 1`)
    ).toEqual([
      'admin_action_log',
      'biographies',
      'biography_book_structure',
      'biography_edition_captions',
      'biography_sections',
      'biography_stories',
      'conversation_checkpoints',
      'narrative_structures',
      'person_events',
      'person_relations',
      'reviewer_languages',
      'section_completions',
      'section_notes',
      'section_todos',
    ]);
  });

  it('nessuna regola ricalcola auth.uid() per ogni riga', async () => {
    expect(
      await list(`
        select tablename || ': ' || policyname from pg_policies
         where schemaname = 'public' and concat(qual, ' ', with_check) ~ '(?<!SELECT )auth\\.uid\\(\\)'`)
    ).toEqual([]);
  });

  it('chiavi esterne senza indice: solo queste, su tabelle piccole', async () => {
    expect(
      await list(`
        select c.conrelid::regclass || '.' || a.attname
          from pg_constraint c join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
         where c.contype = 'f' and c.connamespace = 'public'::regnamespace
           and not exists (select 1 from pg_index i where i.indrelid = c.conrelid and i.indkey[0] = c.conkey[1])
         order by 1`)
    ).toEqual([
      'biographies.reviewed_by',
      'moderation_reports.reviewed_by',
      'narrative_structures.user_id',
      'publication_records.actor_id',
      'publication_records.screening_record_id',
      'site_settings.updated_by',
    ]);
  });
});

it('i trigger che precedono la scrittura di una biografia partono in questo ordine', async () => {
  const order = await list(`
    select tgname from pg_trigger
     where tgrelid = 'public.biographies'::regclass and not tgisinternal and tgtype & 2 = 2 order by tgname`);
  // Prima le guardie su ciò che arriva dal browser, poi le date, per ultimo l'azzeramento che dipende dalle date.
  expect(order.slice(0, 3)).toEqual([
    'a00_biographies_guard_server_columns',
    'a01_biographies_guard_author_text',
    'a02_final_text_follows_sheet',
  ]);
  const dates = ['trg_handle_biography_published', 'trg_set_next_chapter_available_at', 'trg_zz_reset_biography_engagement_email_flags'];
  expect(order.filter((name) => dates.includes(name))).toEqual(dates);
  expect(order.at(-1)).toBe(dates[2]);
});
