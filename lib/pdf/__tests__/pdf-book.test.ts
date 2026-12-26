// @vitest-environment node
import sharp from 'sharp';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { findUnprintableCharacters, generateBiographyPDF } from '@/lib/pdf-export';
import { loadPdfJs } from '@/lib/server/render-pdf-first-page-jpeg';

/** Il libro vero, generato e riletto con pdf.js: finti sono solo il database e l'archivio delle foto. */
vi.mock('@/lib/supabase', () => ({ supabase: {} }));

type Row = Record<string, unknown>;
const SENTENCE = 'Mio padre lavorava alla ferrovia e tornava la sera con le mani nere di carbone. ';
const MARGIN_PT = 18 * 2.8346;
let photo: Buffer;

function client(tables: Record<string, Row[]>, failing: string[] = []) {
  const query = (table: string) => {
    let rows = [...(tables[table] ?? [])];
    const error = failing.includes(table) ? { message: 'rete' } : null;
    const result = (data: unknown) => ({ data: error ? null : data, error });
    const b: Record<string, unknown> = {};
    for (const name of ['select', 'order', 'limit']) b[name] = () => b;
    b.eq = (col: string, val: unknown) => ((rows = rows.filter((r) => r[col] === val)), b);
    b.in = (col: string, vals: unknown[]) => ((rows = rows.filter((r) => vals.includes(r[col]))), b);
    b.maybeSingle = async () => result(rows[0] ?? null);
    b.then = (resolve: (v: unknown) => unknown) => resolve(result(rows));
    return b;
  };
  return {
    from: query,
    storage: {
      from: () => ({ createSignedUrl: async (p: string) => ({ data: { signedUrl: `mem://${p}` }, error: null }) }),
    },
  };
}

interface Options {
  bio?: Row;
  text?: string;
  structure?: Row;
  photos?: Row[];
  cover?: string;
  failing?: string[];
  /** La scheda non esiste più. */
  gone?: boolean;
  /** L'originale, quando il libro è un'edizione: le foto sono le sue. */
  original?: Row;
  lang?: string;
}

function setup(o: Options) {
  const bio = {
    id: 'b',
    title: 'La mia vita',
    author_name: 'Anna Bianchi',
    biography_type: 'autobiography',
    biography_mode: 'freeflow',
    content: {},
    content_freeflow: o.text ?? 'Testo.',
    created_at: '2026-11-02T10:00:00Z',
    status: 'draft',
    record_language_tag: o.lang ?? 'it',
    ...o.bio,
  };
  const media = [{ id: 'c', file_url: 'c', layout: o.cover ?? 'cover' }, ...(o.photos ?? [])];
  const fake = client(
    {
      biographies: o.gone ? [] : [bio, ...(o.original ? [o.original] : [])],
      biography_media: media.map((m, i) => ({
        id: `m${i}`,
        biography_id: o.original?.id ?? 'b',
        caption: null,
        ...m,
      })),
      biography_book_structure: o.structure ? [{ biography_id: 'b', ...o.structure }] : [],
    },
    o.failing
  ) as never;
  return { bio, fake };
}

async function book(o: Options) {
  const { bio, fake } = setup(o);
  const buffer = await generateBiographyPDF(bio as never, { client: fake, language: o.lang ?? 'it', output: 'buffer' });
  const bytes = buffer.byteLength;
  const pdfjs = await loadPdfJs();
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buffer) }).promise;
  const pages = [];
  for (let n = 1; n <= doc.numPages; n += 1) {
    const page = await doc.getPage(n);
    const items = (await page.getTextContent()).items.filter((i) => 'str' in i) as Array<{
      str: string;
      width: number;
      transform: number[];
    }>;
    const lines = new Map<number, string>();
    for (const i of items) lines.set(i.transform[5], (lines.get(i.transform[5]) ?? '') + i.str);
    pages.push({ page, items: items.filter((i) => i.str.trim()), text: [...lines.values()].join('\n'), width: page.view[2] });
  }
  return { pages, bytes, pdfjs };
}

beforeAll(async () => {
  photo = await sharp({ create: { width: 90, height: 60, channels: 3, background: '#355a7a' } }).jpeg().toBuffer();
});

