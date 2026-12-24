import { BIOGRAPHY_SECTIONS } from '@/lib/editor-constants';
import { MEMORIAL_QUESTIONS } from '@/lib/story/memorial-questions';
import { STORY_QUESTIONS, QUESTIONS_PER_THEME } from '@/lib/story/questions';
import type { Language } from '@/lib/i18n/translations';
import type { Story } from '@/lib/story/stories';

/**
 * Il percorso: temi e domande in ordine fisso. Il punto raggiunto non si salva a
 * parte, si ricava dai racconti: così è lo stesso su ogni dispositivo.
 */
export interface PathPoint {
  theme: number;
  question: number;
}

export const THEMES = BIOGRAPHY_SECTIONS.map((section) => section.key);

export function questionKey({ theme, question }: PathPoint): string {
  return `${THEMES[theme]}-${question + 1}`;
}

export function questionText(point: PathPoint, language: Language, memorial = false): string {
  return (memorial ? MEMORIAL_QUESTIONS : STORY_QUESTIONS)[language][THEMES[point.theme]][point.question];
}

function parseKey(key: string | null): PathPoint | null {
  const at = key?.lastIndexOf('-') ?? -1;
  if (!key || at < 0) return null;
  const theme = THEMES.findIndex((name) => name === key.slice(0, at));
  const question = Number(key.slice(at + 1)) - 1;
  if (theme < 0 || !(question >= 0 && question < QUESTIONS_PER_THEME)) return null;
  return { theme, question };
}

/** Tema della domanda, o `null` per un racconto ritrovato senza la sua domanda. */
export function themeOf(key: string | null): number | null {
  return parseKey(key)?.theme ?? null;
}

export function answeredIn(theme: number, stories: Story[]): number {
  return new Set(
    stories.map((s) => s.question_key).filter((key) => parseKey(key)?.theme === theme)
  ).size;
}

/** Prossima domanda senza risposta dello stesso tema, dopo `from`; poi si ricomincia dall'inizio. */
export function nextInTheme(from: PathPoint, stories: Story[]): PathPoint | null {
  const done = new Set(stories.map((story) => story.question_key));
  for (let step = 1; step <= QUESTIONS_PER_THEME; step += 1) {
    const point = {
      theme: from.theme,
      question: (from.question + step + QUESTIONS_PER_THEME) % QUESTIONS_PER_THEME,
    };
    if (!done.has(questionKey(point))) return point;
  }
  return null;
}

/** Da dove riprendere: il tema dell'ultimo racconto, o il primo ancora da finire. */
export function resumePoint(stories: Story[]): PathPoint | null {
  const last = [...stories].reverse().map((s) => parseKey(s.question_key)).find(Boolean);
  const start = last ?? { theme: 0, question: -1 };
  for (let step = 0; step < THEMES.length; step += 1) {
    const theme = (start.theme + step) % THEMES.length;
    const point = nextInTheme({ theme, question: step ? -1 : start.question }, stories);
    if (point) return point;
  }
  return null;
}
