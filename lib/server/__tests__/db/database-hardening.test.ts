import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { as, errorOf } from './harness';
import { createProductionSchema, migrationSql } from './production-schema';

/** 20261231140000, sullo schema di produzione e con dati già presenti. */
const FILE = '20261231140000_database_hardening.sql';
const AUTHOR = '00000000-0000-0000-0000-00000000a001';
const OTHER = '00000000-0000-0000-0000-00000000a002';
const STAFF = '00000000-0000-0000-0000-00000000b001';
const NEWCOMER = '00000000-0000-0000-0000-00000000c001';
const DRAFT = '10000000-0000-0000-0000-000000000001';
const PUBLISHED = '10000000-0000-0000-0000-000000000002';
const REPORT = '20000000-0000-0000-0000-000000000001';
const DENIED = /permission denied|row-level security/;

let db: PGlite;
const row = async (sql: string) => (await db.query<Record<string, unknown>>(sql)).rows[0];
const author = (sql: string) => as(db, 'authenticated', AUTHOR, sql);
const other = (sql: string) => as(db, 'authenticated', OTHER, sql);
const server = (sql: string) => as(db, 'service_role', null, sql);

beforeAll(async () => {
  db = await createProductionSchema({ before: FILE });
  await db.exec(`
    insert into auth.users (id, email) values
      ('${AUTHOR}', 'autore@test'), ('${OTHER}', 'altro@test'), ('${STAFF}', 'staff@test'), ('${NEWCOMER}', 'nuovo@test');
    update public.profiles set account_status = 'active';
    update public.profiles set role = 'reviewer' where id = '${STAFF}';
    insert into public.biographies (id, user_id, title, rights_statement_uri, record_language_tag, record_script, record_direction) values
      ('${DRAFT}', '${AUTHOR}', 'Bozza', 'x', 'it', 'Latn', 'ltr'),
      ('${PUBLISHED}', '${OTHER}', 'Pubblicata', 'x', 'it', 'Latn', 'ltr');
    update public.biographies set status = 'published', visibility = 'public', published_at = now() where id = '${PUBLISHED}';
    -- Il difetto da sanare: avviso inviato, poi un altro capitolo.
    update public.biographies
       set chapter_available_email_sent_at = now() - interval '10 days', updated_at = now() where id = '${PUBLISHED}';
    insert into public.moderation_reports (id, biography_id, report_type) values ('${REPORT}', '${PUBLISHED}', 'user_report');
  `);
  const before = await row(`select chapter_available_email_sent_at, updated_at from public.biographies where id = '${PUBLISHED}'`);
  expect(before.chapter_available_email_sent_at).not.toBeNull();

  await db.exec(migrationSql(FILE));
  expect(await row(`select chapter_available_email_sent_at, updated_at from public.biographies where id = '${PUBLISHED}'`)).toEqual({
    chapter_available_email_sent_at: null,
    updated_at: before.updated_at,
  });
  // Rieseguirla non cambia nulla e non fallisce.
  await db.exec(migrationSql(FILE));
});
afterAll(async () => {
  await db.close();
});

