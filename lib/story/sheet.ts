import { escapeMarkdownBlockLine, storedToArchiveMarkdown, storedToPlainText } from '@/lib/archive-markdown';
import { translations } from '@/lib/i18n/translations';
import { nfc } from '@/lib/nfc';
import { THEMES } from '@/lib/story/path';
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
  const match = HEADING.exec(paragraph);
  return match ? storedToPlainText(match[1]).trim() : null;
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

export interface Edit {
  original: string;
  suggestion: string;
}

/**
 * Applica le correzioni proposte. Una frase che compare più volte si cambia solo se c'è
 * una correzione per ciascuna: nel dubbio su quale sia, non si tocca nulla.
 */
export function applyEdits(source: string, edits: Edit[]): { text: string; applied: Edit[] } {
  const places: Array<{ at: number; edit: Edit }> = [];
  for (const original of Array.from(new Set(edits.map((edit) => edit.original)))) {
    if (!original) continue;
    const same = edits.filter((edit) => edit.original === original);
    const found: number[] = [];
    for (let at = source.indexOf(original); at >= 0; at = source.indexOf(original, at + original.length))
      found.push(at);
    if (found.length === same.length) found.forEach((at, i) => places.push({ at, edit: same[i] }));
  }
  places.sort((a, b) => a.at - b.at);

  let text = '';
  let done = 0;
  const applied: Edit[] = [];
  for (const { at, edit } of places) {
    if (at < done) continue;
    text += source.slice(done, at) + edit.suggestion;
    done = at + edit.original.length;
    applied.push(edit);
  }
  return { text: text + source.slice(done), applied };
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

/**
 * Porta nel testo aperto (`local`) ciò che è cambiato sul server rispetto a `base`,
 * l'ultima versione conosciuta. Se lo stesso paragrafo è cambiato da entrambe le
 * parti restano tutti e due: meglio una ripetizione visibile che parole perse.
 */
export function mergeSheets(base: string, local: string, remote: string): string {
  const from = toParagraphs(base);
  const list = toParagraphs(local);
  if (toSheet(from) === toSheet(list)) return remote;
  for (const { start, removed, added } of changes(from, toParagraphs(remote))) {
    const at = find(list, removed);
    if (at >= 0) {
      list.splice(at, removed.length, ...added);
      continue;
    }
    if (!added.length || find(list, added) >= 0) continue;
    const before = start > 0 ? list.indexOf(from[start - 1]) : -1;
    const following = from[start + removed.length];
    const after = following === undefined ? -1 : list.indexOf(following);
    const place = before >= 0 ? before + 1 : after >= 0 ? after : list.length;
    list.splice(place, 0, ...added);
  }
  return toSheet(list);
}
