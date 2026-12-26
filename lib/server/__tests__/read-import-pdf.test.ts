import { jsPDF } from 'jspdf';
import { describe, expect, it, vi } from 'vitest';
import { MAX_IMPORT_PDF_PAGES, readImportPdf, TooManyPagesError } from '@/lib/server/read-import-pdf';
import { withPdf } from '@/lib/server/render-pdf-first-page-jpeg';

describe('lettura di un PDF importato', () => {
  it('testo, grassetto vero, titoli e copertina dallo stesso file', async () => {
    const doc = new jsPDF({ unit: 'pt', format: [499, 709] });
    doc.setFont('helvetica', 'bold').setFontSize(26).text('La mia vita', 60, 100);
    doc.addPage();
    doc.setFont('helvetica', 'bold').setFontSize(16).text('Capitolo primo', 60, 80);
    doc.setFont('helvetica', 'normal').setFontSize(12).text('Mio nonno Carlo nacque nel millenovecento a', 60, 110);
    doc.setFont('helvetica', 'bold').text('Lugano', 60, 125);
    doc.setFont('helvetica', 'italic').text('in montagna', 110, 125);

    const read = await readImportPdf(doc.output('arraybuffer'));
    expect(read.hasText).toBe(true);
    expect(read.coverJpeg?.length).toBeGreaterThan(0);
    expect(read.previewJpeg?.length).toBeGreaterThan(0);
    expect(read.htmlAll).toContain('<h1>La mia vita</h1>');
    expect(read.htmlAfterCover).toBe(
      '<h1>Capitolo primo</h1><p>Mio nonno Carlo nacque nel millenovecento a <strong>Lugano </strong><em>in montagna</em></p>'
    );
  });

  it('rifiuta un file con troppe pagine, poi legge il successivo', async () => {
    const long = new jsPDF({ compress: true });
    for (let n = 1; n <= MAX_IMPORT_PDF_PAGES; n += 1) long.addPage();
    const short = new jsPDF();
    short.text('Una riga', 20, 20);
    const [refused, read] = await Promise.allSettled([
      readImportPdf(long.output('arraybuffer')),
      readImportPdf(short.output('arraybuffer')),
    ]);
    expect(refused).toMatchObject({ status: 'rejected', reason: expect.any(TooManyPagesError) });
    expect(read).toMatchObject({ status: 'fulfilled', value: { hasText: true } });
  });

  it('il documento si chiude anche quando la lettura fallisce', async () => {
    const doc = new jsPDF();
    let destroyed = vi.fn();
    await expect(
      withPdf(doc.output('arraybuffer'), async (pdf) => {
        destroyed = vi.spyOn(pdf.loadingTask, 'destroy') as never;
        throw new Error('guasto');
      })
    ).rejects.toThrow('guasto');
    expect(destroyed).toHaveBeenCalledOnce();
  });
});
