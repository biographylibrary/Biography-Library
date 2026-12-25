import { describe, expect, it, vi } from 'vitest';
import { U, as, createTestDb, errorOf } from './harness';

// Ogni prova crea un database da zero: su un computer carico 5 secondi non bastano.
vi.setConfig({ testTimeout: 30_000 });

const SESSION = '00000000-0000-0000-0000-0000000000aa';
const USERS = 'insert into auth.users (id) values ($1), ($2) on conflict do nothing';
const INSERT = `insert into public.trusted_devices (user_id, token_hash, expires_at)
  values ($1, $2, now() + interval '1 year')`;

describe('migrazione trusted_devices', () => {
  it('è chiusa ad anon e authenticated, funzione compresa', async () => {
    const db = await createTestDb();
    for (const role of ['anon', 'authenticated'] as const) {
      const user = role === 'anon' ? null : U.author;
      expect(await errorOf(() => as(db, role, user, 'select * from public.trusted_devices'))).toMatch(
        /permission denied/
      );
      expect(
        await errorOf(() =>
          as(db, role, user, 'select public.end_user_session($1, $2)', [U.author, SESSION])
        )
      ).toMatch(/permission denied/);
    }
  });

  it('il cambio della password scollega solo i dispositivi di quell’account', async () => {
    const db = await createTestDb();
    await db.query(USERS, [U.author, U.other]);
    await as(db, 'service_role', null, INSERT, [U.author, 'h1']);
    await as(db, 'service_role', null, INSERT, [U.other, 'h2']);
    await db.query('update auth.users set encrypted_password = $1 where id = $2', ['nuova', U.author]);
    const { rows } = await db.query<{ user_id: string }>('select user_id from public.trusted_devices');
    expect(rows.map((r) => r.user_id)).toEqual([U.other]);
  });

  it('chiude solo la sessione indicata e solo se è di quell’account', async () => {
    const db = await createTestDb();
    await db.query(USERS, [U.author, U.other]);
    await db.query('insert into auth.sessions (id, user_id) values ($1, $2)', [SESSION, U.author]);
    const count = async () =>
      (await db.query<{ n: number }>('select count(*)::int as n from auth.sessions')).rows[0].n;
    const end = 'select public.end_user_session($1, $2)';
    await as(db, 'service_role', null, end, [U.other, SESSION]);
    expect(await count()).toBe(1);
    await as(db, 'service_role', null, end, [U.author, SESSION]);
    expect(await count()).toBe(0);
  });
});
