import type { jsPDF } from 'jspdf';
import { NodeType, parse, type HTMLElement, type Node } from 'node-html-parser';
import { stripHtmlToPlain } from '@/lib/import/html-blocks';
import {
  planHeadingBreak,
  planParagraphBreak,
  MIN_LINES_AFTER_HEADING,
} from '@/lib/pdf/block-pagination';
import { splitTextToSizeLang, wrapTextToLines, type WrappedLine } from '@/lib/pdf/text-wrap';

const HEADING_GAP_BEFORE_MM = 5;
const CHAPTER_TITLE_GAP_AFTER_MM = 8;
const PARAGRAPH_GAP_AFTER_MM = 2;
/** Rientro del testo rispetto al pallino o al numero, e di ogni livello di elenco. */
const LIST_INDENT_MM = 6;
const QUOTE_INDENT_MM = 8;
export const PT_BODY = 11;
export const PT_H1 = 22;
export const PT_H2 = 17;
export const PT_H3 = 14;
export const LINE_HEIGHT_BODY = 1.35;

export function ptToMm(pt: number): number {
  return pt * 0.352778;
}

export interface SemanticRenderContext {
  doc: jsPDF;
  y: number;
  textAreaTop: number;
  textAreaBottom: number;
  textStartX: (page: number) => number;
  textAvailableWidth: (page: number) => number;
  absolutePage: number;
  applyFont: (doc: jsPDF, style: 'normal' | 'bold' | 'italic' | 'bolditalic') => void;
  addNewPage: () => void;
  language: string;
}

/** Un pezzo di testo con lo stesso stile. */
interface InlineRun {
  text: string;
  bold: boolean;
  italic: boolean;
  href?: string;
}

function isElement(node: Node): node is HTMLElement {
  return node.nodeType === NodeType.ELEMENT_NODE;
}

function tagOf(node: HTMLElement): string {
  return (node.rawTagName || '').toLowerCase();
}

const BLOCK_TAGS = new Set(['p', 'h1', 'h2', 'h3', 'ul', 'ol', 'blockquote', 'table', 'hr', 'div']);

/** Testo in linea, con grassetto, corsivo, collegamenti e a capo (`<br>` → «\n»). */
function inlineRuns(nodes: Node[], style: Omit<InlineRun, 'text'> = { bold: false, italic: false }): InlineRun[] {
  const out: InlineRun[] = [];
  for (const node of nodes) {
    if (node.nodeType === NodeType.TEXT_NODE) {
      let text = node.text.replace(/[ \t\r\n]+/g, ' ');
      if (out.length === 0 || out[out.length - 1].text.endsWith('\n')) text = text.replace(/^ /, '');
      if (text) out.push({ ...style, text });
      continue;
    }
    if (!isElement(node)) continue;
    const tag = tagOf(node);
    if (tag === 'br') out.push({ ...style, text: '\n' });
    else if (tag === 'strong' || tag === 'b') out.push(...inlineRuns(node.childNodes, { ...style, bold: true }));
    else if (tag === 'em' || tag === 'i') out.push(...inlineRuns(node.childNodes, { ...style, italic: true }));
    else if (tag === 'a') {
      const href = node.getAttribute('href') ?? '';
      out.push(...inlineRuns(node.childNodes, /^(https?:|mailto:)/i.test(href) ? { ...style, href } : style));
    } else out.push(...inlineRuns(node.childNodes, style));
  }
  return out;
}

function fontSizeForTag(tag: string): number {
  if (tag === 'h1') return PT_H1;
  if (tag === 'h2') return PT_H2;
  if (tag === 'h3') return PT_H3;
  return PT_BODY;
}

function lineHForFont(fontSize: number): number {
  return ptToMm(fontSize * LINE_HEIGHT_BODY);
}

function fontStyleForRun(run: InlineRun): 'normal' | 'bold' | 'italic' | 'bolditalic' {
  if (run.bold && run.italic) return 'bolditalic';
  if (run.bold) return 'bold';
  if (run.italic) return 'italic';
  return 'normal';
}

