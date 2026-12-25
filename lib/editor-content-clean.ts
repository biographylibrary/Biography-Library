/**
 * Unique cleanup for paste and import: drop marks the archive editor does not
 * keep; preserve author text. Tables become paragraphs (reading order);
 * images are removed. Word list paragraphs become real lists.
 */
import { parse, NodeType, type HTMLElement, type Node } from 'node-html-parser';
import { CONTROL_CHARS, htmlToArchiveMarkdown } from '@/lib/archive-markdown';

export type ContentCleanWarning = 'tables' | 'images';

export type CleanedEditorContent = {
  markdown: string;
  html: string;
  warnings: ContentCleanWarning[];
};

/**
 * Paste flattens h1–h6 to paragraphs (Word/web titles are style, not structure).
 * File import keeps headings so section detection in text-import-parser still works.
 */
export type CleanEditorOptions = {
  preserveHeadings?: boolean;
  /** Importazione da file: un paragrafo «* * *» è un separatore di scena. Nell'incolla resta testo. */
  sceneBreaks?: boolean;
};

const DROP_TAGS = new Set([
  'script',
  'style',
  'noscript',
  'img',
  'picture',
  'svg',
  'video',
  'audio',
  'iframe',
  'object',
  'embed',
  'canvas',
  'meta',
  'link',
]);

const BLOCK_TAGS = new Set([
  'p',
  'div',
  'section',
  'article',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'blockquote',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'hr',
]);

const BLOCK_SELECTOR = Array.from(BLOCK_TAGS).join(',');

/** Safe bullet glyphs (never words): · • § + space — OK without mso-list. */
const SAFE_BULLET_GLYPH = /^(?:[·•§])\s+/u;

/** Word “o” bullet — only inside mso-list / MsoListParagraph. */
const MSO_O_BULLET = /^o\s+/;

/** Numbered / lettered markers: 1. 1) a. a) A. A) — only with mso-list. */
const MSO_ORDERED_MARKER = /^([0-9]+|[A-Za-z])[.)]\s+/;

function isElement(node: Node): node is HTMLElement {
  return node.nodeType === NodeType.ELEMENT_NODE;
}

function tagName(el: HTMLElement): string {
  return (el.rawTagName || el.tagName || '').toLowerCase();
}

const SCENE_BREAK_TEXT = /^(?:\*\s*){3,}$|^(?:-\s*){3,}$|^(?:_\s*){3,}$/;

