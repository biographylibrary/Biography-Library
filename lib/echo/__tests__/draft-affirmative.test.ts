import { describe, expect, it } from 'vitest';
import { isAffirmativeDraftReply, isDismissiveDraftReply } from '@/lib/echo/draft-affirmative';

describe('risposta affermativa a una proposta di Echo', () => {
  const yes = ['sì', 'Sì', 'sì!', 'sì grazie', 'sì, inserisci', 'si', 'ok', 'certo', 'va bene', 'procedi', 'inserisci pure',
    'yes', 'sure', 'go ahead', 'oui', "d'accord", 'insère', 'ja', 'einfügen', 'bestätigen', 'hinzufügen'];
  for (const text of yes) it(`«${text}» conferma`, () => expect(isAffirmativeDraftReply(text)).toBe(true));

  const no = ['no', 'non ora', 'non mi piace', 'più tardi', 'nein', 'pas maintenant', 'forse', 'cambia la prima frase'];
  for (const text of no) it(`«${text}» non conferma`, () => expect(isAffirmativeDraftReply(text)).toBe(false));

  it('«più tardi» rimanda', () => {
    expect(isDismissiveDraftReply('più tardi')).toBe(true);
    expect(isDismissiveDraftReply('später')).toBe(true);
    expect(isDismissiveDraftReply('sì')).toBe(false);
  });
});

describe('un racconto non è mai una risposta alla proposta', () => {
  const stories = [
    'Certo, sono nato a Bellinzona nel 1932',
    'Aggiungi anche che mio padre era fabbro',
    'Sì, mia madre cantava sempre',
    'Dopo la guerra siamo tornati a casa',
    'Più tardi ho conosciuto tua nonna',
    'Yes, my father was a blacksmith',
    'Oui, ma mère chantait toujours',
    'Ja, mein Vater war Schmied',
  ];
  for (const text of stories) {
    it(`«${text}» va a Echo`, () => {
      expect(isAffirmativeDraftReply(text)).toBe(false);
      expect(isDismissiveDraftReply(text)).toBe(false);
    });
  }
  it('le conferme con qualche parola in più restano conferme', () => {
    for (const text of ['Sì, mettilo nel libro.', 'Ok, va bene così', 'Yes, add it to the book', "Oui, ajoute-le".replace('-le', ''), 'Ja, bitte einfügen']) {
      expect(isAffirmativeDraftReply(text), text).toBe(true);
    }
  });
});
