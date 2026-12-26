import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('@/lib/um-id-url', () => ({ umIdBaseUrl: () => 'https://id.example.test' }));

import { syncArchivePackage, syncDueArchivePackages } from '@/lib/server/archive-package-store';
import { loadBiographyDataForPdfExport } from '@/lib/server/final-pdf-artifacts';
import { loadPermanenceExportBundle } from '@/lib/permanence-bundle';
import { generateAndStorePermanenceTextExports } from '@/lib/server/permanence-stored-exports';
import { mintUmIdNow, normalizeUmId } from '@/lib/um-id';
import { withFakeStorage } from './helpers/fake-storage';
import { createFakeDb, type FakeDb, type FakeDbOptions } from './helpers/fake-supabase';

const UM = normalizeUmId(mintUmIdNow(new Date('2026-05-01')));
let db: FakeDb;
let files: ReturnType<typeof withFakeStorage>;
let failPath: string | null;

function setup(over: Record<string, unknown> = {}, options: FakeDbOptions = {}) {
  failPath = null;
  db = createFakeDb(
    {
      biographies: [
        {
          id: 'b', user_id: 'u', title: 'Titolo', author_name: 'Autore', content: {}, biography_mode: 'freeflow',
          content_freeflow: '<p>Primo testo.</p>', final_version: '<p>Primo testo.</p>', status: 'published',
          biography_type: 'autobiography', record_language_tag: 'it', um_id: UM, slug: 'una-vita',
          published_at: '2026-01-01T00:00:00.000Z', provisional_until: null, translation_of: null, ...over,
        },
      ],
    },
    options
  );
  files = withFakeStorage(db, { failUpload: (path) => failPath !== null && path.endsWith(failPath) });
}
const bio = () => db.tables.biographies[0];
const versions = () => (db.tables.archive_package_versions ?? []).map((v) => v.version_number);
const markdown = (v: number) => [...files].find(([key]) => key.endsWith(`/v${v}/biography.md`))?.[1].body;
const deposit = () => syncArchivePackage(db.client, 'b', 'publication');

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  setup();
});

describe('versioni del pacchetto di conservazione', () => {
  it('contenuto cambiato: versione nuova; contenuto identico: nessuna', async () => {
    expect(await deposit()).toEqual({ deposited: true, version: 1 });
    expect((await deposit()).deposited).toBe(false);
    bio().final_version = '<p>Testo corretto.</p>';
    expect(await deposit()).toEqual({ deposited: true, version: 2 });
    expect(markdown(1)).toContain('Primo testo.');
    expect(markdown(2)).toContain('Testo corretto.');
    expect(versions()).toEqual([1, 2]);
    const index = [...files].find(([key]) => key.endsWith('/index.json'))![1].body;
    expect(JSON.parse(index).versions).toHaveLength(2);
  });

  it.each(['biography.md', 'MANIFEST.txt', 'index.json'])('interrotto su %s: non resta niente e si può ripetere', async (name) => {
    failPath = name;
    await expect(deposit()).rejects.toThrow('upload_failed');
    expect(files.size).toBe(0);
    expect(versions()).toEqual([]);
    failPath = null;
    expect(await deposit()).toEqual({ deposited: true, version: 1 });
  });

  it('riga non registrata: i file si tolgono e si può ripetere', async () => {
    let fail = true;
    setup({}, { failInsert: (table) => (table === 'archive_package_versions' && fail ? { message: 'rete' } : null) });
    await expect(deposit()).rejects.toThrow('rete');
    expect(files.size).toBe(0);
    fail = false;
    expect((await deposit()).version).toBe(1);
  });

  it('resti di un deposito interrotto: recenti fermano, vecchi si tolgono', async () => {
    await deposit();
    const dir = [...files.keys()].find((key) => key.endsWith('/v1/biography.md'))!.replace('/biography.md', '');
    db.tables.archive_package_versions = [];
    files.clear();
    files.set(`${dir}/media/vecchia.jpg`, { body: 'x', created_at: new Date().toISOString() });
    await expect(deposit()).rejects.toThrow('archive_version_conflict');
    files.set(`${dir}/media/vecchia.jpg`, { body: 'x', created_at: '2026-01-01T00:00:00.000Z' });
    expect((await deposit()).version).toBe(1);
    expect(files.has(`${dir}/media/vecchia.jpg`)).toBe(false);
  });

  it('il giro giornaliero deposita ciò che è stato ripubblicato dopo l\'ultima versione', async () => {
    await deposit();
    expect(await syncDueArchivePackages(db.client)).toEqual({ checked: 1, deposited: 0, failed: [] });
    bio().final_version = '<p>Nuovo capitolo.</p>';
    db.tables.publication_records = [
      { id: 'p', biography_id: 'b', kind: 'publication', outcome: 'published', created_at: new Date(Date.now() + 1000).toISOString() },
    ];
    expect((await syncDueArchivePackages(db.client)).deposited).toBe(1);
    expect(versions()).toEqual([1, 2]);
  });

  it('memorial ripubblicato: la versione nuova aspetta la fine del periodo provvisorio', async () => {
    setup({ biography_type: 'memorial', provisional_until: '2026-02-01T00:00:00.000Z' });
    expect((await deposit()).version).toBe(1);
    Object.assign(bio(), { final_version: '<p>Corretto.</p>', provisional_until: new Date(Date.now() + 864e5).toISOString() });
    expect((await deposit()).deposited).toBe(false);
    bio().provisional_until = '2026-03-01T00:00:00.000Z';
    expect((await deposit()).version).toBe(2);
  });
});

describe('letture non riuscite: nessun file incompleto', () => {
  const failing = (table: string, over: Record<string, unknown> = {}) =>
    setup(over, { failSelect: (name) => (name === table ? { message: 'rete' } : null) });

  it('dedica, prefazione ed epilogo non leggibili: né testo e Word né copia di conservazione', async () => {
    failing('biography_book_structure');
    await expect(generateAndStorePermanenceTextExports(db.client, 'b')).rejects.toThrow('book_parts_unavailable: rete');
    await expect(deposit()).rejects.toThrow('book_parts_unavailable: rete');
    expect(files.size).toBe(0);
    expect(versions()).toEqual([]);
  });

  it('scheda non leggibile: è un errore, non una biografia inesistente', async () => {
    failing('biographies');
    await expect(loadPermanenceExportBundle(db.client, 'b')).rejects.toThrow('biography_unavailable: rete');
    await expect(deposit()).rejects.toThrow('rete');
    await expect(loadBiographyDataForPdfExport(db.client, 'b')).rejects.toThrow('biography_unavailable: rete');
    setup();
    expect(await loadPermanenceExportBundle(db.client, 'altra')).toBeNull();
  });

  it('capitoli non leggibili: niente PDF senza racconto', async () => {
    failing('biography_sections', { biography_mode: 'sections' });
    await expect(loadBiographyDataForPdfExport(db.client, 'b')).rejects.toThrow('sections_unavailable: rete');
  });
});