beforeEach(() => {
  vi.stubGlobal('fetch', async (url: unknown) =>
    String(url).includes('manca')
      ? new Response(null, { status: 404 })
      : new Response(new Uint8Array(photo), { headers: { 'content-type': 'image/jpeg' } })
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('il testo del libro', () => {
  it('resta nero quando un paragrafo continua alla pagina dopo, e il numero di pagina compare una volta', async () => {
    const { pages, pdfjs } = await book({ text: SENTENCE.repeat(60) });
    const second = pages[4];
    expect(second.items.filter((i) => i.str === '2')).toHaveLength(1);
    const ops = await second.page.getOperatorList();
    let color = '';
    const colors: string[] = [];
    ops.fnArray.forEach((fn, i) => {
      if (fn === pdfjs.OPS.setFillRGBColor) color = String(ops.argsArray[i]);
      if (fn === pdfjs.OPS.showText) colors.push(color);
    });
    expect(colors.length).toBeGreaterThan(10);
    // Il primo testo della pagina è il numero, grigio; tutto il resto ha un solo colore, diverso.
    expect(new Set(colors.slice(1)).size).toBe(1);
    expect(colors[1]).not.toBe(colors[0]);
  });

  it('mantiene i livelli degli elenchi e gli stili nelle voci', async () => {
    const { pages } = await book({ text: '- primo **forte**\n- secondo\n  - figlio uno\n  - figlio due\n- terzo' });
    const page = pages[3];
    expect(page.text).toContain('• primo forte\n• secondo\n• figlio uno\n• figlio due\n• terzo');
    const x = (word: string) => page.items.find((i) => i.str.includes(word))!.transform[4];
    expect(x('figlio uno')).toBeGreaterThan(x('secondo') + 10);
    expect(x('terzo')).toBe(x('secondo'));
  });

  it('il grassetto non esce dal margine', async () => {
    const { pages } = await book({ text: `**${SENTENCE.repeat(12).trim()}**` });
    for (const i of pages[3].items) expect(i.transform[4] + i.width).toBeLessThanOrEqual(pages[3].width - MARGIN_PT + 1);
  });

  it('toglie i segni non stampabili senza lasciare buchi e li elenca', async () => {
    const text = 'Un cuore ❤️ e una faccina 😀. Fine';
    const { pages } = await book({ text });
    expect(pages[3].text).toContain('Un cuore e una faccina. Fine');
    expect(
      await findUnprintableCharacters(
        { id: 'b', title: '山', author_name: '', content: {}, content_freeflow: text, created_at: '' },
        setup({ text }).fake
      )
    ).toEqual(['山', '❤️', '😀']);
  });

  it('scrive i titoli delle vecchie sezioni nella lingua del libro', async () => {
    const { pages } = await book({
      lang: 'it',
      bio: { biography_mode: 'sections', content: { childhood: { text: 'Testo' } } },
    });
    expect(pages[4].text).not.toMatch(/Childhood/);
  });
});

describe('dedica, epigrafe e copertina', () => {
  it('una dedica o una fonte lunga resta dentro la pagina', async () => {
    const { pages } = await book({
      structure: {
        dedication_enabled: true,
        dedication_content: SENTENCE.repeat(60),
        epigraph_enabled: true,
        epigraph_content: 'Ricordare è vivere',
        epigraph_source: SENTENCE.repeat(3),
      },
    });
    const words = pages.flatMap((p) => p.text.match(/carbone/g) ?? []);
    expect(words).toHaveLength(63);
    for (const p of pages) {
      for (const i of p.items) {
        expect(i.transform[4]).toBeGreaterThan(MARGIN_PT - 25);
        expect(i.transform[4] + i.width).toBeLessThan(p.width - MARGIN_PT + 25);
        expect(i.transform[5]).toBeGreaterThan(20);
      }
    }
  });

  it('una copertina con altre proporzioni non si deforma', async () => {
    const { pages, pdfjs } = await book({ cover: 'cover_a5' });
    const ops = await pages[0].page.getOperatorList();
    const at = ops.fnArray.indexOf(pdfjs.OPS.paintImageXObject);
    const matrix = ops.argsArray[ops.fnArray.lastIndexOf(pdfjs.OPS.transform, at)] as number[];
    expect(matrix[0] / matrix[3]).toBeCloseTo(90 / 60, 2);
  });
});

describe('retro di copertina', () => {
  const back = async (o: Options) => (await book(o)).pages.at(-1)!.text;

  it('segue la licenza scelta', async () => {
    const text = await back({ bio: { rights_statement_uri: 'https://creativecommons.org/licenses/by-nc-sa/4.0/' } });
    expect(text).toContain('Alcuni diritti riservati: CC BY-NC-SA 4.0');
    expect(text).toContain('creativecommons.org/licenses/by-nc-sa/4.0/');
    expect(text).not.toContain('proprietà esclusiva');
  });

  it('senza licenza dice «Tutti i diritti riservati» nella lingua del libro', async () => {
    expect(await back({})).toContain('Tutti i diritti riservati.');
    expect(await back({ lang: 'de' })).toContain('Alle Rechte vorbehalten.');
  });
});

describe('un libro incompleto non si crea', () => {
  it.each([
    ['una foto non si scarica', { photos: [{ file_url: 'manca', layout: 'two-vertical' }, { file_url: 'x', layout: 'two-vertical' }] }, 'PHOTO_UNAVAILABLE'],
    ['la copertina non si scarica', { photos: [{ file_url: 'manca', layout: 'cover_a5' }] }, 'PHOTO_UNAVAILABLE'],
    ['le foto non si leggono', { failing: ['biography_media'] }, 'PHOTO_UNAVAILABLE'],
    ['la scheda con identificativo e diritti non si legge', { failing: ['biographies'] }, 'RECORD_UNAVAILABLE'],
    ['la scheda non esiste più', { gone: true }, 'RECORD_UNAVAILABLE'],
    [
      "le didascalie dell'edizione non si leggono",
      {
        bio: { translation_of: 'orig' },
        original: { id: 'orig', translation_of: null, um_id: 'um0000k3nq7fx2mvp4' },
        photos: [{ file_url: 'x', layout: 'full-page' }],
        failing: ['biography_edition_captions'],
      },
      'PHOTO_UNAVAILABLE',
    ],
    ['le parti del libro non si leggono', { failing: ['biography_book_structure'] }, 'BOOK_PARTS_UNAVAILABLE'],
  ])('%s', async (_name, options, message) => {
    await expect(book(options as Options)).rejects.toThrow(message);
  });
});

it('non scrive nulla del libro nei registri', async () => {
  const written = (['log', 'info', 'debug', 'warn', 'error'] as const).map((level) => vi.spyOn(console, level).mockImplementation(() => {}));
  await book({ cover: 'cover_a5' });
  expect(JSON.stringify(written.flatMap((spy) => spy.mock.calls))).not.toMatch(/La mia vita|Anna Bianchi/);
});

it('un libro di solo testo resta leggero, perché è compresso', async () => {
  expect((await book({})).bytes).toBeLessThan(200_000);
});
