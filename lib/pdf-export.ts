import jsPDF from 'jspdf';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  COVER_BORDER,
  COVER_INNER_PAD,
  COVER_PAGE_W,
  COVER_PT_AUTHOR,
  COVER_PT_TITLE,
  computeCoverCompositeLayout,
  splitTitleAuthorLines,
} from '@/lib/pdf/cover-composite-layout';
import { rasterizeCoverPhotoRoundedBrowser } from '@/lib/pdf/cover-photo-raster';
import { renderSemanticHtmlBody } from '@/lib/pdf/semantic-html-renderer';
import { addImageFitted, getNaturalImageSize } from '@/lib/pdf/photo-fit';
import { splitTextToSizeLang } from '@/lib/pdf/text-wrap';
import { glyphCheckFor, printableText, unprintableCharacters } from '@/lib/pdf/printable-text';
import { exportFileBase } from '@/lib/export-file-name';
import { isContentLicenseUri, CONTENT_LICENSE_OPTIONS } from '@/lib/rights';
import { isPdfScriptCovered } from '@/lib/pdf/covered-scripts';
import { resolvePdfBiographyLabels } from '@/lib/biography-display';
import { translations as i18nTranslations, type Language } from '@/lib/i18n/translations';
import {
  buildPermanenceHeaderLines,
  uiLangFromTag,
  type PermanenceExportBiography,
  type PermanenceExportEvent,
  type PermanenceExportRelation,
} from '@/lib/permanence-text-export';
import { resolveMediaOwnerId, type MediaOwnerClient } from '@/lib/edition-media-owner';
import { resolveEditionIdentity, type EditionIdentityClient } from '@/lib/edition-identity';
import { loadLifeFactsForExport } from '@/lib/edition-life-facts';
import { GALLERY_PHOTO_LAYOUTS } from '@/lib/biography-media-constants';

type PdfSupabase = SupabaseClient<any, any, any>;
import { storedToPlainText, storedToSafeHtml } from '@/lib/archive-markdown';
import { BIOGRAPHY_SECTIONS } from './editor-constants';
import { supabase } from './supabase';

/** Server-side PDF generation can inject the service-role client (cover/media/storage). */
let pdfSupabaseOverride: PdfSupabase | null = null;

export function setPdfExportSupabaseClient(client: PdfSupabase | null): void {
  pdfSupabaseOverride = client;
}

function getPdfSupabase(): PdfSupabase {
  return (pdfSupabaseOverride ?? supabase) as PdfSupabase;
}

export interface BiographyData {
  id?: string;
  title: string;
  author_name: string;
  subject_name?: string | null;
  biography_type?: 'autobiography' | 'memorial';
  content: Record<string, { text: string }>;
  content_freeflow?: string;
  biography_mode?: 'sections' | 'freeflow';
  narrative_order?: string[] | null;
  final_version?: string | null;
  status?: string;
  created_at: string;
  /** Permanent identifier; the PDF header also loads it from the row. */
  um_id?: string | null;
}

const DRAFT_WATERMARK_LABELS: Record<number, Record<string, string>> = {
  1: { en: 'DRAFT', it: 'BOZZA', fr: 'BROUILLON', de: 'ENTWURF' },
  2: { en: 'SECOND DRAFT', it: 'SECONDA BOZZA', fr: 'SECOND BROUILLON', de: 'ZWEITER ENTWURF' },
  3: {
    en: 'THIRD DRAFT — FINAL REVIEW',
    it: 'TERZA BOZZA — REVISIONE FINALE',
    fr: 'TROISIÈME BROUILLON — RÉVISION FINALE',
    de: 'DRITTER ENTWURF — ABSCHLIESSENDE ÜBERPRÜFUNG',
  },
};

function getDraftLabel(iteration: number, language: string): string {
  const labels = DRAFT_WATERMARK_LABELS[iteration];
  if (labels) return labels[language] ?? labels['en'];
  const generic: Record<string, string> = {
    en: `DRAFT ${iteration}`,
    it: `BOZZA ${iteration}`,
    fr: `BROUILLON ${iteration}`,
    de: `ENTWURF ${iteration}`,
  };
  return generic[language] ?? generic.en;
}

