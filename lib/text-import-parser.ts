import { appendMarkdown } from '@/lib/editor/single-document';
import {
  detectSectionsFromHtml,
  MAMMOTH_STYLE_MAP,
  type HtmlHeadingChunk,
} from '@/lib/import/html-normalizer';
import { decodeTextFile } from '@/lib/import/decode-text';
import { rtfElementsToHtml, withoutRtfListTables } from '@/lib/import/rtf-html';
import { linesToHtml, markTextHeadings } from '@/lib/import/text-headings';
import {
  cleanEditorIncomingHtml,
  type ContentCleanWarning,
} from '@/lib/editor-content-clean';
import { htmlToArchiveMarkdown } from '@/lib/archive-markdown';
import { isChunkLoadError } from '@/lib/chunk-load-error';
import type { Language } from '@/lib/i18n/translations';

export interface ParsedSection {
  title: string;
  /** Archive Markdown body for the section/chapter. */
  content: string;
  sectionKey?: string | null;
  confidence?: 'high' | 'medium' | 'low' | 'none';
}

export interface ParsedText {
  /** Archive Markdown (not HTML). */
  content: string;
  sections?: ParsedSection[];
  headingChunks?: HtmlHeadingChunk[];
  hasSections: boolean;
  fileNames?: string[];
  warnings?: ContentCleanWarning[];
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 10;

export class TextImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TextImportError';
  }
}

function mergeParsed(results: ParsedText[]): ParsedText {
  if (results.length === 0) {
    return { content: '', hasSections: false };
  }
  if (results.length === 1) return results[0];

  const warnings = Array.from(new Set(results.flatMap((r) => r.warnings ?? [])));
  const hasAnySections = results.some((r) => r.hasSections && r.sections?.length);
  if (hasAnySections) {
    const sections: ParsedSection[] = [];
    for (const r of results) {
      if (r.hasSections && r.sections?.length) {
        sections.push(...r.sections);
      } else if (r.content.trim()) {
        sections.push({ title: '', content: r.content });
      }
    }
    return {
      content: '',
      sections,
      hasSections: sections.length > 0,
      fileNames: results.flatMap((r) => r.fileNames ?? []),
      warnings,
    };
  }

  // Ogni file è già Markdown d'archivio (finalizeParsed): si uniscono i paragrafi, non si rileggono come HTML.
  const content = results.reduce((acc, r) => appendMarkdown(acc, r.content), '');
  return {
    content,
    hasSections: false,
    fileNames: results.flatMap((r) => r.fileNames ?? []),
    warnings,
  };
}

/** Import keeps h1–h6 so detectSectionsFromHtml still finds chapters. Paste flattens them. */
const IMPORT_CLEAN = { preserveHeadings: true, sceneBreaks: true } as const;

function finalizeParsed(html: string, language: Language, fileName?: string): ParsedText {
  const { html: cleaned, warnings } = cleanEditorIncomingHtml(html, IMPORT_CLEAN);
  const withHeadings = markTextHeadings(cleaned);
  const fileNames = fileName ? [fileName] : undefined;
  const sections = detectSectionsFromHtml(withHeadings, language);

  if (sections && sections.length > 0) {
    return {
      content: '',
      sections: sections.map((s) => ({
        title: s.title,
        content: htmlToArchiveMarkdown(s.content),
        sectionKey: s.sectionKey,
        confidence: s.confidence,
      })),
      headingChunks: sections.map((s) => ({ title: s.title, html: s.content })),
      hasSections: sections.some((s) => s.title),
      fileNames,
      warnings,
    };
  }

  return { content: htmlToArchiveMarkdown(withHeadings), hasSections: false, fileNames, warnings };
}

export async function parseTextFile(
  file: File,
  language: Language = 'en'
): Promise<ParsedText> {
  if (file.size > MAX_FILE_SIZE) {
    throw new TextImportError('FILE_TOO_LARGE');
  }

  const extension = file.name.split('.').pop()?.toLowerCase();

  try {
    let html: string;
    switch (extension) {
      case 'txt':
        html = await readTxtHtml(file);
        break;
      case 'rtf':
        html = await readRtfHtml(file);
        break;
      case 'docx':
        html = await readDocxHtml(file);
        break;
      case 'doc':
        throw new TextImportError('DOC_UNSUPPORTED');
      default:
        throw new TextImportError('FORMAT_UNSUPPORTED');
    }
    return finalizeParsed(html, language, file.name);
  } catch (error) {
    if (error instanceof TextImportError) throw error;
    throw new TextImportError(isChunkLoadError(error) ? 'APP_UPDATED' : 'READ_ERROR');
  }
}

export async function parseTextFiles(
  files: File[],
  language: Language = 'en'
): Promise<ParsedText> {
  if (files.length > MAX_FILES) {
    throw new TextImportError('TOO_MANY_FILES');
  }
  const parsed: ParsedText[] = [];
  for (const file of files) {
    parsed.push(await parseTextFile(file, language));
  }
  const merged = mergeParsed(parsed);
  if (merged.hasSections && merged.sections) {
    return {
      ...merged,
      headingChunks: merged.sections.map((s) => ({ title: s.title, html: s.content })),
    };
  }
  // Il contenuto è già Markdown d'archivio: rileggerlo come HTML farebbe sparire gli a capo tra i paragrafi.
  return merged;
}

async function readTxtHtml(file: File): Promise<string> {
  const text = decodeTextFile(await file.arrayBuffer());
  if (text === null) throw new TextImportError('READ_ERROR');
  return linesToHtml(text);
}

async function readRtfHtml(file: File): Promise<string> {
  const { RTFJS } = await import('rtf.js');
  const arrayBuffer = await file.arrayBuffer();
  try {
    const doc = new RTFJS.Document(withoutRtfListTables(arrayBuffer), {});
    return rtfElementsToHtml(await doc.render());
  } catch {
    throw new TextImportError('RTF_READ_ERROR');
  }
}

async function readDocxHtml(file: File): Promise<string> {
  const mammoth = await import('mammoth');
  const arrayBuffer = await file.arrayBuffer();
  try {
    const result = await mammoth.convertToHtml({ arrayBuffer }, { styleMap: MAMMOTH_STYLE_MAP });
    // La freccia «↑» in fondo a ogni nota è un rimando di pagina web, non testo dell'autore.
    return result.value.replace(/\s*<a href="#(?:footnote|endnote)-ref-[^"]*">↑<\/a>/g, '');
  } catch {
    throw new TextImportError('DOCX_READ_ERROR');
  }
}

/** Testo semplice, oppure HTML (incollato, o letto da un PDF) se contiene dei tag. */
export function parsePastedText(text: string, language: Language = 'en'): ParsedText {
  return finalizeParsed(/<[a-z!/]/i.test(text) ? text : linesToHtml(text), language);
}

export function getImportErrorMessage(
  code: string,
  t: { importDialog: Record<string, string>; errors: { appUpdated: string } }
): string {
  const map: Record<string, string> = {
    FILE_TOO_LARGE: t.importDialog.fileTooLarge,
    DOC_UNSUPPORTED: t.importDialog.docUnsupported,
    FORMAT_UNSUPPORTED: t.importDialog.formatUnsupported,
    READ_ERROR: t.importDialog.fileReadError,
    RTF_READ_ERROR: t.importDialog.fileReadError,
    DOCX_READ_ERROR: t.importDialog.fileReadError,
    TOO_MANY_FILES: t.importDialog.tooManyFiles,
    APP_UPDATED: t.errors.appUpdated,
  };
  return map[code] ?? t.importDialog.fileReadError;
}
