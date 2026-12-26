import { escapeMarkdownBlockLine, storedToArchiveMarkdown, storedToPlainText } from '@/lib/archive-markdown';
import { translations } from '@/lib/i18n/translations';
import { nfc } from '@/lib/nfc';
import { THEMES } from '@/lib/story/path';
import { splitSentences } from '@/lib/story/sentences';
import type { Story } from '@/lib/story/stories';

/**
 * Il foglio visto come elenco di paragrafi. Racconti, correzioni e unione con un
 * editor aperto altrove lavorano tutti su paragrafi interi, mai su pezzi di parola.
 */
const HEADING = /^#\s+(.+)$/;
/** Oltre questa lunghezza il testo senza racconti si divide in più riquadri. */
const TEXT_BLOCK_CHARS = 1200;

export function toParagraphs(sheet: string): string[] {
  return storedToArchiveMarkdown(sheet ?? '')
    .replace(/^(#\s+.+)\n(?!\n)/gm, '$1\n\n')
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trimEnd())
    .filter((paragraph) => paragraph.trim());
}

const toSheet = (paragraphs: string[]) => paragraphs.join('\n\n');

/** Le parole dette, nel formato del foglio: un paragrafo per ogni a capo. */
export function storyParagraphs(body: string): string[] {
  return nfc(body)
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map(escapeMarkdownBlockLine);
}

function find(list: string[], wanted: string[], from = 0): number {
  if (!wanted.length) return -1;
  for (let i = from; i + wanted.length <= list.length; i += 1) {
    if (wanted.every((paragraph, n) => list[i + n] === paragraph)) return i;
  }
  return -1;
}

const titleOf = (paragraph: string) => {
  // Si legge la riga intera: da solo, un titolo come «1946. La guerra» sembrerebbe un elenco.
  return HEADING.test(paragraph) ? storedToPlainText(paragraph.split('\n')[0]).trim() : null;
};

/** Posto del capitolo nel percorso, in qualunque lingua sia scritto il titolo; -1 se è un capitolo dell'autore. */
function chapterOrder(title: string): number {
  const same = (name: string) => name.trim().toLowerCase() === title.toLowerCase();
  const theme = THEMES.findIndex((key) =>
    Object.values(translations).some((t) => same(t.sectionTitles[key]))
  );
  if (theme >= 0) return theme;
  return Object.values(translations).some((t) => same(t.tell.otherChapter)) ? THEMES.length : -1;
}

/** Mette il racconto in fondo al suo capitolo; se il capitolo non c'è, lo crea nell'ordine del percorso. */
export function placeStory(
  sheet: string,
  body: string,
  theme: number | null,
  chapterTitle: string
): string {
  const list = toParagraphs(sheet);
  const order = theme ?? THEMES.length;
  const heads = list.flatMap((paragraph, at) => {
    const title = titleOf(paragraph);
    return title === null ? [] : [{ at, order: chapterOrder(title) }];
  });
  const mine = heads.findIndex((head) => head.order === order);
  const text = storyParagraphs(body);
  if (mine >= 0) {
    list.splice(heads[mine + 1]?.at ?? list.length, 0, ...text);
  } else {
    const later = heads.find((head) => head.order > order);
    list.splice(later?.at ?? list.length, 0, `# ${chapterTitle}`, ...text);
  }
  return toSheet(list);
}

/** Un riquadro della rilettura: un racconto ancora com'era, oppure altro testo del foglio. */
export interface Block {
  paragraphs: string[];
  story: Story | null;
}

export interface Chapter {
  /** Vuoto per il testo che viene prima del primo capitolo. */
  title: string;
  blocks: Block[];
}

export function readChapters(sheet: string, stories: Story[]): Chapter[] {
  const list = toParagraphs(sheet);
  const left = stories.map((story) => ({ story, paragraphs: storyParagraphs(story.body) }));
  const chapters: Chapter[] = [];
  let i = 0;
  while (i < list.length) {
    const title = titleOf(list[i]);
    if (title !== null) {
      chapters.push({ title, blocks: [] });
      i += 1;
      continue;
    }
    if (!chapters.length) chapters.push({ title: '', blocks: [] });
    const { blocks } = chapters[chapters.length - 1];
    const known = left.findIndex(({ paragraphs }) => find(list.slice(i, i + paragraphs.length), paragraphs) === 0);
    if (known >= 0) {
      const [block] = left.splice(known, 1);
      blocks.push(block);
      i += block.paragraphs.length;
      continue;
    }
    const last = blocks[blocks.length - 1];
    if (last && !last.story && toSheet(last.paragraphs).length + list[i].length < TEXT_BLOCK_CHARS) {
      last.paragraphs.push(list[i]);
    } else {
      blocks.push({ paragraphs: [list[i]], story: null });
    }
    i += 1;
  }
  return chapters.filter((chapter) => chapter.blocks.length);
}

/** Lo stesso riquadro in due letture del foglio: il racconto per identificativo, il resto per testo. */
export function sameBlock(a: Block, b: Block): boolean {
  if (a.story || b.story) return a.story?.id === b.story?.id;
  return toSheet(a.paragraphs) === toSheet(b.paragraphs);
}

/** Testo su cui si lavora: le parole dette, oppure il testo del foglio con la sua formattazione. */
export function blockSource(block: Block): string {
  return block.story ? block.story.body : toSheet(block.paragraphs);
}

/** Sostituisce il riquadro (o lo toglie, con `null`). `null` se nel frattempo il foglio è cambiato lì. */
export function replaceBlock(sheet: string, block: Block, source: string | null): string | null {
  const list = toParagraphs(sheet);
  const at = find(list, block.paragraphs);
  if (at < 0) return null;
  const next = source === null ? [] : block.story ? storyParagraphs(source) : toParagraphs(source);
  list.splice(at, block.paragraphs.length, ...next);
  // Un capitolo del percorso rimasto senza testo se ne va con il suo ultimo racconto.
  if (!next.length && at > 0 && (at === list.length || titleOf(list[at]) !== null)) {
    const title = titleOf(list[at - 1]);
    if (title !== null && chapterOrder(title) >= 0) list.splice(at - 1, 1);
  }
  return toSheet(list);
}

interface Hunk {
  start: number;
  removed: string[];
  added: string[];
}

function changes(from: string[], to: string[]): Hunk[] {
  let head = 0;
  while (head < from.length && head < to.length && from[head] === to[head]) head += 1;
  let tail = 0;
  while (
    tail < from.length - head &&
    tail < to.length - head &&
    from[from.length - 1 - tail] === to[to.length - 1 - tail]
  ) {
    tail += 1;
  }
  const a = from.slice(head, from.length - tail);
  const b = to.slice(head, to.length - tail);
  const common = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i -= 1)
    for (let j = b.length - 1; j >= 0; j -= 1)
      common[i][j] =
        a[i] === b[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);

  const hunks: Hunk[] = [];
  let open: Hunk | null = null;
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      open = null;
      i += 1;
      j += 1;
      continue;
    }
    if (!open) hunks.push((open = { start: head + i, removed: [], added: [] }));
    if (j >= b.length || (i < a.length && common[i + 1][j] >= common[i][j + 1])) open.removed.push(a[i++]);
    else open.added.push(b[j++]);
  }
  return hunks;
}