function drawDraftWatermark(doc: jsPDF, label: string): void {
  const docAny = doc as any;
  const savedGState = typeof docAny.saveGraphicsState === 'function';
  if (savedGState) docAny.saveGraphicsState();

  doc.setFont('NotoSerif', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(200, 50, 50);

  const centerX = B5_W / 2;
  const centerY = B5_H / 2;

  docAny.setGState ? docAny.setGState(new (docAny.GState ?? Object)({ opacity: 0.12 })) : null;

  doc.text(label, centerX, centerY, {
    align: 'center',
    angle: 45,
  });

  if (savedGState) docAny.restoreGraphicsState();

  doc.setFont('NotoSerif', 'normal');
  doc.setTextColor(0, 0, 0);
}

interface BookStructure {
  /** When true, insert the short credits leaf (author, date, «Created with …»); default false */
  include_author_copyright_page: boolean;
  dedication_content: string | null;
  dedication_enabled: boolean;
  epigraph_content: string | null;
  epigraph_source: string | null;
  epigraph_enabled: boolean;
  preface_content: string | null;
  preface_enabled: boolean;
  epilogue_content: string | null;
  epilogue_enabled: boolean;
  acknowledgements_content: string | null;
  acknowledgements_enabled: boolean;
  specific_credits_content: string | null;
  specific_credits_enabled: boolean;
}

export type PdfReadinessIssue =
  | 'missing-cover'
  | 'cover-unreachable'
  | 'missing-title'
  | 'missing-author'
  | 'missing-content'
  | 'missing-mode'
  | 'unsupported-script';

export function getPdfReadinessMessage(issue: PdfReadinessIssue, noCoverPhotoWarning?: string): string {
  switch (issue) {
    case 'missing-cover': return noCoverPhotoWarning ?? 'A cover photo is required.';
    case 'cover-unreachable': return 'Cover photo cannot be reached. Please re-upload.';
    case 'missing-title': return 'A biography title is required.';
    case 'missing-author': return 'An author name is required.';
    case 'missing-content': return 'At least one section must have content.';
    case 'missing-mode': return 'Biography mode is not set.';
    case 'unsupported-script':
      return 'PDF export is not available for this writing system yet. Use the plain-text export instead.';
    default: return issue;
  }
}

const B5_W = 176;
const B5_H = 250;

/** Reset page MediaBox after cover drawing — oversized addImage can widen page 1 in some viewers. */
function enforceB5PageDimensions(doc: jsPDF): void {
  const internal = (doc as any).internal;
  if (!internal) return;
  const pageNum = internal.getNumberOfPages?.() ?? 1;
  if (typeof internal.setPage === 'function') {
    internal.setPage(pageNum);
  }
  const ps = internal.pageSize;
  if (ps) {
    if (typeof ps.setWidth === 'function' && typeof ps.setHeight === 'function') {
      ps.setWidth(B5_W);
      ps.setHeight(B5_H);
    } else {
      ps.width = B5_W;
      ps.height = B5_H;
    }
  }
}

const SAFE_MARGIN = 5;

const MARGIN_TOP = 15;
const MARGIN_BOTTOM = 20;
/** Symmetric left/right text margins (no gutter offset — equal borders for screen and print). */
const MARGIN_SIDE = 18;
const MARGIN_INNER = MARGIN_SIDE;
const MARGIN_OUTER = MARGIN_SIDE;

/** Extra mm from inner text top for free-flow body paragraphs (lighter layout, no running title) */
const FREEFLOW_EXTRA_TOP_MARGIN_MM = 10;

/** Section-mode chapter title start Y (large heading); clears top margin */
const SECTION_HEADING_TOP_MM = MARGIN_TOP + 12;
const CHAPTER_HEADING_BODY_GAP_MM = 8;

const PT_BODY = 11;
const PT_CHAPTER = 22;
const PT_PAGE_NUM = 10;
const PT_CREDITS = 9;
const PT_TITLE_PAGE_TITLE = 28;
const PT_TITLE_PAGE_AUTHOR = 11;

const LINE_HEIGHT_BODY = 1.6;

const LOGO_SVG_PATH =
  'M173.05,321.36c6.48,4.65 12.13,9.91 16.82,15.70c25.72,-15.43 47.63,-35.95 64.62,-59.97c9.84,-13.95 18.06,-29.07 24.37,-45.04l3.94,-10.87c5.76,-17.31 9.39,-35.51 10.56,-54.26l0.12,-7.75l-96.15,-0.05c-1.83,3.74 -4.03,7.38 -6.59,10.88c-8.53,11.66 -20.82,21.46 -35.54,28.34c-1.14,0.54 -2.26,1.10 -3.36,1.67c-0.15,0.06 -0.29,0.14 -0.43,0.22c-23.46,12.32 -37.78,33.04 -37.66,54.91c0.06,10.83 3.71,21.62 10.54,31.22c5.42,7.60 12.75,14.33 21.46,19.73c-3.78,1.91 -7.41,4.01 -10.85,6.27c-7.29,-5.17 -13.52,-11.14 -18.54,-17.80c-8.93,-11.82 -13.68,-25.44 -13.76,-39.36c-0.07,-13.93 4.53,-27.59 13.31,-39.51c8.38,-11.37 20.35,-20.90 34.61,-27.56c9.71,-4.54 18.05,-10.41 24.68,-17.18c3.63,-3.70 6.75,-7.67 9.32,-11.84l-63.13,-0.03c5.50,8.87 13.56,16.82 23.75,23.19c-3.80,1.87 -7.45,3.95 -10.90,6.20c-7.35,-5.27 -13.62,-11.32 -18.65,-18.05c-2.72,-3.64 -5.05,-7.43 -6.98,-11.35l-94.79,-0.05l0.12,7.89c1.17,18.75 4.80,36.95 10.56,54.26l4.90,13.71h0.19c6.15,14.93 13.97,29.08 23.23,42.20c17.17,24.28 39.37,44.99 65.46,60.47c8.43,-10.67 20.06,-19.64 33.81,-26.07c1.19,-0.55 2.35,-1.14 3.49,-1.73c0.08,-0.04 0.15,-0.07 0.22,-0.11c23.50,-12.31 37.86,-33.05 37.74,-54.95c-0.06,-10.13 -3.25,-20.22 -9.25,-29.34c-0.01,-0.01 -0.02,-0.03 -0.03,-0.05c-0.41,-0.61 -0.83,-1.22 -1.25,-1.83c-5.41,-7.60 -12.75,-14.32 -21.46,-19.72c3.78,-1.91 7.41,-4.01 10.87,-6.29c7.29,5.17 13.52,11.14 18.54,17.79c8.92,11.83 13.68,25.44 13.76,39.36c0.07,13.92 -4.53,27.59 -13.32,39.51c-8.37,11.37 -20.34,20.91 -34.61,27.57c-1.51,0.70 -2.98,1.45 -4.42,2.21c-0.05,0.02 -0.10,0.05 -0.15,0.08c-9.66,5.16 -17.77,11.71 -23.96,19.14c6.71,3.51 13.65,6.69 20.81,9.51l4.59,1.43l4.59,-1.43c7.48,-2.94 14.72,-6.28 21.71,-9.98c-4.84,-5.63 -10.82,-10.73 -17.79,-15.10c3.80,-1.88 7.44,-3.95 10.90,-6.20zM293.77,140.32v-35.28c-49.86,-2.05 -89.98,-42.58 -91.35,-92.61h-43.52c1.40,73.97 60.94,133.98 134.74,136.12zM293.77,85.44v-10.65v-23.68c-20.16,-1.92 -36.17,-18.33 -37.47,-38.67h-43.57c1.37,44.35 36.86,80.26 81.04,82.29zM293.77,12.43h-27.15c1.25,14.66 12.67,26.46 27.15,28.30zM158.72,148.88l85.17,0c-38.93,-15.11 -69.98,-46.12 -85.17,-85.01zM148.57,12.43h-135.05v62.35h0.03v10.65h-0.03v54.89l0.13,8.55l134.92,0zM152.79,365.60c-0.11,-0.03 -0.23,-0.07 -0.35,-0.10c-44.84,-15.94 -82.27,-45.08 -108.49,-82.16c-11.86,-16.76 -21.42,-35.13 -28.35,-54.64l-0.17,-0.55c-8.33,-23.55 -12.79,-48.74 -12.79,-74.73V7.02c0,-2.98 2.43,-5.42 5.42,-5.42h291.16c2.98,0 5.42,2.43 5.42,5.42v146.40c0,25.98 -4.46,51.18 -12.79,74.73l-0.17,0.55c-6.92,19.50 -16.49,37.88 -28.35,54.64c-26.22,37.09 -63.65,66.22 -108.49,82.16c-0.24,0.07 -0.95,0.27 -1.20,0.27c-0.40,0 -0.85,-0.17 -0.85,-0.17zM81.01,133.29c-29.06,0 -52.61,-23.55 -52.61,-52.61c0,-29.06 23.55,-52.61 52.61,-52.61c29.06,0 52.61,23.55 52.61,52.61c0,29.06 -23.55,52.61 -52.61,52.61zM123.20,80.68c0,-23.30 -18.89,-42.20 -42.20,-42.20c-23.30,0 -42.20,18.89 -42.20,42.20c0,23.30 18.89,42.20 42.20,42.20c23.30,0 42.20,-18.89 42.20,-42.20z';

const LOGO_SVG_VB_W = 306.49;
const LOGO_SVG_VB_H = 368.28;

let notoSerifRegularBase64: string | null = null;
let notoSerifBoldBase64: string | null = null;
let notoSerifItalicBase64: string | null = null;
let notoSerifBoldItalicBase64: string | null = null;
let fontsLoaded = false;

export function stripHtml(html: string): string {
  return storedToPlainText(html ?? '');
}

async function loadNotoSerifFonts(): Promise<void> {
  if (fontsLoaded) return;

  if (typeof window === 'undefined') {
    const { readFile } = await import('fs/promises');
    const path = await import('path');
    const dir = path.join(process.cwd(), 'public', 'fonts', 'noto-serif');
    const files = [
      'NotoSerif-Regular.ttf',
      'NotoSerif-Bold.ttf',
      'NotoSerif-Italic.ttf',
      'NotoSerif-BoldItalic.ttf',
    ];
    const buffers = await Promise.all(files.map((f) => readFile(path.join(dir, f))));
    for (const buf of buffers) {
      if (buf.byteLength < 50000) {
        throw new Error('FONT_LOAD_FAILED');
      }
    }
    const toAb = (b: typeof buffers[0]) =>
      b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
    notoSerifRegularBase64 = arrayBufferToBase64(toAb(buffers[0]));
    notoSerifBoldBase64 = arrayBufferToBase64(toAb(buffers[1]));
    notoSerifItalicBase64 = arrayBufferToBase64(toAb(buffers[2]));
    notoSerifBoldItalicBase64 = arrayBufferToBase64(toAb(buffers[3]));
    fontsLoaded = true;
    return;
  }

  const base = '/fonts/noto-serif';
  const urls = [
    `${base}/NotoSerif-Regular.ttf`,
    `${base}/NotoSerif-Bold.ttf`,
    `${base}/NotoSerif-Italic.ttf`,
    `${base}/NotoSerif-BoldItalic.ttf`,
  ];

  const responses = await Promise.all(urls.map((url) => fetch(url)));

  for (const resp of responses) {
    if (!resp.ok) {
      throw new Error('FONT_LOAD_FAILED');
    }
  }

  const buffers = await Promise.all(responses.map((r) => r.arrayBuffer()));

  for (const buf of buffers) {
    if (buf.byteLength < 50000) {
      throw new Error('FONT_LOAD_FAILED');
    }
  }

  notoSerifRegularBase64 = arrayBufferToBase64(buffers[0]);
  notoSerifBoldBase64 = arrayBufferToBase64(buffers[1]);
  notoSerifItalicBase64 = arrayBufferToBase64(buffers[2]);
  notoSerifBoldItalicBase64 = arrayBufferToBase64(buffers[3]);
  fontsLoaded = true;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function registerFonts(doc: jsPDF): void {
  if (
    !notoSerifRegularBase64 ||
    !notoSerifBoldBase64 ||
    !notoSerifItalicBase64 ||
    !notoSerifBoldItalicBase64
  ) {
    throw new Error('FONT_LOAD_FAILED');
  }
  doc.addFileToVFS('NotoSerif-Regular.ttf', notoSerifRegularBase64);
  doc.addFont('NotoSerif-Regular.ttf', 'NotoSerif', 'normal');
  doc.addFileToVFS('NotoSerif-Bold.ttf', notoSerifBoldBase64);
  doc.addFont('NotoSerif-Bold.ttf', 'NotoSerif', 'bold');
  doc.addFileToVFS('NotoSerif-Italic.ttf', notoSerifItalicBase64);
  doc.addFont('NotoSerif-Italic.ttf', 'NotoSerif', 'italic');
  doc.addFileToVFS('NotoSerif-BoldItalic.ttf', notoSerifBoldItalicBase64);
  doc.addFont('NotoSerif-BoldItalic.ttf', 'NotoSerif', 'bolditalic');
}

function applyFont(doc: jsPDF, style: 'normal' | 'italic' | 'bold' | 'bolditalic' = 'normal') {
  doc.setFont('NotoSerif', style);
}

function ptToMm(pt: number): number {
  return pt / 2.8346456693;
}

function formatBiographyDate(dateStr: string, language: string): string {
  try {
    return new Date(dateStr).toLocaleDateString(uiLangFromTag(language), {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

/**
 * Draw BL logo: raster PNG in the browser (reliable). On the server, never import
 * `@napi-rs/canvas` here — dynamic imports still get analyzed for the client bundle
 * and webpack tries to load native `.node` binaries. Server path uses jsPDF’s SVG
 * helper when present, else bold text.
 */
async function drawBiographyLibraryLogoMark(
  doc: jsPDF,
  centerX: number,
  centerY: number,
  logoWmm: number,
  fillHex: string
): Promise<void> {
  const logoHmm = logoWmm * (LOGO_SVG_VB_H / LOGO_SVG_VB_W);
  const x = centerX - logoWmm / 2;
  const y = centerY - logoHmm / 2;

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const svgRaster = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="616" viewBox="0 0 ${LOGO_SVG_VB_W} ${LOGO_SVG_VB_H}"><path fill="${fillHex}" d="${LOGO_SVG_PATH}"/></svg>`;
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgRaster)}`;
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error('logo svg raster decode'));
        im.src = dataUrl;
      });
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no canvas ctx');
      ctx.drawImage(img, 0, 0);
      doc.addImage(canvas.toDataURL('image/png'), 'PNG', x, y, logoWmm, logoHmm);
      return;
    } catch {
      drawLogoFallback(doc, centerX, centerY);
      return;
    }
  }

  const svgStr = [
    `<svg xmlns="http://www.w3.org/2000/svg"`,
    ` width="${logoWmm}mm" height="${logoHmm}mm"`,
    ` viewBox="0 0 ${LOGO_SVG_VB_W} ${LOGO_SVG_VB_H}">`,
    `<path fill="${fillHex}" d="${LOGO_SVG_PATH}"/>`,
    `</svg>`,
  ].join('');
  if (logoMarkRasterizer) {
    try {
      const raster = await logoMarkRasterizer();
      doc.addImage(raster.dataUrl, raster.format, x, y, logoWmm, logoHmm);
      return;
    } catch {
      /* fall through */
    }
  }
  try {
    const anyDoc = doc as any;
    if (typeof anyDoc.addSvgAsImage === 'function') {
      anyDoc.addSvgAsImage(svgStr, x, y, logoWmm, logoHmm);
      return;
    }
  } catch {
    /* fall through */
  }
  drawLogoFallback(doc, centerX, centerY);
}

/** Text fallback when logo raster/SVG is unavailable. */
function drawLogoFallback(doc: jsPDF, centerX: number, centerY: number): void {
  applyFont(doc, 'normal');
  doc.setFontSize(9);
  doc.setTextColor(0x12, 0x12, 0x12);
  doc.text('Biography Library', centerX, centerY, { align: 'center' });
}

function isOddPage(absolutePage: number): boolean {
  return absolutePage % 2 === 1;
}

function innerMarginForPage(absolutePage: number): number {
  return isOddPage(absolutePage) ? MARGIN_INNER : MARGIN_OUTER;
}

function outerMarginForPage(absolutePage: number): number {
  return isOddPage(absolutePage) ? MARGIN_OUTER : MARGIN_INNER;
}

function textStartX(absolutePage: number): number {
  return innerMarginForPage(absolutePage);
}

function textAvailableWidth(absolutePage: number): number {
  return B5_W - innerMarginForPage(absolutePage) - outerMarginForPage(absolutePage);
}

function bodyLineH(): number {
  return ptToMm(PT_BODY * LINE_HEIGHT_BODY);
}

interface PdfState {
  doc: jsPDF;
  absolutePage: number;
  contentPageNum: number;
  watermarkLabel?: string | null;
  language: string;
}

function splitPdfText(doc: jsPDF, text: string, maxWidth: number, language: string): string[] {
  return splitTextToSizeLang(doc, text, maxWidth, language);
}

function addNewPage(state: PdfState, isContent: boolean): void {
  const { doc } = state;
  doc.addPage([B5_W, B5_H]);
  state.absolutePage++;
  if (isContent) {
    state.contentPageNum++;
  }
  if (state.watermarkLabel) {
    drawDraftWatermark(doc, state.watermarkLabel);
  }
}

/** Draw permanence header/colophon lines; continues onto new pages if needed. */
function drawPermanenceTextPage(
  state: PdfState,
  lines: string[],
  opts?: { title?: string }
): void {
  const { doc, language } = state;
  const maxW = B5_W - MARGIN_INNER - MARGIN_OUTER;
  const lineH = ptToMm(PT_CREDITS * 1.45);
  let y = MARGIN_TOP + 4;

  if (opts?.title) {
    applyFont(doc, 'normal');
    doc.setFontSize(PT_BODY);
    doc.setTextColor(0, 0, 0);
    doc.text(opts.title, MARGIN_INNER, y);
    y += lineH * 1.6;
  }

  applyFont(doc, 'normal');
  doc.setFontSize(PT_CREDITS);
  doc.setTextColor(40, 40, 40);

  for (const raw of lines) {
    if (!raw.trim()) {
      y += lineH * 0.5;
      continue;
    }
    const wrapped = splitPdfText(doc, raw, maxW, language);
    for (const wline of wrapped) {
      if (y > B5_H - MARGIN_BOTTOM) {
        addNewPage(state, false);
        y = MARGIN_TOP;
        applyFont(doc, 'normal');
        doc.setFontSize(PT_CREDITS);
        doc.setTextColor(40, 40, 40);
      }
      doc.text(wline, MARGIN_INNER, y);
      y += lineH;
    }
  }
}

/** Esportata per i test: um_id dalla riga per gli originali; per le edizioni dall'originale. */
export async function fetchPermanencePdfData(biographyId: string): Promise<{
  bio: PermanenceExportBiography | null;
  events: PermanenceExportEvent[];
  relations: PermanenceExportRelation[];
}> {
  const client = getPdfSupabase();
  const { data: row } = await client
    .from('biographies')
    .select(
      'um_id, translation_of, schema_version, record_language_tag, record_script, record_direction, record_language_endonym, name_as_written, name_romanized, title, author_name, subject_name, biography_type, published_at_iso, published_um_year, rights_statement_uri'
    )
    .eq('id', biographyId)
    .maybeSingle();

  if (!row) {
    return { bio: null, events: [], relations: [] };
  }

  const base = row as PermanenceExportBiography & { translation_of?: string | null };
  const translationOf =
    typeof base.translation_of === 'string' && base.translation_of.trim()
      ? base.translation_of
      : null;

  let umId = base.um_id ?? null;
  if (translationOf) {
    const identity = await resolveEditionIdentity(
      client as unknown as EditionIdentityClient,
      biographyId
    );
    if (identity.failed) {
      throw new Error('edition_identity_unavailable');
    }
    umId = identity.umId;
  }

  const { events, relations } = await loadLifeFactsForExport(client as never, {
    id: biographyId,
    translation_of: translationOf,
    record_language_tag: base.record_language_tag,
  });

  const bio: PermanenceExportBiography = {
    ...base,
    um_id: umId,
  };

  return {
    bio,
    events,
    relations,
  };
}

function drawPageNumber(state: PdfState): void {
  const { doc, contentPageNum } = state;
  applyFont(doc, 'normal');
  doc.setFontSize(PT_PAGE_NUM);
  doc.setTextColor(80, 80, 80);
  const numY = B5_H - 10;
  const centerX = B5_W / 2;
  doc.text(String(contentPageNum), centerX, numY, { align: 'center' });
}

function ensureOddPage(state: PdfState): void {
  if (!isOddPage(state.absolutePage)) {
    addNewPage(state, false);
  }
}

function renderTextBlock(
  state: PdfState,
  text: string,
  fontSize: number,
  lineHeightMultiplier: number,
  startY: number,
  textAreaBottom: number
): void {
  const { doc } = state;
  const lineH = ptToMm(fontSize * lineHeightMultiplier);
  const applyStyle = () => {
    applyFont(doc, 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(0, 0, 0);
  };
  applyStyle();

  let y = startY;
  for (const para of stripHtml(text).split(/\n\n+/)) {
    if (!para.trim()) continue;
    for (const line of splitPdfText(doc, para.trim(), textAvailableWidth(state.absolutePage), state.language)) {
      if (y + lineH > textAreaBottom) {
        addNewPage(state, true);
        drawPageNumber(state);
        applyStyle();
        y = MARGIN_TOP;
      }
      doc.text(line, textStartX(state.absolutePage), y);
      y += lineH;
    }
    y += lineH * 0.4;
  }
}

/** Testo centrato (dedica, epigrafe): comincia un po' sotto l'inizio pagina e, se è lungo, continua. */
function drawCenteredText(
  state: PdfState,
  text: string,
  startY: number,
  style: { font: 'normal' | 'italic'; size: number; color: number }
): number {
  const { doc } = state;
  const lineH = ptToMm(PT_BODY * LINE_HEIGHT_BODY);
  const bottom = B5_H - MARGIN_BOTTOM;
  const applyStyle = () => {
    applyFont(doc, style.font);
    doc.setFontSize(style.size);
    doc.setTextColor(style.color, style.color, style.color);
  };
  applyStyle();
  const lines = text
    .trim()
    .split('\n')
    .flatMap((part) =>
      part.trim() ? splitPdfText(doc, part.trim(), textAvailableWidth(state.absolutePage), state.language) : ['']
    );
  // Se in questa pagina non ci sta, si parte dal margine in alto: meno pagine spezzate.
  let y = startY + lines.length * lineH > bottom ? Math.min(startY, MARGIN_TOP + 10) : startY;
  for (const line of lines) {
    if (y > bottom) {
      addNewPage(state, false);
      applyStyle();
      y = MARGIN_TOP + 10;
    }
    if (line) doc.text(line, B5_W / 2, y, { align: 'center' });
    y += lineH;
  }
  return y;
}

const DEDICATION_START_Y = 70;

function addDedicationPage(state: PdfState, content: string): void {
  ensureOddPage(state);
  drawCenteredText(state, stripHtml(content), DEDICATION_START_Y, { font: 'italic', size: PT_BODY, color: 0 });
}

function addEpigraphPage(state: PdfState, content: string, source: string | null): void {
  ensureOddPage(state);
  const y = drawCenteredText(state, stripHtml(content), DEDICATION_START_Y, {
    font: 'italic',
    size: PT_BODY,
    color: 0,
  });
  const cleanSource = source ? stripHtml(source).trim() : '';
  if (cleanSource) {
    const lineH = ptToMm(PT_BODY * LINE_HEIGHT_BODY);
    drawCenteredText(state, `— ${cleanSource}`, y + lineH * 0.8, { font: 'normal', size: PT_BODY - 1, color: 100 });
  }
}

function addSectionWithTitle(
  state: PdfState,
  sectionTitle: string,
  content: string,
  /** Corpo piccolo e senza stili, per i crediti; altrimenti il corpo del libro. */
  small = false
): void {
  const textAreaTop = MARGIN_TOP;
  const textAreaBottom = B5_H - MARGIN_BOTTOM;

  ensureOddPage(state);

  const { doc } = state;
  const tx = textStartX(state.absolutePage);
  const chapterTitleStartY = Math.max(textAreaTop + 10, SECTION_HEADING_TOP_MM);
  const headingWidth = textAvailableWidth(state.absolutePage);
  const headingLineH = ptToMm(PT_CHAPTER * LINE_HEIGHT_BODY);

  applyFont(doc, 'normal');
  doc.setFontSize(PT_CHAPTER);
  doc.setTextColor(0, 0, 0);
  const headingLines = splitPdfText(doc, sectionTitle, headingWidth, state.language);
  headingLines.forEach((line, i) => {
    doc.text(line, tx, chapterTitleStartY + i * headingLineH);
  });

  state.contentPageNum++;

  drawPageNumber(state);

  const bodyStartY =
    chapterTitleStartY + headingLines.length * headingLineH + CHAPTER_HEADING_BODY_GAP_MM;

  if (small) {
    renderTextBlock(state, content, PT_CREDITS, 1.5, bodyStartY, textAreaBottom);
  } else {
    renderBookText(state, content, bodyStartY, textAreaTop);
  }
}

/** Il testo del libro con titoli, elenchi e stili. */
function renderBookText(
  state: PdfState,
  stored: string,
  startY: number,
  textAreaTop: number,
  printable: (text: string) => string = (text) => text
): void {
  const ctx = {
    doc: state.doc,
    y: startY,
    textAreaTop,
    textAreaBottom: B5_H - MARGIN_BOTTOM,
    textStartX,
    textAvailableWidth,
    absolutePage: state.absolutePage,
    applyFont,
    addNewPage: () => {
      addNewPage(state, true);
      drawPageNumber(state);
      ctx.absolutePage = state.absolutePage;
    },
    language: state.language,
  };
  renderSemanticHtmlBody(ctx, printable(storedToSafeHtml(stored)));
}

/** Dedica, prefazione e le altre parti. Un errore di lettura ferma il libro: senza, uscirebbe incompleto. */
async function fetchBookStructure(biographyId: string): Promise<BookStructure | null> {
  const { data, error } = await getPdfSupabase()
    .from('biography_book_structure')
    .select('*')
    .eq('biography_id', biographyId)
    .maybeSingle();

  if (error) throw new Error('BOOK_PARTS_UNAVAILABLE');
  if (!data) return null;
  const row = data as BookStructure & { include_author_copyright_page?: boolean };
  return { ...row, include_author_copyright_page: row.include_author_copyright_page === true };
}

function hasContent(value: string | null | undefined): boolean {
  if (typeof value !== 'string') return false;
  return stripHtml(value).trim().length > 0;
}

/** True when at least one front-matter PDF page should render (toggle on + non-empty body). */
function hasPdfFrontMatter(bs: BookStructure): boolean {
  return (
    (bs.dedication_enabled && hasContent(bs.dedication_content)) ||
    (bs.epigraph_enabled && hasContent(bs.epigraph_content)) ||
    (bs.preface_enabled && hasContent(bs.preface_content))
  );
}

/** Data URI prefix for jsPDF `getImageProperties()` / aspect ratio logic. */
function coverBase64ToDataUri(base64: string, coverFormat: string): string {
  const f = coverFormat.toUpperCase();
  const sub =
    f === 'PNG'
      ? 'png'
      : f === 'WEBP'
        ? 'webp'
        : f === 'GIF'
          ? 'gif'
          : 'jpeg';
  return `data:image/${sub};base64,${base64}`;
}

/** Optional server hook — registered from `lib/server/register-pdf-cover-rasterizer.ts` only. */
export type CoverPhotoRasterizer = (
  coverBase64: string,
  outputWidthPx: number,
  outputHeightPx: number,
  cornerRadiusPx: number
) => Promise<{ dataUrl: string; format: string }>;

let coverPhotoRasterizer: CoverPhotoRasterizer | null = null;

export function setCoverPhotoRasterizer(fn: CoverPhotoRasterizer | null): void {
  coverPhotoRasterizer = fn;
}

/** Optional server hook — registered from `lib/server/register-pdf-cover-rasterizer.ts` only. */
export type LogoMarkRasterizer = () => Promise<{ dataUrl: string; format: string }>;

let logoMarkRasterizer: LogoMarkRasterizer | null = null;

export function setLogoMarkRasterizer(fn: LogoMarkRasterizer | null): void {
  logoMarkRasterizer = fn;
}

/** Ordered PDF assembly trace (debug blank-page issues). */
function logPdfBuildStep(step: string): void {
  console.log('[PDF build]', step);
}

async function resolveCoverImagePixelDimensions(
  doc: jsPDF,
  base64: string,
  format: string
): Promise<{ width: number; height: number }> {
  const uri = coverBase64ToDataUri(base64, format);
  let gpW = 0;
  let gpH = 0;
  try {
    const props = doc.getImageProperties(uri);
    gpW = Number(props.width) || 0;
    gpH = Number(props.height) || 0;
    console.log('[drawPhotoCover] getImageProperties', gpW, gpH);
  } catch (e) {
    console.warn('[drawPhotoCover] getImageProperties failed', e);
  }

  /** Prefer decode-based dimensions — jsPDF often misreports PNG/WebP sizes. */
  if (typeof window !== 'undefined') {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const imgWidth = img.naturalWidth;
        const imgHeight = img.naturalHeight;
        console.log('[drawPhotoCover] HTMLImageElement', imgWidth, imgHeight);
        if (imgWidth > 0 && imgHeight > 0) {
          resolve({ width: imgWidth, height: imgHeight });
          return;
        }
        if (gpW > 0 && gpH > 0) resolve({ width: gpW, height: gpH });
        else resolve({ width: 1, height: 1 });
      };
      img.onerror = () => {
        if (gpW > 0 && gpH > 0) resolve({ width: gpW, height: gpH });
        else reject(new Error('cover image decode failed'));
      };
      img.src = uri;
    });
  }

  const cleanB64 = base64.replace(/\s/g, '');
  const sizeOf = (await import('image-size')).default;
  const buffer = Buffer.from(cleanB64, 'base64');
  const dims = sizeOf(buffer);
  const imgWidth = dims.width ?? 0;
  const imgHeight = dims.height ?? 0;
  console.log('[drawPhotoCover] image-size', imgWidth, imgHeight);
  if (imgWidth > 0 && imgHeight > 0) {
    return { width: imgWidth, height: imgHeight };
  }
  if (gpW > 0 && gpH > 0) {
    return { width: gpW, height: gpH };
  }
  return { width: 1, height: 1 };
}