describe('biografie', () => {
  it('l’avviso «nuovo capitolo» riparte a ogni capitolo pubblicato, non a ogni salvataggio', async () => {
    const flag = async () =>
      (await row(`select chapter_available_email_sent_at as sent from public.biographies where id = '${PUBLISHED}'`)).sent;
    for (let year = 1; year <= 2; year += 1) {
      await server(`update public.biographies set last_chapter_published_at = now() - interval '370 days' where id = '${PUBLISHED}'`);
      await server(`update public.biographies set chapter_available_email_sent_at = now() where id = '${PUBLISHED}'`);
      await server(`update public.biographies set status = 'draft' where id = '${PUBLISHED}'`);
      expect(await flag()).not.toBeNull();
      await server(`update public.biographies set status = 'published' where id = '${PUBLISHED}'`);
      expect(await flag()).toBeNull();
    }
  });

  it('nata senza titolo, riceve l’indirizzo alla pubblicazione; quelli esistenti non cambiano', async () => {
    const [created] = await as<{ id: string; slug: string | null }>(
      db, 'authenticated', NEWCOMER,
      `insert into public.biographies (user_id, title, record_language_tag, record_script, record_direction)
       values ('${NEWCOMER}', '', 'it', 'Latn', 'ltr') returning id, slug`
    );
    expect(created.slug).toBeNull();
    await as(db, 'authenticated', NEWCOMER, `update public.biographies set title = 'Pubblicata' where id = '${created.id}'`);
    await server(`update public.biographies set status = 'published', published_at = now() where id = '${created.id}'`);
    const slug = async () => (await row(`select slug from public.biographies where id = '${created.id}'`)).slug;
    expect(await slug()).toBe('pubblicata-2');
    await server(`update public.biographies set status = 'draft', title = 'Altro titolo' where id = '${created.id}'`);
    await server(`update public.biographies set status = 'published' where id = '${created.id}'`);
    expect(await slug()).toBe('pubblicata-2');
  });

  it('le guardie a percorso di ricerca vuoto continuano a funzionare', async () => {
    await db.exec(`insert into public.um_identifiers (um_id, um_year) values ('UM-PROVA', 0)`);
    await server(`update public.biographies set um_id = 'UM-PROVA' where id = '${PUBLISHED}'`);
    expect(await errorOf(() => server(`update public.biographies set um_id = 'UM-ALTRO' where id = '${PUBLISHED}'`))).toContain('immutable');
    await author(`update public.biographies set rights_statement_uri = null where id = '${DRAFT}'`);
    expect(await errorOf(() => author(`update public.biographies set visibility = 'public' where id = '${DRAFT}'`))).toContain('licenza');
    await server(`update public.biographies set published_at = '2027-05-04T10:00:00Z' where id = '${PUBLISHED}'`);
    expect((await row(`select published_um_year as y from public.biographies where id = '${PUBLISHED}'`)).y).toBe(1);
  });
});

describe('righe legate a una biografia', () => {
  const upserts: [string, (bio: string, user: string) => string][] = [
    ['section_completions', (bio, user) =>
      `insert into public.section_completions (biography_id, user_id, section_key) values ('${bio}', '${user}', 'childhood')
       on conflict (biography_id, section_key) do update set completed_at = now(), user_id = excluded.user_id`],
    ['narrative_structures', (bio, user) =>
      `insert into public.narrative_structures (biography_id, user_id) values ('${bio}', '${user}')
       on conflict (biography_id) do update set updated_at = now(), user_id = excluded.user_id`],
    ['biography_book_structure', (bio, user) =>
      `insert into public.biography_book_structure (biography_id, user_id, dedication_content) values ('${bio}', '${user}', 'x')
       on conflict (biography_id) do update set dedication_content = 'y', user_id = excluded.user_id`],
    ['conversation_checkpoints', (bio, user) =>
      `insert into public.conversation_checkpoints (biography_id, user_id, section) values ('${bio}', '${user}', 'childhood')`],
  ];

  it.each(upserts)('%s: il proprietario salva due volte, un altro o lo staff no', async (_table, upsert) => {
    for (const [user, bio] of [[AUTHOR, PUBLISHED], [STAFF, DRAFT]]) {
      expect(await errorOf(() => as(db, 'authenticated', user, upsert(bio, user)))).toMatch(/row-level security|author_text_locked/);
    }
    expect(await errorOf(() => author(upsert(DRAFT, AUTHOR)))).toBeNull();
    expect(await errorOf(() => author(upsert(DRAFT, AUTHOR)))).toBeNull();
  });

  it('una riga propria non si sposta sulla biografia di un altro', async () => {
    expect(await errorOf(() => author(`update public.section_completions set biography_id = '${PUBLISHED}' where user_id = '${AUTHOR}'`))).toMatch(DENIED);
  });
});

