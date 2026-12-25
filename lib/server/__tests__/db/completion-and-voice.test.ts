import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BIO, U, as, createTestDb, errorOf } from './harness';

vi.setConfig({ testTimeout: 30_000 });

const FILE = '20261228100000_acceptance_deadline_supporters_voice.sql';
const ACCEPT = 'select public.record_legal_acceptance($1, $2)';

async function setup() {
  const db = await createTestDb();
  await db.query(
    'insert into auth.users (id) select unnest($1::uuid[]) on conflict do nothing',
    [Object.values(U)]
  );
  const due = async (id: string) =>
    (
      await db.query<{ due: Date | null }>('select completion_due_at as due from public.biographies where id = $1', [id])
    ).rows[0].due;
  return { db, due };
}

describe('accettazione dei testi e regola dei 6 mesi', () => {
  it('i 6 mesi partono solo con l’accettazione, e solo per chi non ha mai pubblicato', async () => {
    const { db, due } = await setup();
    expect(await due(BIO.draft)).toBeNull();
    await as(db, 'service_role', null, ACCEPT, [U.author, '2026-12']);
    const first = await due(BIO.draft);
    expect(first).not.toBeNull();
    expect(await due(BIO.published)).toBeNull();
    expect(await due(BIO.otherDraft)).toBeNull();

    // Accettare di nuovo, o una versione successiva, non sposta la data.
    await as(db, 'service_role', null, ACCEPT, [U.author, '2027-03']);
    expect(await due(BIO.draft)).toEqual(first);
  });

  it('una biografia nuova riceve la data solo se la persona ha accettato', async () => {
    const { db } = await setup();
    await as(db, 'service_role', null, ACCEPT, [U.fresh, '2026-12']);
    const insert = `insert into public.biographies (user_id, title, status, visibility, record_language_tag, record_script, record_direction)
      values ($1, 'x', 'draft', 'private', 'it-CH', 'Latn', 'ltr') returning completion_due_at as due`;
    expect((await as<{ due: Date | null }>(db, 'authenticated', U.fresh, insert, [U.fresh]))[0].due).not.toBeNull();
    expect((await as<{ due: Date | null }>(db, 'authenticated', U.fresh2, insert, [U.fresh2]))[0].due).toBeNull();
  });

  it('l’autore non può spostare la scadenza né segnarsi da solo', async () => {
    const { db } = await setup();
    await as(db, 'service_role', null, ACCEPT, [U.author, '2026-12']);
    expect(
      await errorOf(() =>
        as(db, 'authenticated', U.author, `update public.biographies set completion_due_at = null where id = $1`, [BIO.draft])
      )
    ).not.toBeNull();
    expect(
      await errorOf(() =>
        as(db, 'authenticated', U.author, 'update public.profiles set supporter_since = now() where id = $1', [U.author])
      )
    ).not.toBeNull();
    expect(await errorOf(() => as(db, 'authenticated', U.author, ACCEPT, [U.author, '2026-12']))).toMatch(
      /permission denied/
    );
  });

  it('ognuno vede solo la propria accettazione', async () => {
    const { db } = await setup();
    await as(db, 'service_role', null, ACCEPT, [U.author, '2026-12']);
    const read = 'select version from public.legal_acceptances';
    expect(await as(db, 'authenticated', U.author, read)).toHaveLength(1);
    expect(await as(db, 'authenticated', U.other, read)).toHaveLength(0);
    expect(await errorOf(() => as(db, 'anon', null, read))).toMatch(/permission denied/);
  });
});

describe('brani di voce', () => {
  it('senza consenso non si conserva nulla, e il ritiro cancella i brani', async () => {
    const { db } = await setup();
    const clip = `insert into public.voice_clips (user_id, storage_path, seconds) values ($1, 'a/b.ogg', 36)`;
    expect(await errorOf(() => as(db, 'service_role', null, clip, [U.author]))).toMatch(/foreign key/);
    await as(db, 'service_role', null, `insert into public.voice_consents (user_id, signed_name, consent_text) values ($1, 'Ada Rossi', 'testo')`, [U.author]);
    await as(db, 'service_role', null, clip, [U.author]);
    await as(db, 'service_role', null, 'delete from public.voice_consents where user_id = $1', [U.author]);
    expect((await db.query('select 1 from public.voice_clips')).rows).toHaveLength(0);
  });

  it('il browser non legge né consensi né brani', async () => {
    const { db } = await setup();
    for (const table of ['voice_consents', 'voice_clips']) {
      expect(await errorOf(() => as(db, 'authenticated', U.author, `select * from public.${table}`))).toMatch(
        /permission denied/
      );
    }
  });
});

describe('persone attive', () => {
  it('conta accessi e rinnovi recenti, solo per l’amministrazione', async () => {
    const { db } = await setup();
    await db.query(`update auth.users set last_sign_in_at = now() where id = $1`, [U.author]);
    await db.query(`update auth.users set last_sign_in_at = now() - interval '90 days' where id = $1`, [U.other]);
    await db.query(`insert into auth.sessions (id, user_id, updated_at) values (gen_random_uuid(), $1, now())`, [U.other]);
    const count = 'select public.admin_active_users() as n';
    await db.query(`update public.profiles set role = 'admin' where id = $1`, [U.staff]);
    expect((await as<{ n: number }>(db, 'authenticated', U.staff, count))[0].n).toBe(2);
    expect(await errorOf(() => as(db, 'authenticated', U.author, count))).toMatch(/forbidden/);
    expect(await errorOf(() => as(db, 'anon', null, count))).toMatch(/permission denied/);
  });
});

it('la migrazione si può ripetere', async () => {
  const { db } = await setup();
  await db.exec(readFileSync(join(process.cwd(), 'supabase/migrations', FILE), 'utf8'));
});
