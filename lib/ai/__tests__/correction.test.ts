import { describe, expect, it } from 'vitest';
import { buildCorrectionPrompt, readCorrection } from '@/lib/ai/correction';
import { fillSentences, splitSentences } from '@/lib/story/sentences';

const TEXT = 'Nata a Lugano. Avevo un cane!\n\nMia zia disse: «Vieni». Poi il 3 marzo 1950 partì.';
const answer = (sentences: unknown) => JSON.stringify({ sentences });

describe('frasi', () => {
  it('unite ridanno il brano, carattere per carattere', () => {
    for (const text of [TEXT, 'senza punto', 'a\n\n\nb', '“Sì.” Disse. **Nota.** Fine', '... E poi']) {
      expect(splitSentences(text).join('')).toBe(text);
      expect(fillSentences(text, new Map())).toBe(text);
    }
    expect(splitSentences(TEXT)).toHaveLength(4);
  });
  it('una frase tolta a fine paragrafo non unisce i paragrafi', () => {
    expect(fillSentences(TEXT, new Map([[1, '']]))).toBe(
      'Nata a Lugano.\n\nMia zia disse: «Vieni». Poi il 3 marzo 1950 partì.'
    );
  });
});

describe('correzione detta a voce', () => {
  it('cambia solo le frasi indicate e lascia identiche le altre', () => {
    const response = answer([{ n: 1, text: 'Nata a Locarno.' }, { n: 4, text: 'Poi il 3 marzo 1951 partì.' }]);
    expect(readCorrection(response, TEXT, 'Locarno, nel 51')).toBe(
      'Nata a Locarno. Avevo un cane!\n\nMia zia disse: «Vieni». Poi il 3 marzo 1951 partì.'
    );
  });
  it('niente da cambiare, o una risposta che aggiunge del suo: nessuna proposta', () => {
    expect(readCorrection(answer([]), TEXT, 'Mah')).toBeNull();
    expect(readCorrection(answer([{ n: 1, text: 'Nata a Lugano.' }]), TEXT, 'Mah')).toBeNull();
    expect(readCorrection(answer([{ n: 1, text: 'Nata '.repeat(60) }]), TEXT, 'Locarno')).toBeNull();
  });
  it('non applica una risposta illeggibile o con frasi che non esistono', () => {
    expect(readCorrection('Certo!', TEXT, 'x')).toBeUndefined();
    expect(readCorrection(answer([{ n: 9, text: 'x' }]), TEXT, 'x')).toBeUndefined();
  });
  it('il modello riceve le frasi numerate', () => {
    expect(buildCorrectionPrompt('Infanzia', TEXT, 'Locarno', 'it').user).toContain('[2] Avevo un cane!\n[3]');
  });
});
