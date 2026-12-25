import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { as, BIO, createTestDb, U } from './harness';

// Ogni prova crea un database da zero: su un computer carico 5 secondi non bastano.
vi.setConfig({ testTimeout: 30_000 });

const TOKEN = 'gettone-di-prova';

describe('link per i familiari', () => {
  let db: PGlite;
  const read = (token = TOKEN) =>
    as<{ content_freeflow: string | null; biography_mode: string }>(
      db,
      'anon',
      null,
      'select * from public.get_biography_by_share_token($1, $2)',
      [BIO.draft, token]
    );

  beforeEach(async () => {
    db = await createTestDb();
    await db.exec(`update public.biographies set content_freeflow = 'Il racconto della nonna',
      biography_mode = 'freeflow', visibility = 'link-only', share_token = '${TOKEN}' where id = '${BIO.draft}'`);
  });

  it('mostra il testo a chi ha il link, senza account', async () => {
    const [row] = await read();
    expect(row).toMatchObject({ content_freeflow: 'Il racconto della nonna', biography_mode: 'freeflow' });
  });

  it('con un link sbagliato, o tornata privata, non mostra nulla', async () => {
    expect(await read('altro')).toHaveLength(0);
    await db.exec(`update public.biographies set visibility = 'private' where id = '${BIO.draft}'`);
    expect(await read()).toHaveLength(0);
  });

  it('non mostra una biografia sospesa né quella di un account sospeso', async () => {
    await db.exec(`update public.biographies set status = 'suspended_pending_verification' where id = '${BIO.draft}'`);
    expect(await read()).toHaveLength(0);
    await db.exec(`update public.biographies set status = 'draft' where id = '${BIO.draft}'`);
    expect(await read()).toHaveLength(1);
    await db.exec(`update public.profiles set account_status = 'suspended' where id = '${U.author}'`);
    expect(await read()).toHaveLength(0);
  });

  it('una correzione da «Racconta» arriva anche nella versione finale', async () => {
    await db.exec(`update public.biographies set content_freeflow = 'Prima', final_version = 'Prima' where id = '${BIO.finalVersion}'`);
    await as(db, 'authenticated', U.author, `select public.change_biography_text($1, null, 'x', 'Prima', 'Dopo')`, [BIO.finalVersion]);
    const { rows } = await db.query<{ final_version: string }>(
      `select final_version from public.biographies where id = '${BIO.finalVersion}'`
    );
    expect(rows[0].final_version).toBe('Dopo');
  });
});
