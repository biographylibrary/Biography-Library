import { createCanvas, DOMMatrix, Path2D } from '@napi-rs/canvas';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/** pdf.js in Node cerca `canvas` (node-canvas) per questi global; li forniamo da @napi-rs/canvas. */
if (!globalThis.DOMMatrix) {
  (globalThis as unknown as { DOMMatrix: typeof DOMMatrix }).DOMMatrix = DOMMatrix;
}
if (!globalThis.Path2D) {
  (globalThis as unknown as { Path2D: typeof Path2D }).Path2D = Path2D;
}

type PdfJsModule = typeof import('pdfjs-dist/legacy/build/pdf.mjs');

let pdfjsPromise: Promise<PdfJsModule> | null = null;

export async function loadPdfJs(): Promise<PdfJsModule> {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
      const workerPath = path.join(
        process.cwd(),
        'node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs'
      );
      pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(workerPath).href;
      return pdfjs;
    })();
  }
  return pdfjsPromise;
}

type PdfDocument = Awaited<ReturnType<PdfJsModule['getDocument']>['promise']>;
export type PdfPage = Awaited<ReturnType<PdfDocument['getPage']>>;

/** Apre un PDF, lo passa a `run` e lo chiude sempre. pdf.js svuota il buffer che riceve. */
export async function withPdf<T>(pdfBytes: ArrayBuffer, run: (pdf: PdfDocument) => Promise<T>): Promise<T> {
  const pdfjs = await loadPdfJs();
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(pdfBytes), useSystemFonts: true });
  try {
    return await run(await loadingTask.promise);
  } finally {
    await loadingTask.destroy();
  }
}

/**
 * Rasterizza una pagina in JPEG (server-side, Node).
 * Usa @napi-rs/canvas al posto di node-canvas per evitare build native problematiche.
 */
export async function renderPdfPageToJpegBuffer(
  page: PdfPage,
  { scale, quality }: { scale: number; quality: number } = { scale: 2, quality: 0.85 }
): Promise<Buffer> {
  const viewport = page.getViewport({ scale });

  const w = Math.max(1, Math.ceil(viewport.width));
  const h = Math.max(1, Math.ceil(viewport.height));
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d');

  const renderTask = page.render({
    canvasContext: ctx as unknown as CanvasRenderingContext2D,
    viewport,
  });
  await renderTask.promise;

  const q = Math.min(100, Math.max(1, Math.round(quality * 100)));
  return canvas.toBuffer('image/jpeg', q);
}
