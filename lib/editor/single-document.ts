import {
  BIOGRAPHY_SECTIONS,
  type BiographyContent,
  getSectionData,
} from '@/lib/editor-constants';
import {
  htmlToArchiveMarkdown,
  looksLikeStoredHtml,
  storedToArchiveMarkdown,
  storedToPlainText,
} from '@/lib/archive-markdown';

export interface ChapterAnchor {
  index: number;
  title: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Riga di titolo in Markdown: i segni che il titolo contiene («#», «[») restano testo. */
function headingLine(title: string): string {
  return htmlToArchiveMarkdown(`<h1>${escapeHtml(title.replace(/\s+/g, ' ').trim())}</h1>`);
}

export function htmlHasText(html: string | null | undefined): boolean {
  if (!html) return false;
  const plain = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > 0;
}

export function listChapterAnchors(stored: string | null | undefined): ChapterAnchor[] {
  if (!stored) return [];
  if (looksLikeStoredHtml(stored)) {
    const anchors: ChapterAnchor[] = [];
    const pattern = /<h1\b[^>]*>([\s\S]*?)<\/h1>/gi;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(stored))) {
      const title = storedToPlainText(match[0]).replace(/\s+/g, ' ').trim();
      if (!title) continue;
      anchors.push({ index: anchors.length, title });
    }
    return anchors;
  }

  const anchors: ChapterAnchor[] = [];
  for (const line of stored.split('\n')) {
    const match = /^#\s+(.+)$/.exec(line.trim());
    if (!match) continue;
    // Il titolo come si legge, senza i segni di Markdown («&amp;», «\[1943\]»).
    const title = storedToPlainText(line.trim()).replace(/\s+/g, ' ').trim();
    if (!title) continue;
    anchors.push({ index: anchors.length, title });
  }
  return anchors;
}

export function sectionsToDocumentHtml(
  sections: Array<{ title: string; content: string }>
): string {
  return sections
    .map((section) => {
      const body = section.content || '';
      const title = section.title.trim();
      if (!title) return body;
      return `<h1>${escapeHtml(title)}</h1>${body}`;
    })
    .join('');
}

/** Join imported chapters into one archive-Markdown sheet. */
export function sectionsToDocumentMarkdown(
  sections: Array<{ title: string; content: string }>
): string {
  return sections
    .map((section) => {
      const body = storedToArchiveMarkdown(section.content || '').trim();
      const title = section.title.trim();
      if (!title) return body;
      const heading = headingLine(title);
      return body ? `${heading}\n\n${body}` : heading;
    })
    .filter(Boolean)
    .join('\n\n');
}

export function appendMarkdown(existing: string, incoming: string): string {
  const left = storedToArchiveMarkdown(existing).replace(/\s+$/, '');
  const right = storedToArchiveMarkdown(incoming).replace(/^\s+/, '');
  if (!left) return right;
  if (!right) return left;
  return `${left}\n\n${right}`;
}

export function appendChapter(stored: string, title: string): string {
  const heading = headingLine(title);
  const base = storedToArchiveMarkdown(stored).replace(/\s+$/, '');
  if (!base) return heading;
  return `${base}\n\n${heading}\n`;
}

/**
 * One sheet. An existing free-text document is kept as-is.
 * Otherwise each section that already has text becomes a chapter.
 * Empty preset sections are left out.
 */
export function composeSingleDocument(
  content: BiographyContent,
  freeflow: string | null | undefined,
  sectionTitle: (key: string) => string
): string {
  if (htmlHasText(freeflow)) return freeflow ?? '';

  const parts: string[] = [];
  for (const section of BIOGRAPHY_SECTIONS) {
    const text = getSectionData(content, section.key).text;
    if (!htmlHasText(text)) continue;
    if (/^\s*<h1\b/i.test(text)) {
      parts.push(text);
    } else {
      parts.push(`<h1>${escapeHtml(sectionTitle(section.key))}</h1>${text}`);
    }
  }
  return parts.join('');
}