function detectImageFormat(url: string, contentType: string | null): string {
  if (contentType) {
    if (contentType.includes('png')) return 'PNG';
    if (contentType.includes('webp')) return 'WEBP';
    if (contentType.includes('gif')) return 'GIF';
  }
  const ext = url.split('?')[0].split('.').pop()?.toLowerCase();
  if (ext === 'png') return 'PNG';
  if (ext === 'webp') return 'WEBP';
  if (ext === 'gif') return 'GIF';
  return 'JPEG';
}

function storagePathFromFileUrl(fileUrl: string): string {
  try {
    const url = new URL(fileUrl);
    const parts = url.pathname.split('/biography-photos/');
    if (parts[1]) return parts[1];
  } catch {
  }
  return fileUrl;
}

async function resolveSignedUrl(fileUrl: string): Promise<string> {
  const storagePath = storagePathFromFileUrl(fileUrl);
  const { data } = await getPdfSupabase().storage
    .from('biography-photos')
    .createSignedUrl(storagePath, 300);
  if (data?.signedUrl) return data.signedUrl;
  return fileUrl;
}

/** Signed URL for the cover image (web display), or null if none. Prefer composite `cover`, then `cover_a5`. */
export async function getCoverPhotoDisplayUrl(biographyId: string): Promise<string | null> {
  const client = getPdfSupabase();
  const mediaOwnerId = await resolveMediaOwnerId(client as unknown as MediaOwnerClient, biographyId);
  const { data } = await client
    .from('biography_media')
    .select('file_url, layout')
    .eq('biography_id', mediaOwnerId)
    .in('layout', ['cover', 'cover_a5'])
    .order('layout', { ascending: true })
    .limit(2);
  const rows = (data as { file_url: string; layout: string }[] | null) ?? [];
  const preferCover = rows.find((r) => r.layout === 'cover') ?? rows.find((r) => r.layout === 'cover_a5');
  if (!preferCover?.file_url) return null;
  try {
    return await resolveSignedUrl(preferCover.file_url);
  } catch {
    return null;
  }
}