/** Per ogni paragrafo di `from`, il suo posto in `to`; -1 se è stato tolto o cambiato. */
function keptPlaces(from: string[], to: string[]): number[] {
  const places: number[] = [];
  let shift = 0;
  const keepUntil = (end: number) => {
    while (places.length < end) places.push(places.length + shift);
  };
  for (const { start, removed, added } of changes(from, to)) {
    keepUntil(start);
    places.push(...removed.map(() => -1));
    shift += added.length - removed.length;
  }
  keepUntil(from.length);
  return places;
}

export interface TextChange {
  before: string;
  /** Le frasi nuove, con le parole cambiate riconoscibili. Vuoto se la parte è stata tolta. */
  after: Array<{ words: string; isNew: boolean }>;
}

const sentences = (text: string) => splitSentences(text).map((sentence) => sentence.trim());

/** Che cosa cambia tra due versioni di un brano, a frasi intere. */
export function textChanges(before: string, after: string): TextChange[] {
  return changes(sentences(before), sentences(after)).map(({ removed, added }) => {
    const old = removed.join(' ').split(/\s+/).filter(Boolean);
    const words = added.join(' ').split(/\s+/).filter(Boolean);
    const isNew = new Array<boolean>(words.length).fill(false);
    let shift = 0;
    for (const hunk of changes(old, words)) {
      isNew.fill(true, hunk.start + shift, hunk.start + shift + hunk.added.length);
      shift += hunk.added.length - hunk.removed.length;
    }
    const runs: TextChange['after'] = [];
    words.forEach((word, i) => {
      const last = runs[runs.length - 1];
      if (last && last.isNew === isNew[i]) last.words += ` ${word}`;
      else runs.push({ words: word, isNew: isNew[i] });
    });
    return { before: removed.join(' '), after: runs };
  });
}

/**
 * Porta nel testo aperto (`local`) ciò che è cambiato sul server rispetto a `base`,
 * l'ultima versione conosciuta. Se lo stesso paragrafo è cambiato da entrambe le
 * parti restano tutti e due: meglio una ripetizione visibile che parole perse.
 */
export function mergeSheets(base: string, local: string, remote: string): string {
  const from = toParagraphs(base);
  const list = toParagraphs(local);
  if (toSheet(from) === toSheet(list)) return remote;
  const places = keptPlaces(from, list);
  // Dal fondo: così i posti calcolati per le parti prima restano giusti.
  for (const { start, removed, added } of changes(from, toParagraphs(remote)).reverse()) {
    const at = places[start];
    if (removed.length && at >= 0 && removed.every((_, n) => places[start + n] === at + n)) {
      list.splice(at, removed.length, ...added);
      continue;
    }
    const before = start > 0 ? places[start - 1] : -1;
    let next = start + removed.length;
    while (next < from.length && places[next] < 0) next += 1;
    const following = next < from.length ? places[next] : list.length;
    let previous = start - 1;
    while (previous >= 0 && places[previous] < 0) previous -= 1;
    const nearby = list.slice(previous >= 0 ? places[previous] + 1 : 0, following);
    // La stessa novità scritta da entrambe le parti, nello stesso punto, non si ripete.
    if (!added.length || find(nearby, added) >= 0) continue;
    list.splice(before >= 0 ? before + 1 : following, 0, ...added);
  }
  return toSheet(list);
}
