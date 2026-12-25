import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createTestDb, U } from './harness';

const migration = (name: string) => readFileSync(join(process.cwd(), 'supabase', 'migrations', name), 'utf8');

// Ogni prova crea un database da zero: su un computer carico 5 secondi non bastano.
vi.setConfig({ testTimeout: 30_000 });

describe('avvisi della revisione', () => {
  let db: PGlite;
  let userId: string;
  const insert = (link: string | null) =>
    db.query('insert into public.user_notifications (user_id, message, link) values ($1, $2, $3)', [userId, 'prova', link]);

  beforeEach(async () => {
    db = await createTestDb();
    // La tabella delle notifiche non fa parte del banco comune: si crea come in produzione.
    await db.exec(migration('20260325002432_create_user_notifications_table.sql'));
    await db.exec('create publication supabase_realtime');
    await db.exec(migration('20261227100000_review_notifications.sql'));
    // Si può ripetere senza errori.
    await db.exec(migration('20261227100000_review_notifications.sql'));
    userId = Object.values(U)[0] as string;
  });

  it('accetta solo collegamenti interni all’app', async () => {
    await insert(null);
    await insert('/admin/review?biography=b1');
    for (const link of ['https://esempio.test', '//esempio.test', 'javascript:alert(1)', '/\\esempio.test']) {
      await expect(insert(link), link).rejects.toThrow('user_notifications_link_internal');
    }
  });

  it('il caso ricorda l’ultimo promemoria e le notifiche arrivano in tempo reale', async () => {
    const { rows } = await db.query(
      `select 1 from information_schema.columns where table_name = 'moderation_reports' and column_name = 'reviewer_overdue_reminder_at'`
    );
    expect(rows).toHaveLength(1);
    const realtime = await db.query(`select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'user_notifications'`);
    expect(realtime.rows).toHaveLength(1);
  });

  it('i dubbi rimandati all’autore li legge solo il server e spariscono con la biografia', async () => {
    await db.exec(migration('20261227110000_publication_author_checks.sql'));
    await db.exec(migration('20261227110000_publication_author_checks.sql'));
    const bio = await db.query<{ id: string }>('select id from public.biographies limit 1');
    const id = bio.rows[0].id;
    await db.query(`insert into public.publication_author_checks (biography_id, fingerprint) values ($1, 'x')`, [id]);
    for (const role of ['anon', 'authenticated']) {
      await db.exec(`set role ${role}`);
      await expect(db.query('select * from public.publication_author_checks'), role).rejects.toThrow('permission denied');
      await db.exec('reset role');
    }
    await db.query('delete from public.biographies where id = $1', [id]);
    expect((await db.query('select 1 from public.publication_author_checks')).rows).toHaveLength(0);
  });
});
