import { expect, it } from 'vitest';
import { translations } from '@/lib/i18n/translations';
import { VISIBILITY_OPTIONS } from '@/lib/visibility-options';

const short = (language: keyof typeof translations, value: string) =>
  translations[language].biography[VISIBILITY_OPTIONS.find((o) => o.value === value)!.shortKey];

// Chi sceglie deve sapere chi leggerà: con il link basta il link, e «pubblica» vuol dire nel catalogo.
it('la riga breve dice chi può leggere davvero, nelle quattro lingue', () => {
  expect((['en', 'it', 'fr', 'de'] as const).map((l) => short(l, 'link-only'))).toEqual([
    expect.stringMatching(/link.*no account/),
    expect.stringMatching(/link.*senza account/),
    expect.stringMatching(/lien.*sans compte/),
    expect.stringMatching(/Link.*ohne Konto/),
  ]);
  expect((['en', 'it', 'fr', 'de'] as const).map((l) => short(l, 'public'))).toEqual([
    expect.stringContaining('catalogue'),
    expect.stringContaining('catalogo'),
    expect.stringContaining('catalogue'),
    expect.stringContaining('Katalog'),
  ]);
});
