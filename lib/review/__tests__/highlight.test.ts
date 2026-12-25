import { describe, expect, it } from 'vitest';
import { findPassages, passageSeverity, splitReviewBlocks } from '@/lib/review/highlight';

describe('findPassages', () => {
  it('trova la frase anche con virgolette, spazi e maiuscole diversi', () => {
    const text = 'Prima.\nDisse: «È   un ladro», e se ne andò.';
    const [r] = findPassages(text, [{ text: 'disse: "è un ladro"' }]);
    expect(text.slice(r.start, r.end)).toBe('Disse: «È   un ladro');
  });

  it('segna ogni ripetizione e non sovrappone gli intervalli', () => {
    const text = 'Ha rubato tutto. Poi ha rubato tutto di nuovo.';
    const ranges = findPassages(text, [{ text: 'ha rubato tutto' }, { text: 'rubato tutto. Poi' }]);
    for (let i = 1; i < ranges.length; i += 1) expect(ranges[i].start).toBeGreaterThanOrEqual(ranges[i - 1].end);
    expect(ranges.filter((r) => r.passage === 0)).toHaveLength(2);
  });

  it('una citazione vuota, troppo corta o assente non segna nulla', () => {
    expect(findPassages('Un testo qualunque.', [{ text: '' }, { text: 'un' }, { text: null }, { text: 'frase inventata' }])).toEqual([]);
  });
});

it('la gravità si legge dai casi nuovi e vecchi, e nel dubbio è grave', () => {
  expect([{ level: 2 }, { severity: 1 }, { level: '2' }, {}, { level: 9 }].map(passageSeverity)).toEqual([2, 1, 2, 3, 3]);
});

it('divide il testo nei blocchi letti dal filtro', () => {
  expect(splitReviewBlocks('[SECTION: freeflow]\nCorpo\n\n[SECTION: preface]\nPrefazione')).toEqual([
    { key: 'freeflow', text: 'Corpo' },
    { key: 'preface', text: 'Prefazione' },
  ]);
  expect(splitReviewBlocks('Solo corpo')).toEqual([{ key: 'freeflow', text: 'Solo corpo' }]);
});
