import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/supabase', () => ({ supabase: {} }));

import { translations } from '@/lib/i18n/translations';
import { answeredIn, nextInTheme, questionKey, resumePoint, THEMES } from '@/lib/story/path';
import { MEMORIAL_QUESTIONS } from '@/lib/story/memorial-questions';
import { QUESTIONS_PER_THEME, STORY_QUESTIONS } from '@/lib/story/questions';
import {
  blockSource,
  mergeSheets,
  placeStory,
  readChapters,
  replaceBlock,
  storyParagraphs,
  textChanges,
} from '@/lib/story/sheet';
import { speechChunks } from '@/lib/story/read-aloud';
import type { Story } from '@/lib/story/stories';

const story = (id: string, body: string, key: string | null = null): Story => ({
  id,
  body,
  question_key: key,
  question: '',
});

describe('capitoli', () => {
  const childhood = translations.it.sectionTitles.childhood;
  const career = translations.it.sectionTitles.career;

  it('un racconto sull’infanzia va nel suo capitolo anche se arriva dopo il lavoro', () => {
    const work = placeStory('', 'Facevo il fornaio.', 3, career);
    const both = placeStory(work, 'Sono nata a Locarno.', 0, childhood);
    expect(both).toBe(`# ${childhood}\n\nSono nata a Locarno.\n\n# ${career}\n\nFacevo il fornaio.`);
    expect(placeStory(both, 'Avevo un cane.', 0, childhood)).toBe(
      `# ${childhood}\n\nSono nata a Locarno.\n\nAvevo un cane.\n\n# ${career}\n\nFacevo il fornaio.`
    );
  });
  it('riconosce il capitolo anche se il titolo è in un’altra lingua', () => {
    const sheet = `# ${translations.de.sectionTitles.childhood}\n\nUno`;
    expect(placeStory(sheet, 'Due', 0, childhood)).toBe(`${sheet}\n\nDue`);
  });
  it('senza domanda va negli altri racconti, sempre in fondo', () => {
    const other = translations.it.tell.otherChapter;
    const sheet = placeStory('', 'Ritrovato', null, other);
    expect(placeStory(sheet, 'Lavoro', 3, career)).toBe(
      `# ${career}\n\nLavoro\n\n# ${other}\n\nRitrovato`
    );
  });
  it('non tocca il testo e i capitoli scritti dall’autore', () => {
    const sheet = 'Dedica\n\n# La casa sul lago\n\nTesto mio';
    expect(placeStory(sheet, 'Nato qui', 0, childhood)).toBe(`${sheet}\n\n# ${childhood}\n\nNato qui`);
  });
  it('le parole dette non diventano formattazione', () => {
    expect(storyParagraphs('# uno\ndue')).toEqual(['\\# uno', 'due']);
  });
});

describe('rilettura e cambiamenti', () => {
  const known = story('a', 'Primo racconto\ndi due righe', 'childhood-1');
  const sheet = `Inizio mio\n\n# ${translations.it.sectionTitles.childhood}\n\nPrimo racconto\n\ndi due righe\n\nAggiunta del nipote`;

  it('divide in capitoli e riconosce i racconti ancora com’erano', () => {
    const [opening, chapter] = readChapters(sheet, [known]);
    expect(opening).toMatchObject({ title: '', blocks: [{ story: null, paragraphs: ['Inizio mio'] }] });
    expect(chapter.blocks.map((b) => b.story?.id ?? null)).toEqual(['a', null]);
    expect(blockSource(chapter.blocks[0])).toBe(known.body);
  });
  it('un racconto corretto a mano si legge com’è nel foglio', () => {
    const edited = sheet.replace('di due righe', 'di tre righe');
    expect(readChapters(edited, [known])[1].blocks).toHaveLength(1);
    expect(blockSource(readChapters(edited, [known])[1].blocks[0])).toContain('di tre righe');
  });
  it('sostituisce solo il riquadro scelto, o dice che non c’è più', () => {
    const block = readChapters(sheet, [known])[1].blocks[0];
    expect(replaceBlock(sheet, block, 'Nuovo')).toBe(
      sheet.replace('Primo racconto\n\ndi due righe', 'Nuovo')
    );
    expect(replaceBlock('Altro', block, 'Nuovo')).toBeNull();
  });
  it('eliminato l’ultimo racconto, sparisce anche il titolo vuoto', () => {
    const one = placeStory('Dedica', known.body, 0, translations.it.sectionTitles.childhood);
    const block = readChapters(one, [known])[1].blocks[0];
    expect(replaceBlock(one, block, null)).toBe('Dedica');
  });
});