/** Larghezza del testo fra `start` e `end`, ogni pezzo con il suo carattere. */
function measureRuns(
  ctx: SemanticRenderContext,
  runs: InlineRun[],
  start: number,
  end: number,
  fontSize: number
): number {
  let width = 0;
  for (const run of sliceRuns(runs, start, end)) {
    ctx.applyFont(ctx.doc, fontStyleForRun(run));
    ctx.doc.setFontSize(fontSize);
    width += ctx.doc.getTextWidth(run.text);
  }
  return width;
}

function sliceRuns(runs: InlineRun[], start: number, end: number): InlineRun[] {
  const result: InlineRun[] = [];
  let pos = 0;
  for (const run of runs) {
    const runStart = pos;
    pos += run.text.length;
    if (pos <= start || runStart >= end) continue;
    result.push({ ...run, text: run.text.slice(Math.max(0, start - runStart), end - runStart) });
  }
  return result;
}

function drawLine(
  ctx: SemanticRenderContext,
  runs: InlineRun[],
  line: WrappedLine,
  x: number,
  fontSize: number
): void {
  let cursorX = x;
  let drawn = '';
  for (const run of sliceRuns(runs, line.sourceStart, line.sourceEnd)) {
    ctx.applyFont(ctx.doc, fontStyleForRun(run));
    ctx.doc.setFontSize(fontSize);
    ctx.doc.text(run.text, cursorX, ctx.y);
    const width = ctx.doc.getTextWidth(run.text);
    if (run.href) {
      ctx.doc.link(cursorX, ctx.y - ptToMm(fontSize), width, ptToMm(fontSize * 1.25), { url: run.href });
    }
    cursorX += width;
    drawn += run.text;
  }
  // Il trattino della sillabazione non è nel testo di partenza.
  if (line.display.endsWith('-') && !drawn.trimEnd().endsWith('-')) ctx.doc.text('-', cursorX, ctx.y);
}

/** Pagina nuova con il carattere di prima: il numero di pagina, disegnato lì, usa un grigio. */
function breakPage(ctx: SemanticRenderContext): void {
  ctx.addNewPage();
  ctx.y = ctx.textAreaTop;
  ctx.doc.setTextColor(0, 0, 0);
}

function renderRuns(
  ctx: SemanticRenderContext,
  runs: InlineRun[],
  options: { indent?: number; marker?: string; trailingGap?: boolean } = {}
): void {
  const text = runs.map((r) => r.text).join('');
  if (!text.trim()) return;

  const fontSize = PT_BODY;
  const lineH = lineHForFont(fontSize);
  const indent = options.indent ?? 0;
  const wrapped = wrapTextToLines(
    ctx.doc,
    text,
    ctx.textAvailableWidth(ctx.absolutePage) - indent,
    ctx.language,
    (display, start, end) => {
      const hyphen = display.endsWith('-') && text[end - 1] !== '-' ? ctx.doc.getTextWidth('-') : 0;
      return measureRuns(ctx, runs, start, end, fontSize) + hyphen;
    }
  );

  ctx.doc.setTextColor(0, 0, 0);
  let linesDrawn = 0;
  while (linesDrawn < wrapped.length) {
    const plan = planParagraphBreak(ctx.y, lineH, ctx.textAreaBottom, wrapped.length, linesDrawn);
    if (plan.action === 'pageBreak') {
      breakPage(ctx);
      continue;
    }
    for (let i = 0; i < plan.linesToDraw; i++) {
      const x = ctx.textStartX(ctx.absolutePage) + indent;
      if (options.marker && linesDrawn + i === 0) {
        ctx.applyFont(ctx.doc, 'normal');
        ctx.doc.setFontSize(fontSize);
        const gap = 1.5;
        ctx.doc.text(options.marker, x - gap, ctx.y, { align: 'right' });
      }
      drawLine(ctx, runs, wrapped[linesDrawn + i], x, fontSize);
      ctx.y += lineH;
    }
    linesDrawn += plan.linesToDraw;
  }

  if (options.trailingGap !== false) ctx.y += PARAGRAPH_GAP_AFTER_MM;
}

