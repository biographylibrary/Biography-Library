import { jsPDF } from 'jspdf';
import { describe, expect, it } from 'vitest';
import { readImportPdf } from '@/lib/server/read-import-pdf';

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
});