function escapeHtmlText(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Testo, o un elemento senza blocchi dentro (le immagini si tolgono, non spezzano il testo). */
function isInline(node: Node): boolean {
  return !isElement(node) || (!BLOCK_TAGS.has(tagName(node)) && !node.querySelector(BLOCK_SELECTOR));
}

function hasBlockChild(nodes: Node[]): boolean {
  return nodes.some((n) => !isInline(n));
}

type InlineMarks = { strong?: boolean; em?: boolean };

/** Grassetto e corsivo di un elemento, anche scritti come stile (RTF, Google Documenti). */
function marksOf(el: HTMLElement): InlineMarks {
  const tag = tagName(el);
  const style = (el.getAttribute('style') ?? '').toLowerCase();
  const weight = /font-weight\s*:\s*(\w+)/.exec(style)?.[1];
  return {
    strong: weight ? weight === 'bold' || Number(weight) >= 600 : tag === 'strong' || tag === 'b',
    em: /font-style\s*:\s*(?:italic|oblique)/.test(style) || tag === 'em' || tag === 'i',
  };
}

function serializeCleanInline(nodes: Node[], outer: InlineMarks = {}): string {
  let out = '';
  for (const node of nodes) {
    if (node.nodeType === NodeType.TEXT_NODE) {
      // node.text is decoded; re-emit as HTML text or <p>/<a/& become real tags later.
      out += escapeHtmlText(node.text.replace(/\u00a0/g, ' '));
      continue;
    }
    if (!isElement(node)) continue;
    const tag = tagName(node);
    if (DROP_TAGS.has(tag)) continue;
    if (tag === 'br') {
      out += '<br>';
      continue;
    }
    if (tag === 'a') {
      const href = (node.getAttribute('href') ?? '').trim();
      const inner = serializeCleanInline(node.childNodes, outer);
      const mail = /^mailto:([^?]+)/i.exec(href)?.[1];
      if (inner && /^https?:\/\//i.test(href)) {
        out += `<a href="${href.replace(/"/g, '&quot;')}">${inner}</a>`;
      } else if (inner && mail && !inner.includes(mail)) {
        // Il formato d'archivio non ha collegamenti di posta: l'indirizzo resta scritto.
        out += `${inner} (${escapeHtmlText(mail)})`;
      } else {
        out += inner;
      }
      continue;
    }
    // Nested blocks inside inline context: keep their text with a space boundary.
    if (BLOCK_TAGS.has(tag)) {
      const inner = serializeCleanInline(node.childNodes, outer).trim();
      if (!inner) continue;
      if (out && !/\s$/.test(out)) out += ' ';
      out += inner;
      continue;
    }
    const marks = marksOf(node);
    const strong = marks.strong && !outer.strong;
    const em = marks.em && !outer.em;
    const inner = serializeCleanInline(node.childNodes, {
      strong: outer.strong || strong,
      em: outer.em || em,
    });
    if (!inner) continue;
    out += `${em ? '<em>' : ''}${strong ? '<strong>' : ''}${inner}${strong ? '</strong>' : ''}${em ? '</em>' : ''}`;
  }
  // Due pezzi vicini con lo stesso segno sono uno solo.
  return out.replace(/<\/(strong|em)><\1>/g, '');
}

/** Un paragrafo da nodi in linea, senza a capo in testa e in fondo. */
function inlineParagraph(nodes: Node[]): string {
  return serializeCleanInline(nodes)
    .trim()
    .replace(/^(?:<br>\s*)+|(?:\s*<br>)+$/g, '')
    .trim();
}

/** Strip a single wrapping <strong>/<b> (Word heading style), keep real inner marks. */
function unwrapHeadingStyleBold(inner: string): string {
  const trimmed = inner.trim();
  const m = /^<(strong|b)>([\s\S]*)<\/\1>$/i.exec(trimmed);
  return m ? m[2] : inner;
}

/** Plain text of a node for list-marker detection. */
function plainInlineText(nodes: Node[]): string {
  return serializeCleanInline(nodes)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\u00a0/g, ' ')
    .trim();
}

function isMsoListParagraph(el: HTMLElement): boolean {
  const cls = `${el.getAttribute('class') ?? ''}`.toLowerCase();
  if (cls.includes('msolistparagraph') || cls.includes('mso-list')) return true;
  const style = `${el.getAttribute('style') ?? ''}`.toLowerCase();
  return style.includes('mso-list');
}

function headingTagFor(tag: string): 'h1' | 'h2' | 'h3' {
  if (tag === 'h1' || tag === 'h2' || tag === 'h3') return tag;
  return 'h3';
}