interface GalleryPhoto {
  id: string;
  file_url: string;
  caption: string | null;
  layout: string;
  display_order: number;
}

/**
 * Galleria dal proprietario dei media. Per le edizioni le didascalie vengono solo da
 * `biography_edition_captions` (mai da `biography_media.caption` dell'originale).
 */
/** Exported for unit tests (edition captions vs original media captions). */
export async function fetchGalleryPhotos(
  sheetBiographyId: string,
  mediaOwnerId: string
): Promise<GalleryPhoto[]> {
  const client = getPdfSupabase();
  const { data, error } = await client
    .from('biography_media')
    .select('id, file_url, caption, layout, display_order')
    .eq('biography_id', mediaOwnerId)
    .in('layout', [...GALLERY_PHOTO_LAYOUTS])
    .order('display_order', { ascending: true });

  if (error) throw new Error('PHOTO_UNAVAILABLE');

  const rows = (data as GalleryPhoto[] | null) ?? [];
  if (sheetBiographyId === mediaOwnerId) {
    return rows.map((r) => ({
      ...r,
      caption: r.caption?.trim() ? r.caption.trim() : null,
    }));
  }

  const editionCaptions = new Map<string, string>();
  if (rows.length > 0) {
    const { data: caps } = await client
      .from('biography_edition_captions')
      .select('media_id, caption')
      .eq('biography_id', sheetBiographyId);
    for (const row of caps ?? []) {
      const c = row as { media_id?: string; caption?: string | null };
      if (typeof c.media_id === 'string') {
        editionCaptions.set(c.media_id, typeof c.caption === 'string' ? c.caption : '');
      }
    }
  }

  return rows.map((r) => ({
    ...r,
    caption: editionCaptions.get(r.id)?.trim() || null,
  }));
}

/**
 * Scarica una foto, con un secondo tentativo. Se non arriva il libro si ferma: saltarla in silenzio
 * darebbe un PDF definitivo senza una foto che l'autore ha scelto.
 */
async function fetchPhotoBase64(fileUrl: string): Promise<{ base64: string; format: string }> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const url = await resolveSignedUrl(fileUrl);
      const resp = await fetch(url);
      if (!resp.ok) continue;
      const format = detectImageFormat(url, resp.headers.get('content-type'));
      return { base64: arrayBufferToBase64(await resp.arrayBuffer()), format };
    } catch {
      /* si riprova una volta */
    }
  }
  throw new Error('PHOTO_UNAVAILABLE');
}

const PT_CAPTION = 9;
const PHOTO_GAP_MM = 4;
/** Clear gap between image bottom edge and caption text (mm). */
const IMAGE_TO_CAPTION_GAP_MM = 5;
const CAPTION_BLOCK_END_PAD_MM = 2;

