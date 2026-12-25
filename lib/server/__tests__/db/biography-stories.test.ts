import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { as, BIO, createTestDb, errorOf, U } from './harness';

// Ogni prova crea un database da zero: su un computer carico 5 secondi non bastano.
vi.setConfig({ testTimeout: 30_000 });

const STORY = '20000000-0000-0000-0000-000000000001';
const add = (id: string, bio: string, previous: string | null, next: string) =>
  `select public.add_biography_story('${id}', '${bio}', 'childhood-1', 'Dove?', 'Racconto', ${
    previous === null ? 'null' : `'${previous}'`
  }, '${next}') as rev`;

describe('racconti a voce', () => {
  let db: PGlite;
  const sheet = async (id: string) =>
    (
      await db.query<{ content_freeflow: string | null; stories_rev: number }>(
        `select content_freeflow, stories_rev from public.biographies where id = '${id}'`
      )
    ).rows[0];
  const count = async () =>
    (await db.query<{ n: number }>('select count(*)::int as n from public.biography_stories')).rows[0].n;

  beforeEach(async () => {
    db = await createTestDb();
    await db.exec(`update public.biographies set content_freeflow = 'Prima' where id = '${BIO.draft}'`);
  });

  it('aggiunge il racconto e il testo insieme, e il numero cresce', async () => {
    await as(db, 'authenticated', U.author, add(STORY, BIO.draft, 'Prima', 'Prima e dopo'));
    expect(await sheet(BIO.draft)).toEqual({ content_freeflow: 'Prima e dopo', stories_rev: 1 });
    expect(await count()).toBe(1);
  });

  it('se il foglio è cambiato nel frattempo non scrive nulla', async () => {
    await as(db, 'authenticated', U.author, add(STORY, BIO.draft, 'Vecchio', 'Sbagliato'));
    expect(await sheet(BIO.draft)).toEqual({ content_freeflow: 'Prima', stories_rev: 0 });
    expect(await count()).toBe(0);
  });

  it('lo stesso racconto inviato due volte non si raddoppia', async () => {
    await as(db, 'authenticated', U.author, add(STORY, BIO.draft, 'Prima', 'Uno'));
    await as(db, 'authenticated', U.author, add(STORY, BIO.draft, 'Uno', 'Due'));
    expect((await sheet(BIO.draft)).content_freeflow).toBe('Uno');
    expect(await count()).toBe(1);
  });

  it('un altro utente non scrive e non legge', async () => {
    await as(db, 'authenticated', U.other, add(STORY, BIO.draft, 'Prima', 'Intruso')).catch(() => {});
    expect((await sheet(BIO.draft)).content_freeflow).toBe('Prima');
    await as(db, 'authenticated', U.author, add(STORY, BIO.draft, 'Prima', 'Uno'));
    expect(
      await errorOf(() =>
        as(
          db,
          'authenticated',
          U.other,
          `insert into public.biography_stories (id, biography_id, body) values (gen_random_uuid(), '${BIO.draft}', 'x')`
        )
      )
    ).toMatch(/row-level security/);
    expect(await errorOf(() => as(db, 'anon', null, 'select * from public.biography_stories'))).toMatch(
      /permission denied/
    );
  });

  it('una biografia in revisione resta bloccata', async () => {
    const before = await sheet(BIO.underReview);
    await as(
      db,
      'authenticated',
      U.author,
      add(STORY, BIO.underReview, before.content_freeflow, 'Forzato')
    ).catch(() => {});
    expect(await sheet(BIO.underReview)).toEqual(before);
    expect(await count()).toBe(0);
  });

  const change = (body: string | null, previous: string, next: string, story: string | null = STORY) =>
    `select public.change_biography_text('${BIO.draft}', ${story ? `'${story}'` : 'null'}, ${
      body === null ? 'null' : `'${body}'`
    }, '${previous}', '${next}')`;
  const bodies = async () =>
    (await db.query<{ body: string }>('select body from public.biography_stories')).rows.map((r) => r.body);

  it('correggere un racconto cambia insieme racconto e testo', async () => {
    await as(db, 'authenticated', U.author, add(STORY, BIO.draft, 'Prima', 'Uno'));
    await as(db, 'authenticated', U.author, change('Corretto', 'Uno', 'Due'));
    expect(await sheet(BIO.draft)).toEqual({ content_freeflow: 'Due', stories_rev: 2 });
    expect(await bodies()).toEqual(['Corretto']);
  });

  it('correggere altro testo non tocca i racconti; un foglio cambiato ferma tutto', async () => {
    await as(db, 'authenticated', U.author, add(STORY, BIO.draft, 'Prima', 'Uno'));
    await as(db, 'authenticated', U.author, change('x', 'Uno', 'Due', null));
    await as(db, 'authenticated', U.author, change('Tardi', 'Uno', 'Tre'));
    await as(db, 'authenticated', U.author, change(null, 'Uno', 'Tre'));
    expect(await sheet(BIO.draft)).toEqual({ content_freeflow: 'Due', stories_rev: 2 });
    expect(await bodies()).toEqual(['Racconto']);
  });

  it('un altro utente non corregge e non elimina', async () => {
    await as(db, 'authenticated', U.author, add(STORY, BIO.draft, 'Prima', 'Uno'));
    await as(db, 'authenticated', U.other, change('Intruso', 'Uno', 'Due')).catch(() => {});
    await as(db, 'authenticated', U.other, change(null, 'Uno', 'Due')).catch(() => {});
    expect((await sheet(BIO.draft)).content_freeflow).toBe('Uno');
    expect(await bodies()).toEqual(['Racconto']);
  });

  it('togliere un racconto toglie anche il testo', async () => {
    await as(db, 'authenticated', U.author, add(STORY, BIO.draft, 'Prima', 'Uno'));
    await as(db, 'authenticated', U.author, change(null, 'Uno', 'Prima'));
    expect(await sheet(BIO.draft)).toEqual({ content_freeflow: 'Prima', stories_rev: 2 });
    expect(await count()).toBe(0);
  });

  it('un editor rimasto indietro non sovrascrive', async () => {
    await as(db, 'authenticated', U.author, add(STORY, BIO.draft, 'Prima', 'Uno'));
    await as(
      db,
      'authenticated',
      U.author,
      `update public.biographies set content_freeflow = 'Vecchio' where id = '${BIO.draft}' and stories_rev = 0`
    );
    expect((await sheet(BIO.draft)).content_freeflow).toBe('Uno');
  });
});
