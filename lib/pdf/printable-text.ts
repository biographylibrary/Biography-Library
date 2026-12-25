import type { jsPDF } from 'jspdf';

/**
 * Caratteri che il libro sa stampare. Il Noto Serif copre latino, greco e cirillico: emoji, frecce
 * e altre scritture non hanno un disegno e jsPDF le salta in silenzio. Qui si tolgono senza lasciare
 * buchi, e si elencano, così l'autore lo sa prima di approvare il libro.
 */

/** Segni invisibili che accompagnano le emoji: da togliere, mai da segnalare. */
const INVISIBLE = /[\u200B-\u200F\u2060\uFE00-\uFE0F\uFEFF\u{E0000}-\u{E007F}]/u;
const REMOVED = '\uE000';

type HasGlyph = (codePoint: number) => boolean;

export function glyphCheckFor(doc: jsPDF): HasGlyph {
  const font = (doc as unknown as { internal: { getFont: () => { metadata?: unknown } } }).internal.getFont();
  const codeMap = (font.metadata as { cmap?: { unicode?: { codeMap?: Record<number, number> } } } | undefined)
    ?.cmap?.unicode?.codeMap;
  // Senza la tabella del carattere non si toglie nulla.
  if (!codeMap) return () => true;
  return (codePoint) => Boolean(codeMap[codePoint]);
}

function isPrintable(char: string, has: HasGlyph): boolean {
  const code = char.codePointAt(0) as number;
  return code < 0x20 || has(code);
}

export function printableText(text: string, has: HasGlyph): string {
  let out = '';
  for (const char of text.normalize('NFC')) {
    if (INVISIBLE.test(char)) continue;
    if (isPrintable(char, has)) out += char;
    else if (/\s/.test(char)) out += has(0xa0) ? '\u00A0' : ' ';
    else out += REMOVED;
  }
  return out
    .replace(new RegExp(` ?${REMOVED}(?:[ ${REMOVED}]*${REMOVED})?(?=[\\s.,;:!?)»”<]|$)`, 'g'), '')
    .replace(new RegExp(REMOVED, 'g'), '');
}

/** I segni che non finiranno nel libro, ognuno una volta, nell'ordine in cui compaiono. */
export function unprintableCharacters(text: string, has: HasGlyph): string[] {
  const found = new Set<string>();
  const segments = new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text.normalize('NFC'));
  for (const { segment } of segments) {
    if (/^\s+$/.test(segment)) continue;
    if ([...segment].some((c) => !INVISIBLE.test(c) && !isPrintable(c, has))) found.add(segment);
  }
  return [...found];
}