function captionLineH(): number {
  return ptToMm(PT_CAPTION * LINE_HEIGHT_BODY);
}

/** First text baseline offset below `imageBottomY` (jsPDF `text` uses baseline Y). */
function captionFirstBaselineY(imageBottomY: number): number {
  return imageBottomY + IMAGE_TO_CAPTION_GAP_MM + ptToMm(PT_CAPTION * 0.8);
}

function measureCaptionBlockHeight(doc: jsPDF, caption: string | null, maxW: number, language: string): number {
  if (!caption?.trim()) return 0;
  applyFont(doc, 'italic');
  doc.setFontSize(PT_CAPTION);
  const lines = splitPdfText(doc, caption.trim(), maxW, language);
  const lineH = captionLineH();
  const textBlockH = lines.length <= 1 ? lineH : lineH + (lines.length - 1) * lineH;
  return IMAGE_TO_CAPTION_GAP_MM + textBlockH + CAPTION_BLOCK_END_PAD_MM;
}

function drawCaptionCentered(
  doc: jsPDF,
  caption: string | null,
  boxX: number,
  imageBottomY: number,
  boxW: number,
  language: string
): number {
  if (!caption?.trim()) return imageBottomY;
  applyFont(doc, 'italic');
  doc.setFontSize(PT_CAPTION);
  doc.setTextColor(80, 80, 80);
  const lines = splitPdfText(doc, caption.trim(), boxW, language);
  const lineH = captionLineH();
  const firstBaseline = captionFirstBaselineY(imageBottomY);
  lines.forEach((line: string, i: number) => {
    doc.text(line, boxX + boxW / 2, firstBaseline + i * lineH, { align: 'center' });
  });
  return imageBottomY + measureCaptionBlockHeight(doc, caption, boxW, language);
}

function placeImageWithCaption(
  doc: jsPDF,
  base64: string,
  format: string,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  caption: string | null,
  language: string
): number {
  const fit = addImageFitted(doc, base64, format, boxX, boxY, boxW, boxH);
  const imageBottom = fit.y + fit.h;
  return drawCaptionCentered(doc, caption, boxX, imageBottom, boxW, language);
}

function renderFullPagePhoto(
  state: PdfState,
  base64: string,
  format: string,
  caption: string | null
): void {
  addNewPage(state, false);

  const { doc } = state;
  const photoX = MARGIN_INNER;
  const photoW = B5_W - MARGIN_INNER - MARGIN_OUTER;
  const capH = measureCaptionBlockHeight(doc, caption, photoW, state.language);
  const photoH = B5_H - MARGIN_TOP - MARGIN_BOTTOM - capH;

  placeImageWithCaption(doc, base64, format, photoX, MARGIN_TOP, photoW, photoH, caption, state.language);
}

/** Two photos stacked vertically (one above the other), each with its own caption. */
function renderTwoStackedPhotos(
  state: PdfState,
  photoA: { base64: string; format: string; caption: string | null },
  photoB: { base64: string; format: string; caption: string | null } | null
): void {
  addNewPage(state, false);

  const { doc } = state;
  const totalW = B5_W - MARGIN_INNER - MARGIN_OUTER;
  const pageH = B5_H - MARGIN_TOP - MARGIN_BOTTOM;
  const capA = measureCaptionBlockHeight(doc, photoA.caption, totalW, state.language);
  const capB = photoB ? measureCaptionBlockHeight(doc, photoB.caption, totalW, state.language) : 0;
  const stackGap = photoB ? PHOTO_GAP_MM : 0;
  const photoSlots = photoB ? 2 : 1;
  const photoH = (pageH - capA - capB - stackGap) / photoSlots;

  let y = MARGIN_TOP;
  y = placeImageWithCaption(doc, photoA.base64, photoA.format, MARGIN_INNER, y, totalW, photoH, photoA.caption, state.language);

  if (photoB) {
    y += PHOTO_GAP_MM;
    placeImageWithCaption(doc, photoB.base64, photoB.format, MARGIN_INNER, y, totalW, photoH, photoB.caption, state.language);
  }
}

/** One wide photo on top, two portrait photos side by side below (each with caption). */
function renderThreeMixedPhotos(
  state: PdfState,
  photoA: { base64: string; format: string; caption: string | null },
  photoB: { base64: string; format: string; caption: string | null } | null,
  photoC: { base64: string; format: string; caption: string | null } | null
): void {
  addNewPage(state, false);

  const { doc } = state;
  const totalW = B5_W - MARGIN_INNER - MARGIN_OUTER;
  const halfW = (totalW - PHOTO_GAP_MM) / 2;
  const pageH = B5_H - MARGIN_TOP - MARGIN_BOTTOM;

  const capA = measureCaptionBlockHeight(doc, photoA.caption, totalW, state.language);
  const capB = photoB ? measureCaptionBlockHeight(doc, photoB.caption, halfW, state.language) : 0;
  const capC = photoC ? measureCaptionBlockHeight(doc, photoC.caption, halfW, state.language) : 0;
  const bottomCapH = Math.max(capB, capC);

  const photoAreaH = pageH - capA - bottomCapH - PHOTO_GAP_MM;
  const topH = photoAreaH * 0.55;
  const bottomH = photoAreaH - topH - PHOTO_GAP_MM;

  const topY = MARGIN_TOP;
  const afterTop = placeImageWithCaption(
    doc,
    photoA.base64,
    photoA.format,
    MARGIN_INNER,
    topY,
    totalW,
    topH,
    photoA.caption,
    state.language
  );
  const bottomY = afterTop + PHOTO_GAP_MM;

  if (photoB) {
    const fitB = addImageFitted(doc, photoB.base64, photoB.format, MARGIN_INNER, bottomY, halfW, bottomH);
    drawCaptionCentered(doc, photoB.caption, MARGIN_INNER, fitB.y + fitB.h, halfW, state.language);
    if (photoC) {
      const rightX = MARGIN_INNER + halfW + PHOTO_GAP_MM;
      const fitC = addImageFitted(doc, photoC.base64, photoC.format, rightX, bottomY, halfW, bottomH);
      drawCaptionCentered(doc, photoC.caption, rightX, fitC.y + fitC.h, halfW, state.language);
    }
  } else if (photoC) {
    const rightX = MARGIN_INNER + halfW + PHOTO_GAP_MM;
    const fitC = addImageFitted(doc, photoC.base64, photoC.format, rightX, bottomY, halfW, bottomH);
    drawCaptionCentered(doc, photoC.caption, rightX, fitC.y + fitC.h, halfW, state.language);
  }
}

/** Quante foto stanno insieme in una pagina, per ogni disposizione. */
const PHOTOS_PER_PAGE: Record<string, number> = {
  'full-page': 1,
  'two-vertical': 2,
  'two-horizontal': 2,
  'three-mixed': 3,
};

async function renderGalleryPhotosForSection(state: PdfState, photos: GalleryPhoto[]): Promise<void> {
  let i = 0;
  while (i < photos.length) {
    const { layout } = photos[i];
    const group = [photos[i]];
    while (group.length < (PHOTOS_PER_PAGE[layout] ?? 1) && photos[i + group.length]?.layout === layout) {
      group.push(photos[i + group.length]);
    }
    i += group.length;
    if (!PHOTOS_PER_PAGE[layout]) continue;

    const [a, b, c] = await Promise.all(
      group.map(async (photo) => ({ ...(await fetchPhotoBase64(photo.file_url)), caption: photo.caption }))
    );
    if (layout === 'full-page') renderFullPagePhoto(state, a.base64, a.format, a.caption);
    else if (layout === 'three-mixed') renderThreeMixedPhotos(state, a, b ?? null, c ?? null);
    else renderTwoStackedPhotos(state, a, b ?? null);
  }
}

async function fetchMediaBase64ByLayout(
  biographyId: string,
  layout: string
): Promise<{ base64: string; format: string } | null> {
  const { data, error } = await getPdfSupabase()
    .from('biography_media')
    .select('file_url')
    .eq('biography_id', biographyId)
    .eq('layout', layout)
    .limit(1)
    .maybeSingle();

  if (error) throw new Error('PHOTO_UNAVAILABLE');
  return data?.file_url ? fetchPhotoBase64(data.file_url) : null;
}

async function fetchCoverCompositeOptional(
  biographyId: string
): Promise<{ base64: string; format: string } | null> {
  return fetchMediaBase64ByLayout(biographyId, 'cover');
}

async function fetchCoverA5Optional(biographyId: string): Promise<{ base64: string; format: string } | null> {
  return fetchMediaBase64ByLayout(biographyId, 'cover_a5');
}

function drawFullBleedCustomCover(
  doc: jsPDF,
  coverBase64: string,
  coverFormat: string
): void {
  // Proporzioni diverse dalla pagina: l'immagine resta intera su fondo beige, mai deformata.
  doc.setFillColor(0xec, 0xe9, 0xe4);
  doc.rect(0, 0, B5_W, B5_H, 'F');
  const { w, h } = getNaturalImageSize(doc, coverBase64);
  if (Math.abs(w / h / (B5_W / B5_H) - 1) < 0.01) doc.addImage(coverBase64, coverFormat, 0, 0, B5_W, B5_H);
  else addImageFitted(doc, coverBase64, coverFormat, 0, 0, B5_W, B5_H);
  enforceB5PageDimensions(doc);
}