/** One plain string per table cell / row fragment, reading order. */
function cellTexts(table: HTMLElement): string[] {
  const texts: string[] = [];

  const pushCellContent = (cell: HTMLElement) => {
    if (hasBlockChild(cell.childNodes)) {
      // Separate block children inside a cell (e.g. multiple <p>).
      for (const child of cell.childNodes) {
        if (child.nodeType === NodeType.TEXT_NODE) {
          const t = (child.text ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
          if (t) texts.push(t);
          continue;
        }
        if (!isElement(child)) continue;
        const tag = tagName(child);
        if (tag === 'table') {
          texts.push(...cellTexts(child));
          continue;
        }
        if (DROP_TAGS.has(tag)) continue;
        if (tag === 'p' || tag === 'div' || tag === 'li') {
          const t = plainInlineText(child.childNodes);
          if (t) texts.push(t);
          continue;
        }
        const t = plainInlineText([child]);
        if (t) texts.push(t);
      }
      return;
    }
    // Un a capo dentro una cella separa due voci.
    texts.push(...plainInlineText(cell.childNodes).split(/\s*\n\s*/).filter(Boolean));
  };

  const walkRows = (root: HTMLElement) => {
    const rows = [...root.childNodes].filter(
      (n): n is HTMLElement => isElement(n) && tagName(n) === 'tr'
    );
    const sections = [...root.childNodes].filter(
      (n): n is HTMLElement =>
        isElement(n) && ['thead', 'tbody', 'tfoot'].includes(tagName(n))
    );
    for (const section of sections) walkRows(section);
    for (const row of rows) {
      for (const child of row.childNodes) {
        if (!isElement(child)) continue;
        const tag = tagName(child);
        if (tag !== 'th' && tag !== 'td') continue;
        pushCellContent(child);
      }
    }
  };

  walkRows(table);
  if (texts.length === 0) {
    for (const cell of table.querySelectorAll('th, td')) {
      if (!isElement(cell)) continue;
      pushCellContent(cell);
    }
  }
  return texts;
}

type ListBuffer = { kind: 'ul' | 'ol'; start: number; items: string[] };

/** `<ol>` che conserva il numero di partenza, se non è 1. */
function listOpen(tag: string, start: number): string {
  return tag === 'ol' && start >= 0 && start !== 1 ? `<ol start="${start}">` : `<${tag}>`;
}

function flushList(buffer: ListBuffer | null, parts: string[]): ListBuffer | null {
  if (!buffer || buffer.items.length === 0) return null;
  const lis = buffer.items.map((item) => `<li><p>${item}</p></li>`).join('');
  parts.push(`${listOpen(buffer.kind, buffer.start)}${lis}</${buffer.kind}>`);
  return null;
}

/**
 * Una voce di elenco con tutto il suo contenuto: ogni paragrafo, ogni a capo e ogni sotto-elenco,
 * nell'ordine in cui stanno. Prima si teneva solo il primo paragrafo e il resto spariva senza
 * avviso (incollando da Word o importando un .docx con voci su più paragrafi o con sotto-elenchi).
 */
function serializeCleanListItem(li: HTMLElement): string {
  const blocks: string[] = [];
  let run: Node[] = [];
  const flush = () => {
    if (!run.length) return;
    const inner = inlineParagraph(run);
    if (inner) blocks.push(`<p>${inner}</p>`);
    run = [];
  };
  const collect = (nodes: Node[]) => {
    for (const child of nodes) {
      if (isElement(child)) {
        const tag = tagName(child);
        if (DROP_TAGS.has(tag)) continue;
        if (tag === 'ul' || tag === 'ol') {
          flush();
          const nested = serializeCleanList(child);
          if (nested) blocks.push(nested);
          continue;
        }
        if (tag === 'p' || /^h[1-6]$/.test(tag)) {
          flush();
          run = [...child.childNodes];
          flush();
          continue;
        }
        if (tag === 'div' || tag === 'section' || tag === 'article' || tag === 'blockquote') {
          flush();
          collect(child.childNodes);
          flush();
          continue;
        }
      }
      run.push(child);
    }
  };
  collect(li.childNodes);
  flush();
  return blocks.length ? `<li>${blocks.join('')}</li>` : '';
}

function serializeCleanList(list: HTMLElement): string {
  const tag = tagName(list);
  const items = list.childNodes
    .filter((child): child is HTMLElement => isElement(child) && tagName(child) === 'li')
    .map(serializeCleanListItem)
    .filter(Boolean)
    .join('');
  const start = Number.parseInt(list.getAttribute('start') ?? '1', 10);
  return items ? `${listOpen(tag, start)}${items}</${tag}>` : '';
}

function serializeCleanBlocks(
  nodes: Node[],
  warnings: Set<ContentCleanWarning>,
  options: CleanEditorOptions = {}
): string {
  const preserveHeadings = options.preserveHeadings === true;
  const sceneBreaks = options.sceneBreaks === true;
  const parts: string[] = [];
  let listBuffer: ListBuffer | null = null;

  const pushParagraph = (inner: string) => {
    listBuffer = flushList(listBuffer, parts);
    // Un paragrafo fatto solo di «* * *», «---» o «___» è un separatore di scena (così lo scrive
    // anche l'esportazione in Word), non testo con asterischi.
    if (sceneBreaks && SCENE_BREAK_TEXT.test(inner.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim())) {
      parts.push('<hr>');
      return;
    }
    if (inner) parts.push(`<p>${inner}</p>`);
  };

  const pushRaw = (html: string) => {
    listBuffer = flushList(listBuffer, parts);
    if (html) parts.push(html);
  };

  const pushListItem = (kind: 'ul' | 'ol', bodyHtml: string, start = 1): boolean => {
    if (!bodyHtml.trim()) return false;
    if (!listBuffer || listBuffer.kind !== kind) {
      listBuffer = flushList(listBuffer, parts);
      listBuffer = { kind, start, items: [] };
    }
    listBuffer.items.push(bodyHtml.trim());
    return true;
  };

  /**
   * List rules (paste):
   * - · • § + space → bullet, with or without mso-list
   * - 1. 1) a. a) A. / o + space → only inside mso-list / MsoListParagraph
   * - mso-list with no recognisable marker → bullet, full text kept
   * - otherwise leave the paragraph unchanged
   */
  const tryConsumeAsListItem = (el: HTMLElement): boolean => {
    /** Il testo della voce senza il segno, con grassetto, corsivo e a capo al loro posto. */
    const without = (marker: string): string => {
      const inner = inlineParagraph(el.childNodes);
      const open = /^(?:<(?:strong|em)>)*/.exec(inner)?.[0] ?? '';
      const sign = escapeHtmlText(marker.trimEnd());
      return inner.startsWith(open + sign)
        ? open + inner.slice(open.length + sign.length).trimStart()
        : escapeHtmlText(plain.slice(marker.length).trim());
    };

    const mso = isMsoListParagraph(el);
    const plain = plainInlineText(el.childNodes);
    if (!plain) return false;

    const safe = SAFE_BULLET_GLYPH.exec(plain);
    if (safe) {
      return pushListItem('ul', without(safe[0]));
    }

    if (mso) {
      const ordered = MSO_ORDERED_MARKER.exec(plain);
      if (ordered) {
        return pushListItem('ol', without(ordered[0]), Number.parseInt(ordered[1], 10) || 1);
      }
      const oBullet = MSO_O_BULLET.exec(plain);
      if (oBullet) {
        return pushListItem('ul', without(oBullet[0]));
      }
      // mso-list without a visible marker we recognize → bullet, keep full text.
      return pushListItem('ul', inlineParagraph(el.childNodes));
    }

    return false;
  };

  /** Testo sciolto fra i blocchi: i pezzi di fila sono un solo paragrafo, due a capo lo chiudono. */
  let run: Node[] = [];
  let lastWasBreak = false;
  const flushRun = () => {
    const inner = inlineParagraph(run);
    if (inner) pushParagraph(inner);
    run = [];
    lastWasBreak = false;
  };

  for (const node of nodes) {
    if (isInline(node)) {
      const isBreak = isElement(node) && tagName(node) === 'br';
      if (isBreak && lastWasBreak) {
        flushRun();
        continue;
      }
      if (isBreak || (node.text ?? '').trim()) lastWasBreak = isBreak;
      run.push(node);
      continue;
    }
    if (!isElement(node)) continue;
    flushRun();
    const tag = tagName(node);

    if (tag === 'table') {
      warnings.add('tables');
      listBuffer = flushList(listBuffer, parts);
      for (const cell of cellTexts(node)) {
        parts.push(`<p>${escapeHtmlText(cell)}</p>`);
      }
      continue;
    }

    if (tag === 'hr') {
      pushRaw('<hr>');
      continue;
    }

    if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'h5' || tag === 'h6') {
      listBuffer = flushList(listBuffer, parts);
      const inner = unwrapHeadingStyleBold(serializeCleanInline(node.childNodes).trim());
      if (inner) {
        if (preserveHeadings) {
          const h = headingTagFor(tag);
          parts.push(`<${h}>${inner}</${h}>`);
        } else {
          // Paste: titles become normal paragraphs; style-bold already stripped.
          pushParagraph(inner);
        }
      }
      continue;
    }

    if (tag === 'p') {
      if (tryConsumeAsListItem(node)) continue;
      if (hasBlockChild(node.childNodes)) {
        pushRaw(serializeCleanBlocks(node.childNodes, warnings, options));
        continue;
      }
      pushParagraph(inlineParagraph(node.childNodes));
      continue;
    }

    if (tag === 'div' || tag === 'section' || tag === 'article') {
      if (tryConsumeAsListItem(node)) continue;
      if (hasBlockChild(node.childNodes)) {
        pushRaw(serializeCleanBlocks(node.childNodes, warnings, options));
        continue;
      }
      pushParagraph(inlineParagraph(node.childNodes));
      continue;
    }

    if (tag === 'blockquote') {
      listBuffer = flushList(listBuffer, parts);
      const inner = serializeCleanBlocks(node.childNodes, warnings, options);
      if (inner) parts.push(`<blockquote>${inner}</blockquote>`);
      continue;
    }

    if (tag === 'ul' || tag === 'ol') {
      listBuffer = flushList(listBuffer, parts);
      const items = node.childNodes.filter(
        (child): child is HTMLElement => isElement(child) && tagName(child) === 'li'
      );
      if (items.length === 0) continue;
      const list = serializeCleanList(node);
      if (list) parts.push(list);
      continue;
    }

    if (tag === 'li') {
      if (hasBlockChild(node.childNodes)) {
        pushRaw(serializeCleanBlocks(node.childNodes, warnings, options));
        continue;
      }
      pushParagraph(inlineParagraph(node.childNodes));
      continue;
    }

    const nested = serializeCleanBlocks(node.childNodes, warnings, options);
    if (nested) pushRaw(nested);
  }

  flushRun();
  flushList(listBuffer, parts);
  return parts.join('');
}

