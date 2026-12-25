import { describe, expect, it } from 'vitest';
import { coverFitsB5, fontStyleFlags, pdfPagesToHtml, spansToHtml, type PdfSpan } from '@/lib/import/pdf-text';

describe('pdf cover proportion', () => {
  it('accepts the book page and rejects a square', () => {
    expect(coverFitsB5(176, 250)).toBe(true);
    expect(coverFitsB5(1000, 1000)).toBe(false);
  });
});

describe('pdf font marks', () => {
  it('reads bold and italic only from the font name', () => {
    expect(fontStyleFlags('TimesNewRomanPS-BoldItalicMT')).toEqual({ bold: true, italic: true });
    expect(fontStyleFlags('TimesNewRomanPSMT')).toEqual({ bold: false, italic: false });
    expect(fontStyleFlags('BOLDAA+Georgia')).toEqual({ bold: false, italic: false });
    expect(fontStyleFlags('ABCDEF+MinionPro-It')).toEqual({ bold: false, italic: true });
  });
});

describe('pdf spans to html', () => {
  it('turns a larger line into a chapter and keeps bold', () => {
    const html = spansToHtml([
      { text: 'Chapter One', x: 40, y: 700, width: 120, size: 22, bold: false, italic: false },
      { text: 'She ', x: 40, y: 660, width: 24, size: 12, bold: false, italic: true },
      { text: 'left', x: 64, y: 660, width: 28, size: 12, bold: true, italic: false },
    ]);
    expect(html).toContain('<h1>Chapter One</h1>');
    expect(html).toContain('<em>She </em>');
    expect(html).toContain('<strong>left</strong>');
  });
});

/** Una riga di testo: sei punti per lettera, dodici di altezza. */
const row = (text: string, y: number, x = 40, size = 12): PdfSpan => ({
  text, x, y, width: text.length * 6, size, bold: false, italic: false,
});
const rows = (texts: string[], top: number, x = 40) => texts.map((text, i) => row(text, top - i * 15, x));

describe('pagine di un PDF', () => {
  it('ricompone la parola divisa a fine riga', () => {
    expect(spansToHtml(rows(['Fu una giornata straordi-', 'nariamente felice.'], 700))).toBe(
      '<p>Fu una giornata straordinariamente felice.</p>'
    );
  });

  it('legge due colonne una dopo l\'altra', () => {
    const left = ['Mio nonno Carlo nacque a Lugano', 'in una casa sulla piazza grande', 'e da bambino portava il latte a', 'tutte le famiglie del quartiere'];
    const right = ['mentre sua sorella Anna aiutava', 'la madre a cucire le camicie di', 'cotone per i signori della riva', 'fino a sera tardi ogni giorno.'];
    expect(spansToHtml([...rows(left, 700), ...rows(right, 700, 300)])).toBe(`<p>${[...left, ...right].join(' ')}</p>`);
  });

  it('una tabella non diventa due colonne', () => {
    const names = rows(['Anna', 'Carlo', 'Maria', 'Piero', 'Luisa'], 700);
    const years = rows(['1943', '1945', '1950', '1952', '1961'], 700, 300);
    expect(spansToHtml([...names, ...years])).toContain('Anna 1943');
  });

  it('toglie numeri di pagina e intestazioni, e la frase continua', () => {
    const texts = ['Quel giorno mio nonno partì con il', 'treno per Zurigo insieme a tutta la', 'famiglia e non tornò mai più a casa.'];
    const pages = texts.map((text, i) => [row('La mia vita', 760), row(text, 700), row(String(i + 1), 40, 250)]);
    expect(pdfPagesToHtml(pages)).toBe(`<p>${texts.join(' ')}</p>`);
  });

  it('un numero in fondo a una pagina sola resta', () => {
    expect(pdfPagesToHtml([[row('Nacque nel', 700), row('1943', 40)]])).toContain('1943');
  });

  it('un titolo su due righe è un capitolo solo, e il rientro separa i paragrafi', () => {
    const html = spansToHtml([
      row('Quando la guerra finì', 760, 40, 20),
      row('e tornammo a casa', 736, 40, 20),
      row('Il nonno raccontava volentieri le storie della montagna.', 690, 60),
      row('Le ripeteva ogni sera davanti al camino acceso in cucina.', 675),
      row('La nonna invece ascoltava in silenzio e lavorava a maglia.', 660, 60),
    ]);
    expect(html).toMatch(/^<h1>Quando la guerra finì e tornammo a casa<\/h1><p>Il nonno/);
    expect(html).toContain('cucina.</p><p>La nonna');
  });
});