async function drawPhotoCover(
  doc: jsPDF,
  title: string,
  authorName: string,
  coverBase64: string,
  coverFormat: string,
  imgDims: { width: number; height: number },
  language: string
): Promise<void> {
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, B5_W, B5_H, 'F');

  const innerWidth = COVER_PAGE_W - 2 * COVER_BORDER - 2 * COVER_INNER_PAD;
  applyFont(doc, 'normal');
  const { titleLines, authorLines } = splitTitleAuthorLines(doc, title, authorName, innerWidth, language);
  const layout = computeCoverCompositeLayout(titleLines.length, authorLines.length);
  const { titleCard, photoCard, textX, titleFirstBaselineY, cornerRadius } = layout;

  doc.setFillColor(0xec, 0xe9, 0xe4);
  doc.setDrawColor(0xec, 0xe9, 0xe4);
  (doc as any).roundedRect(
    titleCard.x,
    titleCard.y,
    titleCard.w,
    titleCard.h,
    cornerRadius,
    cornerRadius,
    'FD'
  );

  applyFont(doc, 'normal');
  doc.setFontSize(COVER_PT_TITLE);
  doc.setTextColor(0x12, 0x12, 0x12);
  let y = titleFirstBaselineY;
  for (const line of titleLines) {
    doc.text(line, textX, y);
    y += layout.lineHeightTitle;
  }
  y += layout.authorGap;

  applyFont(doc, 'normal');
  doc.setFontSize(COVER_PT_AUTHOR);
  doc.setTextColor(0x12, 0x12, 0x12);
  for (const line of authorLines) {
    doc.text(line, textX, y);
    y += layout.lineHeightAuthor;
  }

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(255, 255, 255);
  (doc as any).roundedRect(
    photoCard.x,
    photoCard.y,
    photoCard.w,
    photoCard.h,
    cornerRadius,
    cornerRadius,
    'FD'
  );

  const outputWPx = Math.max(400, Math.round(photoCard.w * 10));
  const outputHPx = Math.max(200, Math.round(photoCard.h * 10));
  const radiusPx = Math.max(1, Math.round((cornerRadius / photoCard.w) * outputWPx));

  const placePhoto = (dataUrl: string, format: string) => {
    doc.addImage(dataUrl, format, photoCard.x, photoCard.y, photoCard.w, photoCard.h);
  };

  try {
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const raster = await rasterizeCoverPhotoRoundedBrowser(
        coverBase64,
        coverFormat,
        imgDims,
        outputWPx,
        outputHPx,
        radiusPx
      );
      placePhoto(raster.dataUrl, raster.format);
    } else if (coverPhotoRasterizer) {
      const raster = await coverPhotoRasterizer(coverBase64, outputWPx, outputHPx, radiusPx);
      placePhoto(raster.dataUrl, raster.format);
    } else {
      placePhoto(coverBase64, coverFormat);
    }
  } catch (e) {
    console.warn('[drawPhotoCover] raster failed, drawing fitted image', e);
    placePhoto(coverBase64, coverFormat);
  }

  enforceB5PageDimensions(doc);
}

async function drawBackCover(
  doc: jsPDF,
  rightsLine: string,
  backCoverDescription: string,
  backCoverPropertyStatement: string,
  backCoverAiStatement: string,
  backCoverFooter: string,
  language: string
): Promise<void> {
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, B5_W, B5_H, 'F');

  const BORDER = 10;
  const CARD_W = 156;
  const CARD_H = 230;
  const CARD_X = BORDER;
  const CARD_Y = BORDER;
  const CARD_RADIUS = 5;
  const CARD_INNER_PADDING_X = 16;
  const CARD_INNER_PADDING_TOP = 32;
  const CARD_INNER_PADDING_BOTTOM = 28;
  const TEXT_X = CARD_X + CARD_INNER_PADDING_X;
  const TEXT_W = CARD_W - 2 * CARD_INNER_PADDING_X;
  const textCenterX = TEXT_X + TEXT_W / 2;
  const LOGO_TEXT_GAP = 5;
  const FOOTER_GAP_BEFORE = 4;

  doc.setFillColor(0xec, 0xe9, 0xe4);
  (doc as any).roundedRect(CARD_X, CARD_Y, CARD_W, CARD_H, CARD_RADIUS, CARD_RADIUS, 'F');

  const LOGO_W = 16;
  const logoHmm = LOGO_W * (LOGO_SVG_VB_H / LOGO_SVG_VB_W);

  const legalSegments = [
    rightsLine,
    '',
    backCoverDescription,
    '',
    backCoverPropertyStatement,
    '',
    backCoverAiStatement,
  ];

  type FitCfg = { fs: number; lineMult: number; maxW: number };
  const tryConfigs: FitCfg[] = [
    { fs: 9, lineMult: 1.6, maxW: TEXT_W },
    { fs: 9, lineMult: 1.4, maxW: TEXT_W },
    { fs: 8, lineMult: 1.4, maxW: TEXT_W },
    { fs: 8, lineMult: 1.35, maxW: TEXT_W },
    { fs: 7.5, lineMult: 1.3, maxW: TEXT_W },
    { fs: 7.5, lineMult: 1.25, maxW: TEXT_W },
    { fs: 7, lineMult: 1.25, maxW: TEXT_W },
    { fs: 6.5, lineMult: 1.2, maxW: TEXT_W },
  ];

  const usableHeight = CARD_H - CARD_INNER_PADDING_TOP - CARD_INNER_PADDING_BOTTOM;

  function measureBlockHeight(cfg: FitCfg): number {
    applyFont(doc, 'normal');
    doc.setFontSize(cfg.fs);
    const lineH = ptToMm(cfg.fs * cfg.lineMult);
    let total = logoHmm + LOGO_TEXT_GAP;
    for (const p of legalSegments) {
      if (!p) {
        total += lineH;
      } else {
        const lines = splitPdfText(doc, p, cfg.maxW, language);
        total += lines.length * lineH;
      }
    }
    total += FOOTER_GAP_BEFORE;
    const footerLines = splitPdfText(doc, backCoverFooter, cfg.maxW, language);
    total += footerLines.length * lineH;
    return total;
  }

  let chosen: FitCfg | null = null;
  for (const cfg of tryConfigs) {
    if (measureBlockHeight(cfg) <= usableHeight) {
      chosen = cfg;
      break;
    }
  }

  const cfg = chosen ?? tryConfigs[tryConfigs.length - 1]!;
  const lineH = ptToMm(cfg.fs * cfg.lineMult);
  const totalTextBlockHeight = measureBlockHeight(cfg);

  const blockStartY =
    CARD_Y + CARD_INNER_PADDING_TOP + (usableHeight - totalTextBlockHeight);

  applyFont(doc, 'normal');
  doc.setFontSize(cfg.fs);
  doc.setTextColor(0x12, 0x12, 0x12);

  let y = blockStartY;
  const logoCenterY = y + logoHmm / 2;
  await drawBiographyLibraryLogoMark(doc, textCenterX, logoCenterY, LOGO_W, '#000000');
  y += logoHmm + LOGO_TEXT_GAP;

  for (const p of legalSegments) {
    if (!p) {
      y += lineH;
      continue;
    }
    const lines = splitPdfText(doc, p, TEXT_W, language);
    for (const line of lines) {
      doc.text(line, textCenterX, y, { align: 'center' });
      y += lineH;
    }
  }

  y += FOOTER_GAP_BEFORE;
  applyFont(doc, 'normal');
  doc.setFontSize(cfg.fs);
  const footerLines = splitPdfText(doc, backCoverFooter, TEXT_W, language);
  for (const line of footerLines) {
    doc.text(line, textCenterX, y, { align: 'center' });
    y += lineH;
  }
}

export async function checkPdfPreflight(
  biographyId: string
): Promise<{ ready: boolean; reason: 'missing-cover' | 'ok' }> {
  const client = getPdfSupabase();
  const mediaOwnerId = await resolveMediaOwnerId(client as unknown as MediaOwnerClient, biographyId);
  const { data } = await client
    .from('biography_media')
    .select('id')
    .eq('biography_id', mediaOwnerId)
    .in('layout', ['cover', 'cover_a5'])
    .limit(1)
    .maybeSingle();
  if (!data) return { ready: false, reason: 'missing-cover' };
  return { ready: true, reason: 'ok' };
}

export async function checkBiographyPdfReadiness(
  biographyId: string,
  checkCoverReachability = false
): Promise<{ ok: boolean; issues: PdfReadinessIssue[] }> {
  const issues: PdfReadinessIssue[] = [];
  const client = getPdfSupabase();

  const { data: bio } = await client
    .from('biographies')
    .select('title, author_name, subject_name, biography_type, biography_mode, content, content_freeflow')
    .eq('id', biographyId)
    .maybeSingle();

  if (!bio) {
    return { ok: false, issues: ['missing-content'] };
  }

  if (bio.biography_type === 'memorial') {
    const subject = bio.subject_name?.trim() || bio.title?.trim();
    if (!subject) issues.push('missing-title');
  } else if (!bio.title?.trim()) {
    issues.push('missing-title');
  }
  if (!bio.author_name?.trim()) issues.push('missing-author');
  if (!bio.biography_mode) issues.push('missing-mode');

  const mode = bio.biography_mode as 'sections' | 'freeflow' | undefined;
  const hasText =
    mode === 'freeflow'
      ? !!bio.content_freeflow?.trim()
      : mode === 'sections'
      ? Object.values((bio.content as Record<string, { text: string }>) ?? {}).some(
          (s) => stripHtml(s?.text ?? '').trim().length > 0
        )
      : false;

  if (!hasText) issues.push('missing-content');

  const mediaOwnerId = await resolveMediaOwnerId(client as unknown as MediaOwnerClient, biographyId);
  const { data: coverRow } = await client
    .from('biography_media')
    .select('id, file_url')
    .eq('biography_id', mediaOwnerId)
    .in('layout', ['cover', 'cover_a5'])
    .limit(1)
    .maybeSingle();

  if (!coverRow) {
    issues.push('missing-cover');
  } else if (checkCoverReachability && coverRow.file_url) {
    try {
      const signedUrl = await resolveSignedUrl(coverRow.file_url);
      const resp = await fetch(signedUrl, { method: 'HEAD' });
      if (!resp.ok) issues.push('cover-unreachable');
    } catch {
      issues.push('cover-unreachable');
    }
  }

  // Fail-open script check: separate query so a missing column never breaks PDF.
  // Covered by bundled Noto Serif: Latn, Cyrl, Grek. Emit only on positive unsupported read.
  try {
    const { data: scriptRow, error: scriptError } = await client
      .from('biographies')
      .select('record_script')
      .eq('id', biographyId)
      .maybeSingle();
    if (
      !scriptError &&
      scriptRow?.record_script &&
      typeof scriptRow.record_script === 'string' &&
      scriptRow.record_script.trim() !== '' &&
      !isPdfScriptCovered(scriptRow.record_script)
    ) {
      issues.push('unsupported-script');
    }
  } catch {
    // ignore — behave as before
  }

  return { ok: issues.length === 0, issues };
}

