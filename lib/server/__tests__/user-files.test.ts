import { describe, expect, it } from 'vitest';
import { removeUserExports } from '@/lib/server/user-files';
import { createFakeDb } from './helpers/fake-supabase';
import { withFakeStorage } from './helpers/fake-storage';

describe('file definitivi di chi elimina l’account', () => {
  it('spariscono i suoi e restano quelli degli altri', async () => {
    const db = createFakeDb({
      biographies: [
        { id: 'mia', user_id: 'u1', final_pdf_url: 'x' },
        { id: 'altrui', user_id: 'u2', final_pdf_url: 'y' },
      ],
    });
    const files = withFakeStorage(db);
    const bucket = db.client.storage.from('biography-exports');
    for (const id of ['mia', 'altrui']) {
      for (const name of ['final.pdf', 'biography.txt', 'biography.docx', 'listing-cover.jpg']) {
        await bucket.upload(`biography-exports/${id}/${name}`, 'x');
      }
    }
    await removeUserExports(db.client as never, 'u1');
    expect([...files.keys()].filter((key) => key.includes('/mia/'))).toEqual([]);
    expect([...files.keys()].filter((key) => key.includes('/altrui/'))).toHaveLength(4);
    expect(db.tables.biographies.map((row) => row.final_pdf_url)).toEqual([null, 'y']);
  });
});
