import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { as } from './harness';
import { createProductionSchema, migrationSql } from './production-schema';

/** 20261231120000, sullo schema di produzione e con un caso già aperto. */
const FILE = '20261231120000_moderation_single_path.sql';
const AUTHOR = '00000000-0000-0000-0000-00000000a001';
const REPORTER = '00000000-0000-0000-0000-00000000a002';
const STAFF = '00000000-0000-0000-0000-00000000b001';
const BIOGRAPHY = '10000000-0000-0000-0000-000000000001';
const REPORT = '20000000-0000-0000-0000-000000000001';

let db: PGlite;
const messagesFor = (user: string) =>
  as(db, 'authenticated', user, 'select sender_id from public.moderation_messages');

beforeAll(async () => {
  db = await createProductionSchema({ before: FILE });
  await db.exec(`
    insert into auth.users (id, email) values
      ('${AUTHOR}', 'autore@test'), ('${REPORTER}', 'lettore@test'), ('${STAFF}', 'staff@test');
    update public.profiles set account_status = 'active';
    update public.profiles set role = 'reviewer' where id = '${STAFF}';
    insert into public.biographies (id, user_id, title, rights_statement_uri, record_language_tag, record_script, record_direction)
      values ('${BIOGRAPHY}', '${AUTHOR}', 'Vita', 'x', 'it', 'Latn', 'ltr');
    insert into public.moderation_reports (id, biography_id, report_type, reporter_id)
      values ('${REPORT}', '${BIOGRAPHY}', 'defamation', '${REPORTER}');
    insert into public.moderation_messages (report_id, sender_id, message) values ('${REPORT}', '${REPORTER}', 'Apertura');
  `);
});
afterAll(async () => {
  await db.close();
});

describe('registro dei casi', () => {
  it('l’autore segnalato non può risalire a chi ha segnalato, nemmeno se vede la segnalazione', async () => {
    // Finora lo fermava solo la regola di un'altra tabella: qui si toglie quel riparo.
    await db.exec('create policy "prova" on public.moderation_reports for select to authenticated using (true)');
    expect(await messagesFor(AUTHOR)).toEqual([{ sender_id: REPORTER }]);
    await db.exec(migrationSql(FILE));
    // Rieseguirla non cambia nulla e non fallisce.
    await db.exec(migrationSql(FILE));
    expect(await messagesFor(AUTHOR)).toEqual([]);
    expect(await messagesFor(REPORTER)).toEqual([]);
    expect(await messagesFor(STAFF)).toHaveLength(1);
    const { rows } = await db.query('select is_internal from public.moderation_messages');
    expect(rows).toEqual([{ is_internal: true }]);
  });

  it('il lavoro automatico scrive senza mittente, e una segnalazione può tornare aperta', async () => {
    await as(db, 'service_role', null, `insert into public.moderation_messages (report_id, sender_id, message) values ('${REPORT}', null, 'Promemoria')`);
    await as(db, 'service_role', null, `update public.moderation_reports set reopened_at = now() where id = '${REPORT}'`);
    expect(await messagesFor(STAFF)).toHaveLength(2);
  });
});