/**
 * Base dell'indirizzo di risoluzione UM.
 *
 * Lato server la passa il chiamante, che legge `UM_ID_BASE_URL` a runtime.
 * Lato browser la variabile non esiste nel pacchetto, quindi si chiede alla
 * rotta. Un errore qui non viene assorbito: fermare l'export è preferibile a
 * produrre un documento con l'indirizzo sbagliato, che non si corregge più.
 */
async function resolveUmIdBaseUrl(explicit?: string | null): Promise<string | null> {
  if (explicit?.trim()) return explicit.trim();
  if (typeof window === 'undefined') return null;
  const { fetchUmIdBaseUrl } = await import('@/lib/um-id-url-client');
  return fetchUmIdBaseUrl();
}

export type PdfTranslations = {
  createdWith: string;
  allRightsReserved: string;
  preface: string;
  epilogue: string;
  acknowledgements: string;
  specificCredits: string;
  backCoverDescription: string;
  backCoverPropertyStatement: string;
  backCoverAiStatement: string;
  backCoverFooter: string;
  rightsReserved: string;
  rightsLicensed: string;
  backCoverLicenseStatement: string;
};

/** Fixed PDF strings in the language of the book (en/it/fr/de; anything else is en). */
export function resolvePdfTranslations(lang: string | null | undefined): PdfTranslations {
  const d = i18nTranslations[uiLangFromTag(lang)].exportDialog;
  return {
    createdWith: d.createdWith,
    allRightsReserved: d.allRightsReserved,
    preface: d.preface,
    epilogue: d.epilogue,
    acknowledgements: d.acknowledgements,
    specificCredits: d.specificCredits,
    backCoverDescription: d.backCoverDescription,
    backCoverPropertyStatement: d.backCoverPropertyStatement,
    backCoverAiStatement: d.backCoverAiStatement,
    backCoverFooter: d.backCoverFooter,
    rightsReserved: d.rightsReserved,
    rightsLicensed: d.rightsLicensed,
    backCoverLicenseStatement: d.backCoverLicenseStatement,
  };
}

/** Riga dei diritti e frase sulla proprietà: seguono la licenza scelta dall'autore. */
export function resolveBackCoverRights(
  author: string,
  licenseUri: string | null | undefined,
  text: Pick<
    PdfTranslations,
    'rightsReserved' | 'rightsLicensed' | 'backCoverPropertyStatement' | 'backCoverLicenseStatement'
  >,
  year: number
): { rightsLine: string; statement: string } {
  const uri = licenseUri?.trim();
  const license = isContentLicenseUri(uri) ? CONTENT_LICENSE_OPTIONS.find((o) => o.uri === uri) : undefined;
  if (!license) {
    return { rightsLine: `© ${year} ${author} — ${text.rightsReserved}`, statement: text.backCoverPropertyStatement };
  }
  const name = `CC ${license.code.toUpperCase()} 4.0`;
  return {
    rightsLine: `© ${year} ${author} — ${text.rightsLicensed.replace('{license}', name)}`,
    statement: `${text.backCoverLicenseStatement} ${license.uri.replace('https://', '')}`,
  };
}

function stripUndefined<T extends object>(o: T | undefined): Partial<T> {
  return Object.fromEntries(
    Object.entries(o ?? {}).filter(([, v]) => v !== undefined)
  ) as Partial<T>;
}

