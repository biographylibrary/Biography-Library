import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { BIO, createTestDb } from './harness';

const SQL = readFileSync('supabase/migrations/20261230100000_record_name_is_the_person.sql', 'utf8');
let db: PGlite;

beforeAll(async () => {
  db = await createTestDb();
  await db.exec(`
    create or replace function public.touch_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
    drop trigger if exists biographies_updated_at on public.biographies;
    set session_replication_role = replica;
    update public.biographies set updated_at = '2026-01-01', name_as_written = title;
    update public.biographies set name_as_written = 'Rossi Elena' where id = '${BIO.otherDraft}';
    set session_replication_role = origin;
    create trigger biographies_updated_at before update on public.biographies for each row execute function public.touch_updated_at();
  `);
}, 60_000);

describe('20261230100000_record_name_is_the_person', () => {
  it('svuota le copie del titolo, conserva i nomi scritti a mano e non tocca updated_at', async () => {
    for (let i = 0; i < 2; i += 1) await db.exec(SQL);
    const { rows } = await db.query<{ id: string; name: string | null; same: boolean }>(
      `select id, name_as_written as name, updated_at = '2026-01-01' as same from public.biographies`
    );
    expect(rows.length).toBeGreaterThan(5);
    for (const row of rows) {
      expect(row.name).toBe(row.id === BIO.otherDraft ? 'Rossi Elena' : null);
      expect(row.same).toBe(true);
    }
  });
  it('lascia il trigger acceso', async () => {
    await db.query(`update public.biographies set title = title where id = $1`, [BIO.draft]);
    const { rows } = await db.query<{ same: boolean }>(`select updated_at = '2026-01-01' as same from public.biographies where id = $1`, [BIO.draft]);
    expect(rows[0].same).toBe(false);
  });
});
