/** B5 page used for the printed book: 176 × 250 mm. */
export const B5_COVER_ASPECT = 176 / 250;

export interface PdfSpan {
  text: string;
  x: number;
  y: number;
  width: number;
  size: number;
  bold: boolean;
  italic: boolean;
}

export function coverFitsB5(width: number, height: number): boolean {
  if (width <= 0 || height <= 0) return false;
  const aspect = width / height;
  return Math.abs(aspect - B5_COVER_ASPECT) / B5_COVER_ASPECT < 0.02;
}

/** Grassetto e corsivo dal nome vero del carattere («ABCDEF+Georgia-BoldItalic», «MinionPro-It»). */
export function fontStyleFlags(fontFamily: string): { bold: boolean; italic: boolean } {
  // Le sei lettere prima del «+» sono casuali: potrebbero formare una parola come «BOLD».
  const name = fontFamily.replace(/^[A-Z]{6}\+/, '');
  return {
    bold: /bold|black|heavy|semibold|demi/i.test(name),
    italic: /italic|oblique/i.test(name) || /(?:-|Bold|Bd)It$/.test(name),
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

interface Run {
  text: string;
  bold: boolean;
  italic: boolean;
}

interface Line {
  spans: PdfSpan[];
  runs: Run[];
  plain: string;
  /** Dimensione della maggior parte delle lettere: un capolettera non fa della riga un titolo. */
  size: number;
  bold: boolean;
  x: number;
  right: number;
  y: number;
}

/** Quante lettere per ogni misura. */
function sizeWeights(spans: PdfSpan[]): Map<number, number> {
  const weights = new Map<number, number>();
  for (const { size, text } of spans) {
    const key = Math.round(size * 2) / 2;
    if (key > 0) weights.set(key, (weights.get(key) ?? 0) + text.trim().length);
  }
  return weights;
}

/** La misura che copre più lettere. */
function mainSize(spans: PdfSpan[]): number {
  return Array.from(sizeWeights(spans)).sort((a, b) => b[1] - a[1])[0]?.[0] || 12;
}

/** Misura del testo normale: la più piccola fra quelle usate molto, così un file quasi tutto titoli non inganna. */
function bodySize(spans: PdfSpan[]): number {
  const weights = Array.from(sizeWeights(spans));
  const total = weights.reduce((sum, [, chars]) => sum + chars, 0);
  const common = weights.filter(([, chars]) => chars >= total * 0.3).map(([size]) => size);
  return common.length ? Math.min(...common) : mainSize(spans);
}

function toLine(unsorted: PdfSpan[]): Line {
  const spans = [...unsorted].sort((a, b) => a.x - b.x);
  const runs: Run[] = [];
  let cursor = spans[0].x;
  for (const span of spans) {
    const last = runs[runs.length - 1];
    const gap = span.x > cursor + Math.max(1, span.size * 0.18);
    if (last && gap && !/\s$/.test(last.text) && !/^\s/.test(span.text)) last.text += ' ';
    runs.push({ text: span.text, bold: span.bold, italic: span.italic });
    cursor = Math.max(cursor, span.x + Math.max(span.width, 0));
  }
  const inked = spans.filter((span) => span.text.trim());
  return {
    spans,
    runs,
    plain: runs.map((run) => run.text).join('').replace(/\s+/g, ' ').trim(),
    size: mainSize(inked),
    bold: inked.every((span) => span.bold),
    x: inked[0]?.x ?? spans[0].x,
    right: Math.max(...inked.map((span) => span.x + Math.max(span.width, 0)), 0),
    y: spans[0].y,
  };
}

/** Le righe di una pagina, dall'alto in basso. */
function pageLines(spans: PdfSpan[]): Line[] {
  const sorted = spans.filter((span) => span.text).sort((a, b) => b.y - a.y || a.x - b.x);
  const groups: PdfSpan[][] = [];
  for (const span of sorted) {
    const current = groups[groups.length - 1];
    const tolerance = Math.max(2, span.size * 0.35);
    if (current && Math.abs(span.y - current[0].y) <= tolerance) current.push(span);
    else groups.push([span]);
  }
  return groups.map(toLine).filter((line) => line.plain);
}

/** Pagine su cui una stessa riga deve tornare prima di considerarla intestazione o numero di pagina. */
const REPEATED_PAGES = 3;

/**
 * Toglie numeri di pagina e intestazioni ripetute, che altrimenti finirebbero in mezzo alle frasi.
 * Solo le prime e ultime due righe, non più grandi del testo, e solo se tornano identiche alla stessa
 * altezza (o con un numero che cresce insieme alle pagine) su almeno tre pagine.
 */
function withoutPageFurniture(pages: Line[][], body: number): Line[][] {
  const keysOf = (line: Line, page: number): string[] => {
    if (line.size > body * 1.1) return [];
    const height = (shift: number) => Math.round((line.y + shift) / 4);
    const keys: string[] = [];
    const number = /^(\D*?)(\d{1,4})(\D*)$/.exec(line.plain);
    if (number) keys.push(`n|${number[1].trim()}|${Number(number[2]) - page}|${number[3].trim()}`);
    else if (/\p{L}/u.test(line.plain)) keys.push(`t|${line.plain}|${height(0)}`, `t|${line.plain}|${height(2)}#`);
    return keys;
  };
  const edges = (lines: Line[]) => new Set([...lines.slice(0, 2), ...lines.slice(-2)]);
  const seen = new Map<string, number>();
  pages.forEach((lines, page) => {
    const own = new Set(Array.from(edges(lines)).flatMap((line) => keysOf(line, page)));
    own.forEach((key) => seen.set(key, (seen.get(key) ?? 0) + 1));
  });
  return pages.map((lines, page) => {
    const edge = edges(lines);
    return lines.filter(
      (line) => !edge.has(line) || !keysOf(line, page).some((key) => (seen.get(key) ?? 0) >= REPEATED_PAGES)
    );
  });
}

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;

/** Una riga divisa dove c'è uno spazio più largo di quello fra due parole. */
function splitAt(line: Line, x: number): { left: PdfSpan[]; right: PdfSpan[]; crosses: boolean } {
  const inked = line.spans.filter((span) => span.text.trim());
  const left = inked.filter((span) => span.x + span.width <= x);
  const right = inked.filter((span) => span.x >= x);
  return { left, right, crosses: left.length + right.length < inked.length };
}

/** Righe di prosa di una colonna: abbastanza lunghe e quasi tutte larghe quanto la colonna. */
function looksLikeProse(lines: Line[]): boolean {
  if (lines.length < 4) return false;
  const widths = lines.map((line) => line.right - line.x);
  const widest = Math.max(...widths);
  return (
    median(lines.map((line) => line.plain.length)) >= 18 &&
    widths.filter((width) => width >= widest * 0.7).length >= lines.length / 2
  );
}

/**
 * Divide la pagina in zone da leggere una dopo l'altra. Due colonne si riconoscono solo se da una parte
 * e dall'altra di uno spazio vuoto c'è prosa; una tabella o un dubbio restano riga per riga.
 */
function readingZones(lines: Line[]): Line[][] {
  const starts = new Map<number, number>();
  for (const line of lines) {
    const inked = line.spans.filter((span) => span.text.trim());
    inked.forEach((span, i) => {
      const previous = inked[i - 1];
      if (previous && span.x - (previous.x + previous.width) < span.size) return;
      const key = Math.round(span.x);
      starts.set(key, (starts.get(key) ?? 0) + 1);
    });
  }
  const leftmost = Math.min(...lines.map((line) => line.x));
  const candidates = Array.from(starts)
    .filter(([x, count]) => count >= 4 && x > leftmost + 40)
    .sort((a, b) => a[0] - b[0]);

  for (const [start] of candidates) {
    const x = start - 1;
    for (let from = 0; from < lines.length; from += 1) {
      let to = from;
      const left: Line[] = [];
      const right: Line[] = [];
      for (; to < lines.length; to += 1) {
        const parts = splitAt(lines[to], x);
        if (parts.crosses) break;
        if (parts.left.length) left.push(toLine(parts.left));
        if (parts.right.length) right.push(toLine(parts.right));
      }
      if (looksLikeProse(left) && looksLikeProse(right)) {
        const gutter = Math.min(...right.map((line) => line.x)) - Math.max(...left.map((line) => line.right));
        const shared = Math.min(left[0].y, right[0].y) - Math.max(left[left.length - 1].y, right[right.length - 1].y);
        if (gutter >= right[0].size * 0.8 && shared >= right[0].size * 3) {
          return [
            ...(from > 0 ? [lines.slice(0, from)] : []),
            left,
            ...readingZones(right),
            ...(to < lines.length ? readingZones(lines.slice(to)) : []),
          ];
        }
      }
      from = to;
    }
  }
  return [lines];
}

/** Unisce i pezzi vicini con lo stesso stile e scrive i tag. */
function runsToHtml(runs: Run[]): string {
  const merged: Run[] = [];
  for (const run of runs) {
    const last = merged[merged.length - 1];
    const blank = !run.text.trim();
    if (last && (blank || (last.bold === run.bold && last.italic === run.italic))) last.text += run.text;
    else merged.push({ ...run });
  }
  return merged
    .map((run) => {
      let text = escapeHtml(run.text);
      if (run.bold) text = `<strong>${text}</strong>`;
      if (run.italic) text = `<em>${text}</em>`;
      return text;
    })
    .join('');
}

const SENTENCE_END = /[.!?…:;»”"')\]]$/;
const HYPHEN_END = /[\p{L}\d][-\u2010\u00ad]$/u;
const BULLET = /^[•·▪◦‣]\s*/;

/** Titolo di capitolo (`h1`), titolo interno (`h2`) o testo. */
function headingOf(line: Line, body: number): 'h1' | 'h2' | null {
  if (line.plain.length > 90 || /[.…,;:]$/.test(line.plain)) return null;
  if (line.size >= body * 1.3) return 'h1';
  return line.bold && line.size >= body * 1.12 ? 'h2' : null;
}

/** Distanza abituale fra due righe dello stesso paragrafo, misurata dopo le righe piene. */
function usualLeading(zones: Line[][]): number {
  const gaps: number[] = [];
  for (const lines of zones) {
    const right = Math.max(...lines.map((line) => line.right));
    lines.slice(1).forEach((line, i) => {
      const above = lines[i];
      const width = right - above.x;
      if (above.right >= right - width * 0.1 && above.y > line.y) gaps.push((above.y - line.y) / above.size);
    });
  }
  return gaps.length >= 3 ? median(gaps) : 0;
}

/**
 * Testo di un PDF, pagina per pagina, in HTML. Una riga nettamente più grande diventa un titolo; un
 * paragrafo che continua nella colonna o nella pagina dopo resta uno solo. `from` salta le prime pagine.
 */
export function pdfPagesToHtml(pages: PdfSpan[][], from = 0): string {
  const body = bodySize(pages.flat());
  const zones = withoutPageFurniture(pages.map(pageLines), body)
    .slice(from)
    .filter((lines) => lines.length)
    .flatMap(readingZones);
  const maxGap = Math.max(1.65, usualLeading(zones) * 1.3);
  const words = new Set(
    zones.flat().flatMap((line) => line.plain.toLowerCase().match(/\p{L}+(?:-\p{L}+)*/gu) ?? [])
  );

  const blocks: string[] = [];
  let paragraph: Run[] = [];
  let headingTag: 'h1' | 'h2' = 'h1';
  let headingLines: Line[] = [];

  const plainParagraph = () => paragraph.map((run) => run.text).join('').trimEnd();
  const flush = () => {
    if (headingLines.length) {
      const text = escapeHtml(headingLines.map((line) => line.plain).join(' '));
      // Molte righe grandi di fila sono testo scritto grande, non un titolo.
      blocks.push(headingLines.length > 3 ? `<p>${text}</p>` : `<${headingTag}>${text}</${headingTag}>`);
      headingLines = [];
    }
    if (paragraph.length) blocks.push(`<p>${runsToHtml(paragraph)}</p>`);
    paragraph = [];
  };

  /** Aggiunge una riga al paragrafo, ricomponendo la parola divisa a fine riga. */
  const append = (line: Line) => {
    const last = paragraph[paragraph.length - 1];
    if (last) {
      const before = plainParagraph();
      if (HYPHEN_END.test(before) && /^[\p{L}\d]/u.test(line.plain)) {
        last.text = last.text.trimEnd();
        const head = /[\p{L}]+(?=[-\u2010\u00ad]$)/u.exec(before)?.[0] ?? '';
        const tail = /^\p{Ll}+/u.exec(line.plain)?.[0] ?? '';
        const compound = words.has(`${head}-${tail}`.toLowerCase()) && !words.has((head + tail).toLowerCase());
        if (head && tail && !compound) last.text = last.text.slice(0, -1);
      } else if (!/\s$/.test(last.text)) {
        last.text += ' ';
      }
    }
    paragraph.push(...line.runs.map((run) => ({ ...run })));
  };

  for (const lines of zones) {
    const left = Math.min(...lines.map((line) => line.x));
    const right = Math.max(...lines.map((line) => line.right));
    let above: Line | null = null;
    for (const line of lines) {
      const tag = headingOf(line, body);
      if (tag) {
        const last = headingLines[headingLines.length - 1];
        const continues =
          last && last === above && headingTag === tag && last.size === line.size && last.y - line.y <= line.size * 1.6;
        if (!continues) flush();
        headingTag = tag;
        headingLines.push(line);
        above = line;
        continue;
      }
      if (headingLines.length) flush();
      if (paragraph.length) {
        const before = plainParagraph();
        const ended = SENTENCE_END.test(before);
        const indented = line.x > left + line.size * 0.8 && line.x < left + line.size * 5;
        const newParagraph = above
          ? above.y - line.y > above.size * maxGap ||
            BULLET.test(line.plain) ||
            (ended && indented && !BULLET.test(above.plain)) ||
            // Riga finita molto prima del margine, e dopo comincia una frase nuova.
            (ended && above.right < left + (right - left) * 0.75 && !/^\p{Ll}/u.test(line.plain))
          : // Colonna o pagina nuova: si continua solo una frase rimasta a metà.
            !/^\p{Ll}/u.test(line.plain) || (ended && !/[,;:]$/.test(before));
        if (newParagraph) flush();
      }
      append(line);
      above = line;
    }
  }
  flush();
  return blocks.join('');
}

/** Come sopra, per una pagina sola. */
export function spansToHtml(spans: PdfSpan[]): string {
  return pdfPagesToHtml([spans]);
}