function renderHeading(
  ctx: SemanticRenderContext,
  title: string,
  tag: string
): void {
  const fontSize = fontSizeForTag(tag);
  const lineH = lineHForFont(fontSize);
  const tw = ctx.textAvailableWidth(ctx.absolutePage);
  if (!title.trim()) return;

  // Measure with the heading font: wrapping at body size then drawing larger
  // clips long titles at the right margin.
  ctx.applyFont(ctx.doc, 'normal');
  ctx.doc.setFontSize(fontSize);
  ctx.doc.setTextColor(0, 0, 0);

  const headingLines = splitTextToSizeLang(ctx.doc, title.trim(), tw, ctx.language);
  const headingHeight = headingLines.length * lineH;
  const bodyLineH = lineHForFont(PT_BODY);

  if (
    planHeadingBreak(ctx.y, headingHeight, bodyLineH, ctx.textAreaBottom, MIN_LINES_AFTER_HEADING) ===
    'pageBreak'
  ) {
    breakPage(ctx);
    ctx.applyFont(ctx.doc, 'normal');
    ctx.doc.setFontSize(fontSize);
  }

  for (const line of headingLines) {
    ctx.doc.text(line, ctx.textStartX(ctx.absolutePage), ctx.y);
    ctx.y += lineH;
  }
  if (tag === 'h1') {
    ctx.y += CHAPTER_TITLE_GAP_AFTER_MM;
  }
}

function parseTableRows(tableHtml: string): { headers: string[]; rows: string[][] } {
  const headers: string[] = [];
  const rows: string[][] = [];
  const thRe = /<th\b[^>]*>([\s\S]*?)<\/th>/gi;
  const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
  let hm: RegExpExecArray | null;
  const headerRow = tableHtml.match(/<thead\b[\s\S]*?<\/thead>/i);
  if (headerRow) {
    while ((hm = thRe.exec(headerRow[0])) !== null) {
      headers.push(stripHtmlToPlain(hm[1]));
    }
  }
  let tm: RegExpExecArray | null;
  const body = tableHtml.match(/<tbody\b[\s\S]*?<\/tbody>/i)?.[0] ?? tableHtml;
  while ((tm = trRe.exec(body)) !== null) {
    const cells: string[] = [];
    const tdRe = /<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi;
    let cm: RegExpExecArray | null;
    while ((cm = tdRe.exec(tm[1])) !== null) {
      cells.push(stripHtmlToPlain(cm[1]));
    }
    if (cells.length) rows.push(cells);
  }
  return { headers, rows };
}

function renderTable(ctx: SemanticRenderContext, tableHtml: string): void {
  const { headers, rows } = parseTableRows(tableHtml);
  const fontSize = PT_BODY - 1;
  const lineH = lineHForFont(fontSize);
  const rowH = lineH + ptToMm(2);
  const tw = ctx.textAvailableWidth(ctx.absolutePage);
  const colCount = Math.max(headers.length, ...rows.map((r) => r.length), 1);
  const colW = tw / colCount;

  const allRows = headers.length ? [headers, ...rows] : rows;
  let rowsDrawn = 0;
  let isFirst = true;

  while (rowsDrawn < allRows.length) {
    const remaining = allRows.length - rowsDrawn;
    const spaceLeft = ctx.textAreaBottom - ctx.y;
    const rowsFit = Math.floor(spaceLeft / rowH);
    const minNeed = rowsDrawn === 0 ? Math.min(2, remaining) : 1;

    if (rowsFit < minNeed) {
      breakPage(ctx);
      if (headers.length && rowsDrawn > 0) {
        ctx.applyFont(ctx.doc, 'bold');
        ctx.doc.setFontSize(fontSize);
        headers.forEach((cell, ci) => {
          ctx.doc.text(cell, ctx.textStartX(ctx.absolutePage) + ci * colW, ctx.y);
        });
        ctx.y += rowH;
      }
      continue;
    }

    let toDraw = Math.min(rowsFit, remaining);
    if (toDraw < remaining && remaining - toDraw < 2 && rowsDrawn > 0) {
      breakPage(ctx);
      continue;
    }

    for (let i = 0; i < toDraw; i++) {
      const row = allRows[rowsDrawn + i];
      const isHeaderRow = headers.length > 0 && rowsDrawn + i === 0 && isFirst;
      ctx.applyFont(ctx.doc, isHeaderRow ? 'bold' : 'normal');
      ctx.doc.setFontSize(fontSize);
      row.forEach((cell, ci) => {
        const lines = splitTextToSizeLang(ctx.doc, cell, colW - 2, ctx.language);
        ctx.doc.text(lines[0] ?? '', ctx.textStartX(ctx.absolutePage) + ci * colW, ctx.y);
      });
      ctx.y += rowH;
    }
    rowsDrawn += toDraw;
    isFirst = false;
  }

  ctx.y += lineH * 0.5;
}