describe('tabelle che scrive solo il server', () => {
  const inserts = [
    `insert into public.moderation_messages (report_id, sender_id, message, is_internal) values ('${REPORT}', '${AUTHOR}', 'finto', true)`,
    `insert into public.user_notifications (user_id, message) values ('${AUTHOR}', 'ciao')`,
    `insert into public.ai_rate_limits (user_id, action) values ('${AUTHOR}', 'grammar')`,
    `insert into public.role_change_log (changed_by, target_user, old_role, new_role) values ('${AUTHOR}', '${OTHER}', 'user', 'admin')`,
  ];

  it.each(inserts)('%s', async (sql) => {
    expect(await errorOf(() => author(sql))).toMatch(DENIED);
    expect(await errorOf(() => server(sql))).toBeNull();
  });

  it('le proprie notifiche si leggono, si segnano come lette e si eliminano; quelle altrui no', async () => {
    expect(await other(`select id from public.user_notifications`)).toHaveLength(0);
    expect(await other(`update public.user_notifications set is_read = true returning id`)).toHaveLength(0);
    expect(await author(`update public.user_notifications set is_read = true returning id`)).toHaveLength(1);
    expect(await author(`delete from public.user_notifications returning id`)).toHaveLength(1);
  });

  it('lo staff scrive ancora le proprie azioni nel registro e lo legge, un autore no', async () => {
    const sql = (user: string) =>
      `insert into public.admin_action_log (performed_by, action_type, target_type, target_id) values ('${user}', 'x', 'biography', '${DRAFT}')`;
    expect(await errorOf(() => author(sql(AUTHOR)))).toMatch(DENIED);
    expect(await errorOf(() => as(db, 'authenticated', STAFF, sql(STAFF)))).toBeNull();
    expect(await as(db, 'authenticated', STAFF, `select id from public.admin_action_log`)).toHaveLength(1);
    expect(await author(`select id from public.admin_action_log`)).toHaveLength(0);
  });
});

describe('profilo', () => {
  it('l’email segue quella di accesso e non si cambia dal browser', async () => {
    expect(await errorOf(() => author(`update public.profiles set email = 'finta@test' where id = '${AUTHOR}'`))).toContain('server_only_column: email');
    await author(`update public.profiles set name = 'Elena', language = 'it' where id = '${AUTHOR}'`);
    await db.exec(`update auth.users set email = 'nuova@test' where id = '${AUTHOR}'`);
    expect(await row(`select name, email from public.profiles where id = '${AUTHOR}'`)).toEqual({ name: 'Elena', email: 'nuova@test' });
  });
});

describe('funzioni e lettura pubblica', () => {
  it.each([
    `select public.generate_biography_slug('Bozza')`,
    `select public.increment_biography_chapters('${DRAFT}')`,
    `select public.profile_account_is_active('${OTHER}')`,
    `select public.regenerate_share_token('${DRAFT}')`,
    `select public.revoke_share_token('${DRAFT}')`,
  ])('chiusa: %s', async (sql) => {
    expect(await errorOf(() => as(db, 'anon', null, sql))).toMatch(/permission denied/);
    expect(await errorOf(() => author(sql))).toMatch(/permission denied/);
  });

  it('senza accesso si leggono il catalogo, le letture e nient’altro', async () => {
    await server(`update public.biographies set visibility = 'public' where id = '${PUBLISHED}'`);
    expect(await as(db, 'anon', null, `select id from public.biographies`)).toEqual([{ id: PUBLISHED }]);
    for (const table of ['person_events', 'person_relations', 'biography_edition_captions', 'site_settings', 'profiles', 'moderation_reports']) {
      expect(await as(db, 'anon', null, `select count(*)::int as n from public.${table}`)).toEqual([{ n: 0 }]);
    }
    expect(await errorOf(() => as(db, 'anon', null, `select public.increment_view_count('${PUBLISHED}')`))).toBeNull();
    expect(await errorOf(() => as(db, 'anon', null, `select public.delete_user_account()`))).toMatch(/permission denied/);
  });

  it('chi ha un account può ancora eliminarlo', async () => {
    const [res] = await as<{ r: { success: boolean } }>(db, 'authenticated', NEWCOMER, `select public.delete_user_account() as r`);
    expect(res.r.success).toBe(true);
  });
});