export async function generateBiographyPDF(
  biography: BiographyData,
  _variant?: string,
  translations?: {
    createdWith: string;
    allRightsReserved: string;
    preface?: string;
    epilogue?: string;
    acknowledgements?: string;
    specificCredits?: string;
    backCoverDescription?: string;
    backCoverPropertyStatement?: string;
    backCoverAiStatement?: string;
    backCoverFooter?: string;
  },
  draftIteration?: number | null,
  contentLanguage?: string,
  previewOnly?: boolean,
  /** Server: return PDF bytes instead of triggering a browser download. */
  returnArrayBuffer?: boolean,
  /**
   * Base dell'indirizzo di risoluzione UM (specifica §9), es.
   * `https://id.biographylibrary.org`. Lato server viene da `umIdBaseUrl()`;
   * lato browser da `fetchUmIdBaseUrl()`, perché `UM_ID_BASE_URL` non è nel
   * pacchetto. Assente, le pagine di permanenza portano il solo identificativo.
   */
  umIdBaseUrl?: string | null
): Promise<void | string | ArrayBuffer> {
  if (!biography.id) {
    throw new Error('MISSING_BIOGRAPHY_ID');
  }

  const mediaOwnerId = await resolveMediaOwnerId(getPdfSupabase() as unknown as MediaOwnerClient, biography.id);

  const [, storedStructure, coverComposite, coverA5, storedPhotos, permanenceData] =
    await Promise.all([
      loadNotoSerifFonts(),
      biography.id ? fetchBookStructure(biography.id) : Promise.resolve(null),
      fetchCoverCompositeOptional(mediaOwnerId),
      fetchCoverA5Optional(mediaOwnerId),
      fetchGalleryPhotos(biography.id, mediaOwnerId),
      fetchPermanencePdfData(biography.id),
    ]);

  if (!coverA5 && !coverComposite) {
    throw new Error('MISSING_COVER_PHOTO');
  }

  const resolvedUmIdBaseUrl = await resolveUmIdBaseUrl(umIdBaseUrl);

  const lang = contentLanguage ?? 'en';
  const watermarkLabel =
    draftIteration != null ? getDraftLabel(draftIteration, lang) : null;

  const pdfLabels = resolvePdfBiographyLabels(biography, lang as Language);
  // Back cover text follows the language of the book (like colophon and
  // headings), never the interface language of whoever clicks "export".
  const pdfText = { ...resolvePdfTranslations(lang), ...stripUndefined(translations) };
  
  const centerX = B5_W / 2;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [B5_W, B5_H],
    // Senza compressione copertina, logo e caratteri portano un libro di solo testo a 10 MB.
    compress: true,
  });

  registerFonts(doc);
  applyFont(doc);
  const hasGlyph = glyphCheckFor(doc);
  const printable = (text: string) => printableText(text, hasGlyph);
  const pdfTitle = printable(pdfLabels.title);
  const pdfAuthor = printable(pdfLabels.author_name);
  const bookStructure = storedStructure && {
    ...storedStructure,
    ...Object.fromEntries(
      Object.entries(storedStructure).map(([key, value]) => [key, typeof value === 'string' ? printable(value) : value])
    ),
  } as BookStructure | null;
  const galleryPhotos = storedPhotos.map((photo) => ({
    ...photo,
    caption: photo.caption ? printable(photo.caption) : null,
  }));
  const rights = resolveBackCoverRights(
    printable(biography.author_name),
    permanenceData.bio?.rights_statement_uri,
    pdfText,
    new Date().getFullYear()
  );

  const state: PdfState = {
    doc,
    absolutePage: 1,
    contentPageNum: 0,
    watermarkLabel,
    language: lang,
  };

  const textAreaTop = MARGIN_TOP;
  const textAreaBottom = B5_H - MARGIN_BOTTOM;

  // ────────────────────────────────────────
  // PAGE 1 — COVER (custom A5 full bleed OR composite card + photo)
  // ────────────────────────────────────────
  if (coverA5) {
    logPdfBuildStep('page 1: full-bleed custom A5 cover (cover_a5)');
    drawFullBleedCustomCover(doc, coverA5.base64, coverA5.format);
  } else {
    logPdfBuildStep('page 1: composite cover (layout=cover)');
    const dims = await resolveCoverImagePixelDimensions(doc, coverComposite!.base64, coverComposite!.format);
    await drawPhotoCover(
      doc,
      pdfTitle,
      pdfAuthor,
      coverComposite!.base64,
      coverComposite!.format,
      dims,
      lang
    );
  }

  if (watermarkLabel) {
    drawDraftWatermark(doc, watermarkLabel);
  }

  // ────────────────────────────────────────
  // Page 2 — left intentionally blank (verso of the cover).
  // The page is kept, not removed: it holds the inner title page on a recto
  // (odd page), which also fixes the parity of every later spread. The
  // permanence record lives in a single block on the last page before the back
  // cover (see "Permanence record" below).
  // ────────────────────────────────────────
  logPdfBuildStep('page 2: blank verso of the cover');
  addNewPage(state, false);

  // ────────────────────────────────────────
  // Optional short author credits (book structure flag only)
  // ────────────────────────────────────────
  if (bookStructure?.include_author_copyright_page) {
    logPdfBuildStep('optional: author copyright page');
    addNewPage(state, false);
    const createdWith = pdfText.createdWith;

    const creditsLines = [
      printable(biography.author_name),
      formatBiographyDate(biography.created_at, lang),
      createdWith,
      'biographylibrary.org',
      rights.rightsLine,
    ];

    applyFont(doc, 'normal');
    doc.setFontSize(PT_CREDITS);
    doc.setTextColor(80, 80, 80);

    const creditsLineH = ptToMm(PT_CREDITS * 1.8);
    const creditsStartY = B5_H * 0.67;
    creditsLines.forEach((line, i) => {
      doc.text(line, centerX, creditsStartY + i * creditsLineH, { align: 'center' });
    });
  }

  // ────────────────────────────────────────
  // Inner title page (author + title)
  // ────────────────────────────────────────
  logPdfBuildStep('inner title page (author + title)');
  addNewPage(state, false);

  const coverSafeWidth = B5_W - 20;

  applyFont(doc, 'normal');
  doc.setFontSize(PT_TITLE_PAGE_AUTHOR);
  doc.setTextColor(80, 80, 80);
  if (pdfAuthor.trim()) {
    doc.text(pdfAuthor, centerX, 40, { align: 'center' });
  }

  applyFont(doc, 'normal');
  doc.setFontSize(PT_TITLE_PAGE_TITLE);
  doc.setTextColor(0, 0, 0);
  const titlePageLines = splitPdfText(doc, pdfTitle, coverSafeWidth, lang);
  let titlePageY = B5_H / 2 - (titlePageLines.length * ptToMm(PT_TITLE_PAGE_TITLE * LINE_HEIGHT_BODY)) / 2;
  titlePageLines.forEach((line: string) => {
    doc.text(line, centerX, titlePageY, { align: 'center' });
    titlePageY += ptToMm(PT_TITLE_PAGE_TITLE * LINE_HEIGHT_BODY);
  });

  // ────────────────────────────────────────
  // FRONT MATTER — only when toggle on and content non-empty
  // ────────────────────────────────────────

  if (bookStructure && hasPdfFrontMatter(bookStructure)) {
    const bs = bookStructure;

    if (bs.dedication_enabled && hasContent(bs.dedication_content)) {
      logPdfBuildStep('front matter: dedication');
      addNewPage(state, false);
      addDedicationPage(state, bs.dedication_content!);
    }

    if (bs.epigraph_enabled && hasContent(bs.epigraph_content)) {
      logPdfBuildStep('front matter: epigraph');
      addNewPage(state, false);
      addEpigraphPage(state, bs.epigraph_content!, bs.epigraph_source);
    }

    if (bs.preface_enabled && hasContent(bs.preface_content)) {
      logPdfBuildStep('front matter: preface');
      addNewPage(state, false);
      addSectionWithTitle(
        state,
        pdfText.preface,
        bs.preface_content!
      );
    }
  }

  // ────────────────────────────────────────
  // CHAPTERS
  // ────────────────────────────────────────

  const getSections = () => {
    const isFinalOrPublished =
      biography.status === 'final_version' ||
      biography.status === 'published' ||
      biography.status === 'pdf_draft' ||
      biography.status === 'locked_pending_screening' ||
      biography.status === 'under_review';
    if (isFinalOrPublished && biography.final_version) {
      const raw = biography.final_version.trim();
      if (raw) {
        return [{ key: 'final_version', title: biography.title, text: raw }];
      }
    }
    if (biography.biography_mode === 'freeflow') {
      const rawText = biography.content_freeflow || '';
      if (!stripHtml(rawText).trim()) return [];
      return [{ key: 'freeflow', title: biography.title, text: rawText }];
    }
    const narrativeOrder = Array.isArray(biography.narrative_order) && biography.narrative_order.length > 0
      ? biography.narrative_order
      : null;
    const ordered = narrativeOrder
      ? [...BIOGRAPHY_SECTIONS].sort((a, b) => {
          const ai = narrativeOrder.indexOf(a.key);
          const bi = narrativeOrder.indexOf(b.key);
          const aIdx = ai === -1 ? narrativeOrder.length : ai;
          const bIdx = bi === -1 ? narrativeOrder.length : bi;
          return aIdx - bIdx;
        })
      : BIOGRAPHY_SECTIONS;
    return ordered
      .filter((s) => stripHtml(biography.content[s.key]?.text ?? '').trim())
      .map((s) => ({
        key: s.key,
        title:
          i18nTranslations[uiLangFromTag(lang)].sectionTitles[
            s.key as keyof (typeof i18nTranslations)['en']['sectionTitles']
          ] ?? s.title,
        text: biography.content[s.key].text,
      }));
  };

  const sections = getSections();
  const lineH = bodyLineH();
  const isFreeflowContent = biography.biography_mode === 'freeflow';
  const continuationBodyTop = isFreeflowContent ? textAreaTop + FREEFLOW_EXTRA_TOP_MARGIN_MM : textAreaTop;

  for (let si = 0; si < sections.length; si++) {
    const section = sections[si];
    const isCombinedFinalVersion = section.key === 'final_version';

    logPdfBuildStep(`main body start: section "${section.key}" (${section.title})`);
    addNewPage(state, true);
    if (!isFreeflowContent && !isCombinedFinalVersion && !isOddPage(state.absolutePage)) {
      addNewPage(state, true);
    }

    let y: number;

    if (!isFreeflowContent && !isCombinedFinalVersion) {
      const headingWidth = textAvailableWidth(state.absolutePage);
      const headingLineH = ptToMm(PT_CHAPTER * LINE_HEIGHT_BODY);
      const chapterTitleStartY = Math.max(textAreaTop + 10, SECTION_HEADING_TOP_MM);

      applyFont(doc, 'normal');
      doc.setFontSize(PT_CHAPTER);
      doc.setTextColor(0, 0, 0);

      let headingLines = splitPdfText(doc, section.title, headingWidth, lang);

      let headingBlockH =
        headingLines.length * headingLineH + CHAPTER_HEADING_BODY_GAP_MM;
      if (chapterTitleStartY + headingBlockH + 3 * lineH > textAreaBottom) {
        addNewPage(state, true);
        if (!isFreeflowContent && !isCombinedFinalVersion && !isOddPage(state.absolutePage)) {
          addNewPage(state, true);
        }
        applyFont(doc, 'normal');
        doc.setFontSize(PT_CHAPTER);
        doc.setTextColor(0, 0, 0);
        headingLines = splitPdfText(doc, section.title, textAvailableWidth(state.absolutePage), lang);
        headingBlockH =
          headingLines.length * headingLineH + CHAPTER_HEADING_BODY_GAP_MM;
      }

      headingLines.forEach((line, i) => {
        doc.text(line, textStartX(state.absolutePage), chapterTitleStartY + i * headingLineH);
      });
      y = chapterTitleStartY + headingLines.length * headingLineH + CHAPTER_HEADING_BODY_GAP_MM;

    } else {
      y = continuationBodyTop;
    }

    drawPageNumber(state);

    renderBookText(state, section.text, y, continuationBodyTop, printable);
  }

  if (galleryPhotos.length > 0) {
    logPdfBuildStep(`gallery: ${galleryPhotos.length} media row(s)`);
    await renderGalleryPhotosForSection(state, galleryPhotos);
  }

  // ────────────────────────────────────────
  // BACK MATTER — Epilogue, Acknowledgements, Specific Credits
  // ────────────────────────────────────────

  if (bookStructure) {
    const bs = bookStructure;

    if (bs.epilogue_enabled && hasContent(bs.epilogue_content)) {
      logPdfBuildStep('back matter: epilogue');
      addNewPage(state, false);
      addSectionWithTitle(
        state,
        pdfText.epilogue,
        bs.epilogue_content!
      );
    }

    if (bs.acknowledgements_enabled && hasContent(bs.acknowledgements_content)) {
      logPdfBuildStep('back matter: acknowledgements');
      addNewPage(state, false);
      addSectionWithTitle(
        state,
        pdfText.acknowledgements,
        bs.acknowledgements_content!
      );
    }

    if (bs.specific_credits_enabled && hasContent(bs.specific_credits_content)) {
      logPdfBuildStep('back matter: specific credits');
      addNewPage(state, false);
      addSectionWithTitle(
        state,
        pdfText.specificCredits,
        bs.specific_credits_content!,
        true
      );
    }
  }

  // ────────────────────────────────────────
  // Permanence record — the only place identifier, resolver address and
  // publication date appear (last page before the back cover)
  // ────────────────────────────────────────
  if (permanenceData.bio) {
    logPdfBuildStep('permanence: record page');
    addNewPage(state, false);
    const recordLines = buildPermanenceHeaderLines(
      {
        ...permanenceData.bio,
        title: permanenceData.bio.title || pdfTitle,
        author_name: permanenceData.bio.author_name || pdfAuthor,
      },
      permanenceData.events,
      permanenceData.relations,
      resolvedUmIdBaseUrl
    );
    drawPermanenceTextPage(state, recordLines.map(printable));
  }

  // ────────────────────────────────────────
  // BACK COVER — single fresh page (no blank spreads)
  // ────────────────────────────────────────
  logPdfBuildStep('back cover legal page');
  addNewPage(state, false);

  await drawBackCover(
    doc,
    rights.rightsLine,
    pdfText.backCoverDescription,
    rights.statement,
    pdfText.backCoverAiStatement,
    pdfText.backCoverFooter,
    lang
  );

  if (returnArrayBuffer) {
    return doc.output('arraybuffer') as ArrayBuffer;
  }

  if (previewOnly) {
    return doc.output('bloburl') as unknown as string;
  }

  const dateStamp = new Date().toISOString().split('T')[0];
  const draftSuffix = draftIteration != null ? `-draft${draftIteration}` : '';
  doc.save(`${exportFileBase(pdfLabels.title)}${draftSuffix}-${dateStamp}.pdf`);
}

/**
 * I segni che il libro non può stampare (emoji, altre scritture), per dirlo all'autore prima. Si
 * guardano il testo, il titolo, i nomi, le parti del libro e le didascalie.
 */
export async function findUnprintableCharacters(biography: BiographyData): Promise<string[]> {
  await loadNotoSerifFonts();
  const doc = new jsPDF();
  registerFonts(doc);
  applyFont(doc);
  const texts = [
    biography.title,
    biography.author_name,
    biography.subject_name,
    biography.final_version,
    biography.content_freeflow,
    ...Object.values(biography.content ?? {}).map((s) => s?.text),
  ];
  if (biography.id) {
    const owner = await resolveMediaOwnerId(getPdfSupabase() as unknown as MediaOwnerClient, biography.id);
    const [structure, photos] = await Promise.all([
      fetchBookStructure(biography.id),
      fetchGalleryPhotos(biography.id, owner),
    ]);
    if (structure) texts.push(...Object.values(structure).filter((v): v is string => typeof v === 'string'));
    texts.push(...photos.map((p) => p.caption));
  }
  return unprintableCharacters(texts.filter(Boolean).join('\n'), glyphCheckFor(doc));
}

export type PdfVariant = 'b5-standard';