/** Clean arbitrary HTML (Word, web, other editors) into archive-safe HTML + Markdown. */
export function cleanEditorIncomingHtml(
  html: string,
  options: CleanEditorOptions = {}
): CleanedEditorContent {
  const warnings = new Set<ContentCleanWarning>();
  // Un carattere invisibile rimasto nell'editor e tolto dal testo salvato bloccherebbe il foglio.
  const raw = (html ?? '').replace(CONTROL_CHARS, '').trim();
  if (!raw) return { markdown: '', html: '', warnings: [] };

  if (raw.includes('<img') || raw.includes('<picture') || raw.includes('<svg')) {
    warnings.add('images');
  }
  if (/<table\b/i.test(raw)) warnings.add('tables');

  const root = parse(raw, { comment: false });
  const cleanedHtml = serializeCleanBlocks(root.childNodes, warnings, options);
  const markdown = htmlToArchiveMarkdown(cleanedHtml);
  return {
    markdown,
    html: cleanedHtml,
    warnings: Array.from(warnings),
  };
}

/** Plain pasted text → Markdown paragraph(s). */
export function cleanEditorIncomingPlainText(
  text: string,
  options: CleanEditorOptions = {}
): CleanedEditorContent {
  const raw = (text ?? '').replace(/\r\n/g, '\n').trim();
  if (!raw) return { markdown: '', html: '', warnings: [] };
  const html = raw
    .split(/\n{2,}/)
    .map((p) => `<p>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>')}</p>`)
    .join('');
  return cleanEditorIncomingHtml(html, options);
}
