import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { PGlite } from '@electric-sql/pglite';
import { beforeAll, describe, expect, it } from 'vitest';
import { BIO, U, as, createTestDb, errorOf } from './harness';

/** 20261231100000: l'indirizzo del file lo scrive solo il server, che se ne fida con la chiave di servizio. */
const SQL = readFileSync(
  join(process.cwd(), 'supabase/migrations/20261231100000_biography_media_server_owned_path.sql'),
  'utf8'
);

let db: PGlite;
let photoId: string;

beforeAll(async () => {
  db = await createTestDb();
  await db.exec(SQL);
  const [row] = await as<{ id: string }>(
    db,
    'service_role',
    null,
    `insert into biography_media (biography_id, user_id, file_url) values ($1, $2, 'https://x/f.jpg') returning id`,
    [BIO.draft, U.author]
  );
  photoId = row.id;
}, 60_000);

describe('righe delle foto scritte dal browser', () => {
  it('un autore non può creare una riga né cambiare l’indirizzo del file', async () => {
    const denied = /permission denied/;
    expect(
      await errorOf(() =>
        as(db, 'authenticated', U.author, `insert into biography_media (biography_id, user_id, file_url, layout) values ($1, $2, 'https://x/altrui.jpg', 'cover')`, [BIO.draft, U.author])
      )
    ).toMatch(denied);
    expect(
      await errorOf(() => as(db, 'authenticated', U.author, `update biography_media set file_url = 'https://x/altrui.jpg' where id = $1`, [photoId]))
    ).toMatch(denied);
  });

  it('didascalia, impaginazione, ordine ed eliminazione continuano a funzionare', async () => {
    const rows = await as<{ caption: string }>(
      db,
      'authenticated',
      U.author,
      `update biography_media set caption = 'Lugano', layout = 'two-vertical', display_order = 2 where id = $1 returning caption`,
      [photoId]
    );
    expect(rows).toEqual([{ caption: 'Lugano' }]);
    const gone = await as(db, 'authenticated', U.author, `delete from biography_media where id = $1 returning id`, [photoId]);
    expect(gone).toHaveLength(1);
  });
});
