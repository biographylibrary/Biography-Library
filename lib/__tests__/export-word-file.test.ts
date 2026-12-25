// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import JSZip from 'jszip';
import mammoth from 'mammoth';

const saved: Array<{ blob: Blob; name: string }> = [];
vi.mock('file-saver', () => ({ saveAs: (blob: Blob, name: string) => saved.push({ blob, name }) }));

import { exportAsDOCX, exportAsPlainText } from '@/lib/export-utils';
import { exportFileBase } from '@/lib/export-file-name';

function bytes(blob: Blob): Promise<Buffer> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(Buffer.from(new Uint8Array(reader.result as ArrayBuffer)));
    reader.readAsArrayBuffer(blob);
  });
}

const biography = {
  title: 'Größe & città',
  author_name: 'Anna Bianchi',
  created_at: '2026-11-02T10:00:00Z',
  biography_mode: 'freeflow' as const,
  content: {},
  content_freeflow: 'Vedi [il sito](https://example.org/foto).\n\n> Citazione\n\n8. otto\n9. nove',
  record_language_tag: 'it-CH',
};

async function word(overrides = {}, parts?: Parameters<typeof exportAsDOCX>[3]) {
  await exportAsDOCX({ ...biography, ...overrides }, [], false, parts);
  const { blob, name } = saved[0];
  const buffer = await bytes(blob);
  const zip = await JSZip.loadAsync(buffer);
  return {
    name,
    html: (await mammoth.convertToHtml({ buffer })).value,
    xml: await zip.file('word/document.xml')!.async('string'),
    styles: await zip.file('word/styles.xml')!.async('string'),
    numbering: await zip.file('word/numbering.xml')!.async('string'),
  };
}

beforeEach(() => {
  saved.length = 0;
});

describe('file Word scaricato', () => {
  it('scrive autore e data nella lingua del testo, senza «By»', async () => {
    const { html, styles } = await word();
    expect(html).toContain('<p>Anna Bianchi</p><p>2 novembre 2026</p>');
    expect(html).not.toContain('By ');
    expect(styles).toContain('w:val="it-CH"');
  });

  it('per un memorial mette la persona ricordata e chi scrive', async () => {
    const { html } = await word({ biography_type: 'memorial', subject_name: 'Käthe', record_language_tag: 'de' });
    expect(html).toContain('<p>Käthe</p><p>Geschrieben von Anna Bianchi</p><p>2. November 2026</p>');
  });

  it('conserva i collegamenti, rientra le citazioni e rispetta il primo numero di un elenco', async () => {
    const { html, xml, numbering } = await word();
    expect(html).toContain('<a href="https://example.org/foto">il sito</a>');
    expect(xml).toMatch(/w:ind w:left="720"\/>(?:(?!<\/w:p>).)*Citazione/);
    // Dalla voce «otto» alla sua numerazione: deve partire da 8.
    const paragraph = xml.split('</w:p>').find((p) => p.includes('>otto<'))!;
    const numId = /w:numId w:val="(\d+)"/.exec(paragraph)![1];
    const abstractId = new RegExp(`<w:num w:numId="${numId}"[^>]*>.*?<w:abstractNumId w:val="(\\d+)"`).exec(numbering)![1];
    const abstract = numbering.split('</w:abstractNum>').find((n) => n.includes(`<w:abstractNum w:abstractNumId="${abstractId}"`))!;
    expect(/<w:start w:val="(\d+)"/.exec(abstract)![1]).toBe('8');
  });

  it('porta dedica ed epilogo prima e dopo il testo', async () => {
    const { html } = await word({}, {
      front: [{ title: 'Dedica', text: '<p>A mia <strong>madre</strong></p>' }],
      back: [{ title: 'Epilogo', text: 'Fine', source: 'Anonimo' }],
    });
    const at = (text: string) => html.indexOf(text);
    expect(at('A mia <strong>madre</strong>')).toBeGreaterThan(-1);
    expect(at('Dedica')).toBeLessThan(at('Vedi'));
    expect(at('Vedi')).toBeLessThan(at('Epilogo'));
    expect(html).toContain('— Anonimo');
  });

  it('il nome del file tiene accenti e altre scritture', async () => {
    const { name } = await word();
    expect(name).toMatch(/^größe-città_\d{4}-\d{2}-\d{2}\.docx$/);
    expect(exportFileBase('Моя жизнь')).toBe('моя-жизнь');
    expect(exportFileBase('  «?» ')).toBe('biography');
    expect(exportFileBase('山田の人生')).toBe('山田の人生');
  });

  it('anche il testo semplice ha autore e data nella lingua del testo', async () => {
    await exportAsPlainText({ ...biography, record_language_tag: 'fr' }, [], false);
    const text = (await bytes(saved[0].blob)).toString('utf8');
    expect(text).toContain('Anna Bianchi\n2 novembre 2026');
    expect(text).not.toMatch(/By |Created:/);
    // Il numero di una voce può essere un anno: nel testo semplice non deve sparire.
    expect(text).toMatch(/8\. otto\n+9\. nove/);
  });
});
