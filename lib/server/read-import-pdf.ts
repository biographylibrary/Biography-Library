import { createCanvas } from '@napi-rs/canvas';
import { coverFitsB5, fontStyleFlags, pdfPagesToHtml, type PdfSpan } from '@/lib/import/pdf-text';
import { renderPdfFirstPageToJpegBuffer, loadPdfJs } from '@/lib/server/render-pdf-first-page-jpeg';
import { brandHex } from '@/lib/ui-palette';

const COVER_W = 1050;
const COVER_H = Math.round((COVER_W * 250) / 176);
const BEIGE = brandHex.beigeBg;

export interface ImportPdfRead {
  hasText: boolean;
  bodyHasText: boolean;
  htmlAll: string;
  htmlAfterCover: string;
  /** First page as it is, for the question. Absent when the file has no selectable text. */
  previewJpeg: Buffer | null;
  /** Page ready to save: full bleed, or contained on the beige book color. */
  coverJpeg: Buffer | null;
}

type FontStyle = ReturnType<typeof fontStyleFlags>;
type PdfPage = Awaited<
  ReturnType<Awaited<ReturnType<Awaited<ReturnType<typeof loadPdfJs>>['getDocument']>['promise']>['getPage']>
>;

/**
 * Stile di ogni carattere dal suo nome vero. Il testo estratto porta solo una famiglia generica
 * («serif»): il nome arriva quando pdf.js prepara la pagina, e lo si chiede solo per caratteri nuovi.
 */
async function learnFonts(page: PdfPage, names: string[], known: Map<string, FontStyle>) {
  const missing = Array.from(new Set(names)).filter((name) => name && !known.has(name));
  if (!missing.length) return;
  await page.getOperatorList().catch(() => null);
  for (const name of missing) {
    const font = await Promise.race([
      new Promise<{ name?: string } | null>((resolve) => page.commonObjs.get(name, resolve)),
      new Promise<null>((resolve) => setTimeout(resolve, 1000, null)),
    ]);
    known.set(name, fontStyleFlags(font?.name ?? ''));
  }
}

async function pageSpans(page: PdfPage, fonts: Map<string, FontStyle>): Promise<PdfSpan[]> {
  const content = await page.getTextContent();
  await learnFonts(
    page,
    content.items.map((item) => ('fontName' in item && item.str.trim() ? item.fontName : '')),
    fonts
  );
  const spans: PdfSpan[] = [];
  for (const raw of content.items) {
    const item = raw as {
      str?: string;
      transform?: number[];
      width?: number;
      height?: number;
      fontName?: string;
    };
    if (!item.str || !item.transform) continue;
    const transform = item.transform;
    const size = Math.hypot(transform[2] ?? 0, transform[3] ?? 0) || item.height || 12;
    const flags = fonts.get(item.fontName ?? '');
    spans.push({
      text: item.str,
      x: transform[4] ?? 0,
      y: transform[5] ?? 0,
      width: item.width ?? 0,
      size,
      bold: flags?.bold ?? false,
      italic: flags?.italic ?? false,
    });
  }
  return spans;
}

// pdf.js render parameters are stricter than the canvas we pass; the call matches the existing JPEG renderer.
async function renderContainedCover(page: any): Promise<Buffer> {
  const base = page.getViewport({ scale: 1 });
  const scale = Math.min(COVER_W / base.width, COVER_H / base.height);
  const viewport = page.getViewport({ scale });
  const pageCanvas = createCanvas(Math.max(1, Math.ceil(viewport.width)), Math.max(1, Math.ceil(viewport.height)));
  const pageCtx = pageCanvas.getContext('2d');
  await page.render({
    canvasContext: pageCtx as unknown as CanvasRenderingContext2D,
    viewport,
  }).promise;

  const canvas = createCanvas(COVER_W, COVER_H);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = BEIGE;
  ctx.fillRect(0, 0, COVER_W, COVER_H);
  const x = (COVER_W - viewport.width) / 2;
  const y = (COVER_H - viewport.height) / 2;
  ctx.drawImage(pageCanvas, x, y, viewport.width, viewport.height);
  return canvas.toBuffer('image/jpeg', 85);
}

export async function readImportPdf(pdfBytes: ArrayBuffer): Promise<ImportPdfRead> {
  const pdfjs = await loadPdfJs();
  // pdf.js svuota il buffer che riceve: gli si dà una copia, il file serve ancora per la copertina.
  const data = new Uint8Array(pdfBytes.slice(0));
  const pdf = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;

  const pages: PdfSpan[][] = [];
  const fonts = new Map<string, FontStyle>();
  for (let number = 1; number <= pdf.numPages; number += 1) {
    const page = await pdf.getPage(number);
    pages.push(await pageSpans(page, fonts));
    page.cleanup();
  }

  const htmlAll = pdfPagesToHtml(pages);
  const htmlAfterCover = pdfPagesToHtml(pages, 1);
  const plain = (value: string) => value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (plain(htmlAll).length === 0) {
    return {
      hasText: false,
      bodyHasText: false,
      htmlAll: '',
      htmlAfterCover: '',
      previewJpeg: null,
      coverJpeg: null,
    };
  }

  const first = await pdf.getPage(1);
  const viewport = first.getViewport({ scale: 1 });
  const coverJpeg = coverFitsB5(viewport.width, viewport.height)
    ? await renderPdfFirstPageToJpegBuffer(pdfBytes, { scale: 2, quality: 0.85 })
    : await renderContainedCover(first);
  const previewJpeg = await renderPdfFirstPageToJpegBuffer(pdfBytes, { scale: 1.25, quality: 0.8 });

  return {
    hasText: true,
    bodyHasText: plain(htmlAfterCover).length > 0,
    htmlAll,
    htmlAfterCover,
    previewJpeg,
    coverJpeg,
  };
}