function renderRule(ctx: SemanticRenderContext): void {
  const lineH = lineHForFont(PT_BODY);
  if (ctx.y + lineH * 2 > ctx.textAreaBottom) breakPage(ctx);
  ctx.applyFont(ctx.doc, 'normal');
  ctx.doc.setFontSize(PT_BODY);
  ctx.y += lineH * 0.5;
  const centerX = ctx.textStartX(ctx.absolutePage) + ctx.textAvailableWidth(ctx.absolutePage) / 2;
  ctx.doc.text('* * *', centerX, ctx.y, { align: 'center' });
  ctx.y += lineH * 1.5;
}

/** Un elenco, voce per voce: ogni livello rientra, i paragrafi successivi di una voce si allineano al testo. */
function renderList(ctx: SemanticRenderContext, list: HTMLElement, indent: number): void {
  const ordered = tagOf(list) === 'ol';
  const start = Number(list.getAttribute('start') ?? 1);
  let number = Number.isInteger(start) && start >= 0 ? start : 1;
  const inner = indent + LIST_INDENT_MM;
  for (const li of list.childNodes) {
    if (!isElement(li) || tagOf(li) !== 'li') continue;
    const marker = ordered ? `${number}.` : '•';
    number += 1;
    renderBlocks(ctx, li.childNodes, { indent: inner, marker });
  }
}

function renderBlocks(
  ctx: SemanticRenderContext,
  nodes: Node[],
  options: { indent: number; marker?: string }
): void {
  let marker = options.marker;
  let loose: Node[] = [];
  const paragraph = (children: Node[], followedByHeading = false) => {
    const runs = inlineRuns(children);
    if (!runs.some((r) => r.text.trim())) return;
    renderRuns(ctx, runs, { indent: options.indent, marker, trailingGap: !followedByHeading });
    marker = undefined;
  };
  const flush = () => {
    if (loose.length) paragraph(loose);
    loose = [];
  };

  const significant = nodes.filter((n) => isElement(n) || n.text.trim());
  significant.forEach((node, index) => {
    if (!isElement(node) || !BLOCK_TAGS.has(tagOf(node))) {
      loose.push(node);
      return;
    }
    flush();
    const next = significant[index + 1];
    const nextIsHeading = Boolean(next && isElement(next) && /^h[1-3]$/.test(tagOf(next)));
    const tag = tagOf(node);
    if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
      if (tag === 'h1' && index > 0) breakPage(ctx);
      else if (index > 0 && ctx.y > ctx.textAreaTop + 2) ctx.y += HEADING_GAP_BEFORE_MM;
      renderHeading(ctx, inlineRuns(node.childNodes).map((r) => r.text).join(''), tag);
    } else if (tag === 'table') renderTable(ctx, node.outerHTML);
    else if (tag === 'hr') renderRule(ctx);
    else if (tag === 'ul' || tag === 'ol') renderList(ctx, node, options.indent);
    else if (tag === 'blockquote') renderBlocks(ctx, node.childNodes, { indent: options.indent + QUOTE_INDENT_MM });
    else if (tag === 'div') renderBlocks(ctx, node.childNodes, { indent: options.indent, marker });
    else paragraph(node.childNodes, nextIsHeading);
  });
  flush();
}

export function renderSemanticHtmlBody(ctx: SemanticRenderContext, html: string): number {
  renderBlocks(ctx, parse(html, { comment: false }).childNodes, { indent: 0 });
  return ctx.y;
}
