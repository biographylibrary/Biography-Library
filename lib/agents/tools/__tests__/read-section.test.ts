import { describe, expect, it } from 'vitest';
import { executeEchoTool, readDocumentPart } from '@/lib/agents/tools/echo-tools';
import { createFakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

const paragraph = (n: number) => `Paragrafo ${n}. ${'parola '.repeat(60).trim()}.`;
const LONG = [
  '# Infanzia',
  ...Array.from({ length: 150 }, (_, i) => paragraph(i)),
  '# La guerra',
  'Il nonno Ettore tornò a piedi da Trieste.',
].join('\n\n');

const read = async (row: Record<string, unknown>, args: Record<string, unknown> = {}) => {
  const { client } = createFakeDb({ biographies: [{ id: 'bio', ...row }] });
  const result = await executeEchoTool('read_section', JSON.stringify(args), {
    serviceClient: client,
    userId: 'u',
    biographyId: 'bio',
  });
  return JSON.parse(result.content);
};

describe('read_section', () => {
  it('un foglio lungo si legge tutto, parte dopo parte, senza perdere né ripetere niente', async () => {
    let offset: number | null = 0;
    let text = '';
    let parts = 0;
    while (offset !== null) {
      const part = await read({ content_freeflow: LONG, content: {} }, { offset });
      text += part.text;
      offset = part.nextOffset;
      parts += 1;
      expect(parts).toBeLessThan(10);
    }
    expect(parts).toBeGreaterThan(1);
    expect(text).toBe(LONG);
  });

  it('dichiara i capitoli con la loro posizione, così si salta a quello giusto', async () => {
    const first = await read({ content_freeflow: LONG, content: {} });
    expect(first.chapters.map((c: { title: string }) => c.title)).toEqual(['Infanzia', 'La guerra']);
    const war = await read({ content_freeflow: LONG, content: {} }, { offset: first.chapters[1].offset });
    expect(war.text.startsWith('# La guerra')).toBe(true);
    expect(war.nextOffset).toBeNull();
  });

  it('cerca un nome e legge dal suo paragrafo, o dice che non c\'è', async () => {
    const hit = await read({ content_freeflow: LONG, content: {} }, { find: 'ettore' });
    expect(hit.text).toBe('Il nonno Ettore tornò a piedi da Trieste.');
    const miss = await read({ content_freeflow: LONG, content: {} }, { find: 'Berlino' });
    expect(miss).toMatchObject({ found: false, totalCharacters: LONG.length });
    expect(miss.text).toBeUndefined();
  });

  it('senza foglio unico legge il testo rimasto nelle vecchie sezioni', async () => {
    const part = await read({
      content_freeflow: null,
      content: { childhood: { text: 'Ricordo del cortile.', todo: false, audioTranscript: '' } },
    });
    expect(part.text).toContain('Ricordo del cortile.');
  });

  it('argomenti strani non fanno cadere la lettura', () => {
    for (const offset of [-5, 'x', null, 1.7, 1e9]) {
      expect(readDocumentPart('Breve.', { offset })).toMatchObject({ nextOffset: null });
    }
    expect(readDocumentPart('', {})).toMatchObject({ text: '', nextOffset: null });
  });

  it('se la biografia non si legge restituisce un errore, non un testo vuoto', async () => {
    const { client } = createFakeDb({ biographies: [] });
    const result = await executeEchoTool('read_section', '{}', { serviceClient: client, userId: 'u', biographyId: 'bio' });
    expect(JSON.parse(result.content)).toHaveProperty('error');
  });
});
