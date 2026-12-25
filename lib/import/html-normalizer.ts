import { BIOGRAPHY_SECTIONS } from '@/lib/editor-constants';
import type { Language } from '@/lib/i18n/translations';
import { translations } from '@/lib/i18n/translations';
import { stripHtmlToPlain } from '@/lib/import/html-blocks';

export const MAMMOTH_STYLE_MAP = [
  "p[style-name='Heading 1'] => h1:fresh",
  "p[style-name='Heading 2'] => h2:fresh",
  "p[style-name='Heading 3'] => h3:fresh",
  "p[style-name='Heading 4'] => h3:fresh",
  "p[style-name='Titolo 1'] => h1:fresh",
  "p[style-name='Titre 1'] => h1:fresh",
  "p[style-name='Überschrift 1'] => h1:fresh",
  "p[style-name='Titolo 2'] => h2:fresh",
  "p[style-name='Titre 2'] => h2:fresh",
  "p[style-name='Überschrift 2'] => h2:fresh",
  "p[style-name='Titolo 3'] => h3:fresh",
  "p[style-name='Titre 3'] => h3:fresh",
  "p[style-name='Überschrift 3'] => h3:fresh",
  "p[style-name='Title'] => h1:fresh",
  "p[style-name='Titolo'] => h1:fresh",
  // Senza, l'ultima parola di una pagina si attacca alla prima della pagina dopo.
  "br[type='page'] => br",
  "p[style-name='Subtitle'] => h2:fresh",
  "r[style-name='Strong'] => strong",
  "b => strong",
  "i => em",
];

export interface HtmlHeadingChunk {
  title: string;
  html: string;
}

export function splitHtmlByTopHeadings(
  html: string,
  level: 'h1' | 'h2' = 'h1'
): HtmlHeadingChunk[] {
  const re = new RegExp(`<${level}\\b[^>]*>([\\s\\S]*?)<\\/${level}>`, 'gi');
  const matches = Array.from(html.matchAll(re));
  if (matches.length === 0) return [];

  const chunks: HtmlHeadingChunk[] = [];
  let lastEnd = 0;

  for (const match of matches) {
    // Un titolo sta su una riga: un a capo dentro (Maiusc+Invio in Word) diventa uno spazio.
    const title = stripHtmlToPlain(match[1]).replace(/\s+/g, ' ').trim();
    const start = match.index ?? 0;
    const before = html.slice(lastEnd, start).trim();
    if (before && chunks.length === 0 && before.replace(/<[^>]+>/g, '').trim()) {
      chunks.push({ title: '', html: before });
    }
    const nextStart = start + match[0].length;
    const nextHeading = html.slice(nextStart).search(new RegExp(`<${level}\\b`, 'i'));
    const bodyEnd = nextHeading === -1 ? html.length : nextStart + nextHeading;
    const body = html.slice(nextStart, bodyEnd).trim();
    chunks.push({ title, html: body });
    lastEnd = bodyEnd;
  }

  return chunks.filter((c) => c.title || c.html.trim());
}

function normalizeTitle(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim();
}

export function matchSectionTitle(
  title: string,
  language: Language = 'en'
): { key: string; confidence: 'high' | 'medium' | 'low' } | null {
  const norm = normalizeTitle(title);
  if (!norm) return null;

  for (const section of BIOGRAPHY_SECTIONS) {
    if (normalizeTitle(section.key) === norm || normalizeTitle(section.title) === norm) {
      return { key: section.key, confidence: 'high' };
    }
    const localized =
      translations[language].sectionTitles[
        section.key as keyof typeof translations.en.sectionTitles
      ];
    if (localized && normalizeTitle(localized) === norm) {
      return { key: section.key, confidence: 'high' };
    }
  }

  for (const section of BIOGRAPHY_SECTIONS) {
    const localized =
      translations[language].sectionTitles[
        section.key as keyof typeof translations.en.sectionTitles
      ];
    const candidates = [section.key, section.title, localized].filter(Boolean) as string[];
    for (const c of candidates) {
      const cn = normalizeTitle(c);
      if (cn && (norm.includes(cn) || cn.includes(norm)) && norm.length >= 4) {
        return { key: section.key, confidence: 'medium' };
      }
    }
  }

  return null;
}

export function detectSectionsFromHtml(
  html: string,
  language: Language = 'en'
): Array<{ title: string; content: string; sectionKey: string | null; confidence: 'high' | 'medium' | 'low' | 'none' }> | null {
  const chunks = splitHtmlByTopHeadings(html, 'h1');
  if (chunks.length <= 1 && !chunks[0]?.title) return null;

  return chunks.map((chunk) => {
    if (!chunk.title) {
      return { title: '', content: chunk.html, sectionKey: null, confidence: 'none' as const };
    }
    const match = matchSectionTitle(chunk.title, language);
    return {
      title: chunk.title,
      content: chunk.html,
      sectionKey: match?.key ?? null,
      confidence: match?.confidence ?? ('none' as const),
    };
  });
}
