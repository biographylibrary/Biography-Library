// @vitest-environment jsdom
/** Importazione da file veri, costruiti qui. */
import { Document, ExternalHyperlink, FootnoteReferenceRun, HeadingLevel, ImageRun, Packer, Paragraph, TextRun } from 'docx';
import { describe, expect, it, vi } from 'vitest';
import { parsePastedText, parseTextFile, parseTextFiles } from '@/lib/text-import-parser';

// Nel browser mammoth legge un ArrayBuffer; la versione per Node vuole un Buffer. Stessa lettura.
vi.mock('mammoth', async () => {
  const actual = await vi.importActual<{
    default: { convertToHtml: (i: unknown, o?: unknown) => Promise<unknown> };
  }>('mammoth');
  const convertToHtml = ({ arrayBuffer }: { arrayBuffer: ArrayBuffer }, options?: unknown) =>
    actual.default.convertToHtml({ buffer: Buffer.from(arrayBuffer) }, options);
  return { default: { convertToHtml }, convertToHtml };
});

const file = (name: string, bytes: Uint8Array | string): File => {
  const data = typeof bytes === 'string' ? new TextEncoder().encode(bytes) : bytes;
  const made = new File([data as BlobPart], name);
  // jsdom non ha File.arrayBuffer né File.text.
  Object.defineProperty(made, 'arrayBuffer', { value: async () => Uint8Array.from(data).buffer });
  Object.defineProperty(made, 'text', { value: async () => new TextDecoder().decode(data) });
  return made;
};
const latin1 = (text: string) => Uint8Array.from(Buffer.from(text, 'latin1'));
const read = async (name: string, bytes: Uint8Array | string) => parseTextFile(file(name, bytes), 'it');

describe('txt', () => {
  const text = 'Perché è così?';
  it.each([
    ['Windows-1252', latin1(text)],
    ['UTF-8', new TextEncoder().encode(text)],
    ['UTF-8 con segno', new TextEncoder().encode(`\uFEFF${text}`)],
    ['UTF-16', Uint8Array.from(Buffer.from(`\uFEFF${text}`, 'utf16le'))],
    ['UTF-16 senza segno', Uint8Array.from(Buffer.from(text, 'utf16le'))],
  ])('%s: gli accenti restano', async (_name, bytes) => {
    expect((await read('a.txt', bytes)).content).toBe(text);
  });

  it('un file Word rinominato si respinge', async () => {
    await expect(read('a.txt', latin1('PK\u0003\u0004\u0014\u0000\u0000'))).rejects.toThrow('READ_ERROR');
  });

  it('senza righe vuote, ogni riga è un paragrafo', async () => {
    expect((await read('a.txt', 'Uno.\r\nDue.')).content).toBe('Uno.\n\nDue.');
  });

  it.each(['## Infanzia', '=== Infanzia ===', '--- Infanzia ---'])('«%s»: il testo prima resta', async (heading) => {
    const { sections } = await read('a.txt', `Premessa.\n\n${heading}\n\nNacqui a Lugano.`);
    expect(sections?.map((s) => [s.title, s.content])).toEqual([
      ['', 'Premessa.'],
      ['Infanzia', 'Nacqui a Lugano.'],
    ]);
  });
});

describe('rtf', () => {
  it('conserva paragrafi, grassetto, titoli ed elenchi', async () => {
    const rtf = String.raw`{\rtf1\ansi\ansicpg1252{\fonttbl\f0\fswiss Helvetica;}
{\*\listtable{\list\listtemplateid1{\listlevel\levelnfc23{\leveltext\'01\uc0\u8226 ;}{\levelnumbers;}}\listid1}}
{\*\listoverridetable{\listoverride\listid1\listoverridecount0\ls1}}
\pard\f0\b\fs40 Capitolo primo\par
\pard\b0\fs24 Mio nonno \b nacque\b0  a Lugano, perch\'e9 s\'ec.\par
\pard Seconda riga.\par}`;
    const { sections } = await read('a.rtf', latin1(rtf));
    expect(sections).toHaveLength(1);
    expect(sections?.[0]).toMatchObject({
      title: 'Capitolo primo',
      content: 'Mio nonno **nacque** a Lugano, perché sì.\n\nSeconda riga.',
    });
  });
});

describe('docx', () => {
  const docx = async (children: Paragraph[], footnotes = {}) =>
    new Uint8Array(await Packer.toBuffer(new Document({ footnotes, sections: [{ children }] })));

  it('titolo con a capo, collegamento, nota e avviso delle foto', async () => {
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );
    const bytes = await docx(
      [
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          children: [new TextRun('Il lavoro'), new TextRun({ text: 'in fabbrica', break: 1 })],
        }),
        new Paragraph({
          children: [
            new TextRun('Vedi '),
            new ExternalHyperlink({ link: 'https://example.org/a', children: [new TextRun('il sito')] }),
            new TextRun({ text: ' oggi', bold: true }),
            new FootnoteReferenceRun(1),
          ],
        }),
        new Paragraph({ children: [new ImageRun({ data: png, transformation: { width: 10, height: 10 } })] }),
      ],
      { 1: { children: [new Paragraph('Nota del paese.')] } }
    );
    const parsed = await read('a.docx', bytes);
    expect(parsed.sections?.map((s) => s.title)).toEqual(['Il lavoro in fabbrica']);
    const content = parsed.sections?.[0].content ?? '';
    expect(content).toContain('[il sito](https://example.org/a)');
    expect(content).toContain('Nota del paese.');
    expect(content).not.toContain('↑');
    expect(parsed.warnings).toContain('images');

    const together = await parseTextFiles([file('a.docx', bytes), file('b.txt', 'Altro.')], 'it');
    expect(together.warnings).toContain('images');
  });

  it('con «--- Titolo ---» premessa e grassetto restano', async () => {
    const { sections } = await read(
      'a.docx',
      await docx([
        new Paragraph('Premessa.'),
        new Paragraph('--- Infanzia ---'),
        new Paragraph({ children: [new TextRun({ text: 'Nacqui', bold: true }), new TextRun(' a Lugano.')] }),
      ])
    );
    expect(sections?.map((s) => [s.title, s.content])).toEqual([
      ['', 'Premessa.'],
      ['Infanzia', '**Nacqui** a Lugano.'],
    ]);
  });
});

it('le righe incollate restano separate', () => {
  expect(parsePastedText('Prima riga<div>Seconda riga</div><div>Terza riga</div>', 'it').content).toBe(
    'Prima riga\n\nSeconda riga\n\nTerza riga'
  );
});