describe('correzione detta a voce', () => {
  it('mostra le frasi intere e segna solo le parole nuove', () => {
    expect(textChanges('Pioveva. Nata a Lugano nel 1940.', 'Pioveva. Nata a Locarno nel 1942.')).toEqual([
      {
        before: 'Nata a Lugano nel 1940.',
        after: [
          { words: 'Nata a', isNew: false },
          { words: 'Locarno', isNew: true },
          { words: 'nel', isNew: false },
          { words: '1942.', isNew: true },
        ],
      },
    ]);
  });
  it('una frase tolta si vede solo nel prima', () => {
    expect(textChanges('Uno. Due. Tre.', 'Uno. Tre.')).toEqual([{ before: 'Due.', after: [] }]);
    expect(textChanges('Uno. Due.', 'Uno. Due.')).toEqual([]);
  });
});

describe('unione con un editor aperto altrove', () => {
  const base = 'Uno\n\nDue\n\nTre';
  it('porta un racconto nuovo senza toccare ciò che si stava scrivendo', () => {
    expect(mergeSheets(base, 'Uno scritto\n\nDue\n\nTre', 'Uno\n\nDue\n\nRacconto\n\nTre')).toBe(
      'Uno scritto\n\nDue\n\nRacconto\n\nTre'
    );
  });
  it('porta correzioni ed eliminazioni fatte dal telefono', () => {
    expect(mergeSheets(base, `${base}\n\nMio`, 'Uno\n\nDue corretto')).toBe('Uno\n\nDue corretto\n\nMio');
  });
  it('se lo stesso paragrafo è cambiato da entrambe le parti restano tutti e due', () => {
    const merged = mergeSheets(base, 'Uno\n\nDue mio\n\nTre', 'Uno\n\nDue suo\n\nTre');
    expect(merged).toContain('Due mio');
    expect(merged).toContain('Due suo');
  });
  it('con più separatori uguali ogni novità va al suo posto', () => {
    const scenes = 'Uno\n\n***\n\nDue\n\n***\n\nTre';
    expect(mergeSheets(scenes, `${scenes}\n\nMio`, 'Uno\n\n***\n\nDue\n\nTre')).toBe('Uno\n\n***\n\nDue\n\nTre\n\nMio');
    expect(mergeSheets(scenes, `Mio\n\n${scenes}`, `${scenes}\n\n***\n\nQuattro`)).toBe(
      `Mio\n\n${scenes}\n\n***\n\nQuattro`
    );
  });
  it('senza modifiche locali prende il testo del server; una novità già presente non si ripete', () => {
    expect(mergeSheets(base, base, 'Nuovo')).toBe('Nuovo');
    expect(mergeSheets(base, `${base}\n\nX`, `${base}\n\nX`)).toBe(`${base}\n\nX`);
  });
});

it('la lettura ad alta voce non perde parole', () => {
  const text = 'Sono nata a Locarno. «Che freddo!» disse mia madre.\nPoi il treno partì';
  for (const sizes of [undefined, [10, 40]])
    expect(speechChunks(text, sizes).join(' ').replace(/\s+/g, ' ')).toBe(text.replace(/\s+/g, ' '));
});

describe('percorso delle domande', () => {
  it('ogni lingua ha tutte le domande', () => {
    for (const themes of [STORY_QUESTIONS, MEMORIAL_QUESTIONS].flatMap((set) => Object.values(set)))
      for (const theme of THEMES) {
        expect(themes[theme]).toHaveLength(QUESTIONS_PER_THEME);
        expect(themes[theme].every((q) => q.trim().length > 5)).toBe(true);
      }
  });
  it('comincia dalla prima e riprende dopo l’ultima risposta', () => {
    expect(resumePoint([])).toEqual({ theme: 0, question: 0 });
    const known = [story('1', 'x', 'family-3'), story('2', 'y', null)];
    expect(resumePoint(known)).toEqual({ theme: 1, question: 3 });
    expect(answeredIn(1, known)).toBe(1);
  });
  it('salta le risposte date e finisce quando non ne restano', () => {
    const all = THEMES.flatMap((_, theme) =>
      Array.from({ length: QUESTIONS_PER_THEME }, (_x, question) =>
        story(`${theme}-${question}`, 'x', questionKey({ theme, question }))
      )
    );
    expect(resumePoint(all)).toBeNull();
    expect(nextInTheme({ theme: 0, question: 2 }, all.filter((s) => s.id !== '0-1'))).toEqual({
      theme: 0,
      question: 1,
    });
  });
});
