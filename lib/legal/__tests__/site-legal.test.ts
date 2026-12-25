import { describe, expect, it } from 'vitest';
import { RECORDING_KEEP_DAYS } from '@/lib/echo/recording-store';
import {
  TRUSTED_DEVICE_COOKIE,
  TRUSTED_DEVICE_MARKER_COOKIE,
} from '@/lib/trusted-device-constants';
import { translations } from '@/lib/i18n/translations';
import { siteLegal } from '@/lib/legal/site-legal';

const titles = {
  privacy: {
    it: 'Informativa sulla privacy',
    en: 'Privacy Policy',
    fr: 'Politique de confidentialité',
    de: 'Datenschutzerklärung',
  },
  terms: {
    it: 'Termini di Servizio',
    en: 'Terms of Service',
    fr: "Conditions d'utilisation",
    de: 'Nutzungsbedingungen',
  },
  cookies: {
    it: 'Informativa sui Cookie',
    en: 'Cookie Policy',
    fr: 'Politique en matière de cookies',
    de: 'Cookie-Richtlinie',
  },
} as const;

const LANGUAGES = ['it', 'en', 'fr', 'de'] as const;

function fullText(doc: 'privacy' | 'terms' | 'cookies', lang: (typeof LANGUAGES)[number]): string {
  return siteLegal[doc][lang].map((b) => b.text).join('\n');
}

describe('site legal pages', () => {
  it('carries the site text in four languages', () => {
    for (const doc of ['privacy', 'terms', 'cookies'] as const) {
      for (const language of LANGUAGES) {
        const blocks = siteLegal[doc][language];
        expect(blocks[0]).toEqual({ kind: 'title', text: titles[doc][language] });
        expect(blocks.some((block) => block.kind === 'heading')).toBe(true);
        expect(blocks.some((block) => block.text === 'Unisciti')).toBe(false);
      }
    }
    expect(siteLegal.privacy.it.some((block) => block.text.includes('28 settembre 2026'))).toBe(true);
    expect(siteLegal.terms.it.some((block) => block.text.includes('versione 1 finale'))).toBe(true);
    expect(siteLegal.cookies.it.some((block) => block.text.includes('app.biographylibrary.org'))).toBe(true);
    expect(siteLegal.privacy.it.some((block) => block.text.includes('Nei primi 30 giorni'))).toBe(true);
    expect(JSON.stringify(siteLegal.cookies)).not.toContain('wordpress_logged_in');
  });

  it('privacy e termini non contengono le affermazioni false rimosse (in tutte le 4 lingue)', () => {
    const forbidden = [
      // vecchio limite 30 immagini
      /\b30\s+(images|immagini|Bilder)\b/i,
      // vecchio limite 5 MB per file
      /\b5\s*(megabytes?|mégaoctets?|Megabyte|MB|Mo)\b/i,
      // vecchio tetto mensile IA affermato come esistente
      /\b(daily and monthly use limits|limiti di utilizzo giornalieri e mensili|limites d’usage quotidiennes et mensuelles|tägliche und monatliche Nutzungsgrenzen)\b/i,
      // W3C Verifiable Credentials
      /W3C|Verifiable Credentials/i,
      // vecchia voce di traduzione automatica dell'assistente
      /Translates the biography|Traduce la biografia|Traduit la biographie|Übersetzt die Biografie/,
    ];

    for (const doc of ['privacy', 'terms'] as const) {
      for (const lang of LANGUAGES) {
        const text = fullText(doc, lang);
        for (const pattern of forbidden) {
          expect(text, `${doc}.${lang} non deve contenere ${pattern}`).not.toMatch(pattern);
        }
      }
    }
  });

  it('termini in tutte le 4 lingue riportano i numeri corretti (15 foto, 20 MB, 40/giorno e 200/settimana UTC, UM)', () => {
    for (const lang of LANGUAGES) {
      const termsText = fullText('terms', lang);
      expect(termsText, `terms.${lang} 15 gallery photos`).toMatch(
        /\b15\s+(gallery photos|foto in galleria|photos de galerie|Galeriefotos)\b/
      );
      expect(termsText, `terms.${lang} 20 MB`).toMatch(
        /\b20\s+(megabytes|megabyte|mégaoctets|Megabyte)\b/
      );
      expect(termsText, `terms.${lang} 40/day UTC`).toMatch(/\b40\b[\s\S]{0,40}\bUTC\b/);
      expect(termsText, `terms.${lang} 200/week UTC`).toMatch(/\b200\b[\s\S]{0,40}\bUTC\b/);
      expect(termsText, `terms.${lang} UM identifier`).toMatch(/\bUM\b/);
    }
  });

  it('privacy in tutte le 4 lingue copre memoria Echo, ai_token_usage, rimozione metadati foto, assenza traduzione automatica e controllo finale', () => {
    for (const lang of LANGUAGES) {
      const privacyText = fullText('privacy', lang);
      expect(privacyText, `privacy.${lang} ai_token_usage`).toContain('`ai_token_usage`');
      expect(privacyText, `privacy.${lang} Echo`).toContain('Echo');
      expect(privacyText, `privacy.${lang} support@biographylibrary.org`).toContain(
        'support@biographylibrary.org'
      );
    }
    expect(fullText('privacy', 'en')).toContain('does not publish machine translations of biographies');
    expect(fullText('privacy', 'it')).toContain('non pubblica traduzioni automatiche delle biografie');
    expect(fullText('privacy', 'fr')).toContain('ne publie pas de traductions automatiques des biographies');
    expect(fullText('privacy', 'de')).toContain('veröffentlicht keine maschinellen Übersetzungen von Biografien');
  });

  it('privacy non contiene più lo storico dei suggerimenti IA (§3.5 e tabella §16), ma conserva Echo conversation memory e ha 10 righe dati nella tabella', () => {
    const removedHistoryItems = [
      'History of AI suggestions',
      "Cronologia dei suggerimenti dell'IA",
      "Historique des suggestions de l'IA",
      'Verlauf der KI-Vorschläge',
    ];
    const removedRetentionLabels = [
      'AI suggestions',
      "Suggerimenti dell'IA",
      "Suggestions de l'IA",
      'KI-Vorschläge',
    ];
    const removedRetentionPeriods = [
      'Until the associated biography is deleted',
      "Fino all'eliminazione della biografia associata",
      "Jusqu'à ce que la biographie associée soit supprimée",
      'Bis die zugehörige Biografie gelöscht wird',
    ];
    const echoRetentionLabels: Record<(typeof LANGUAGES)[number], string> = {
      en: 'Echo conversation memory',
      it: 'Memoria delle conversazioni con Echo',
      fr: 'Mémoire des conversations avec Echo',
      de: 'Gesprächsgedächtnis von Echo',
    };

    for (const lang of LANGUAGES) {
      const blocks = siteLegal.privacy[lang];
      const texts = blocks.map((b) => b.text);

      for (const item of removedHistoryItems) {
        expect(texts, `privacy.${lang} non deve contenere "${item}"`).not.toContain(item);
      }
      for (const label of removedRetentionLabels) {
        expect(texts, `privacy.${lang} non deve contenere la riga "${label}"`).not.toContain(label);
      }
      for (const period of removedRetentionPeriods) {
        expect(texts, `privacy.${lang} non deve contenere il periodo "${period}"`).not.toContain(
          period
        );
      }

      expect(texts, `privacy.${lang} deve conservare Echo conversation memory`).toContain(
        echoRetentionLabels[lang]
      );

      const idx16 = blocks.findIndex((b) => b.kind === 'heading' && b.text.startsWith('16. '));
      const idx17 = blocks.findIndex((b) => b.kind === 'heading' && b.text.startsWith('17. '));
      expect(idx16).toBeGreaterThan(0);
      expect(idx17).toBeGreaterThan(idx16);
      // 1 coppia intestazione + 10 coppie dati = 22 blocchi paragraph
      const retentionBlocks = blocks.slice(idx16 + 1, idx17);
      expect(retentionBlocks.length, `privacy.${lang} §16 blocchi`).toBe(22);
      expect(retentionBlocks.every((b) => b.kind === 'paragraph')).toBe(true);
    }
  });

  it('cookie: ogni cookie dell’accesso lungo e la copia della voce sono descritti nelle 4 lingue', () => {
    for (const lang of LANGUAGES) {
      const text = fullText('cookies', lang);
      expect(text).toContain(TRUSTED_DEVICE_COOKIE);
      expect(text).toContain(TRUSTED_DEVICE_MARKER_COOKIE);
      expect(text).toMatch(/12 (mesi|months|mois|Monate)/);
      for (const doc of ['privacy', 'cookies'] as const) {
        expect(fullText(doc, lang)).toMatch(
          new RegExp(`${RECORDING_KEEP_DAYS} (giorni|days|jours|Tagen)[^.]*(biografia|biography|biographie|Biografie)`)
        );
      }
    }
  });

  it('Supabase sta in Svizzera e privacy e termini non promettono più 30 giorni di preavviso, nelle 4 lingue', () => {
    const country = { it: 'Svizzera', en: 'Switzerland', fr: 'Suisse', de: 'Schweiz' } as const;
    for (const lang of LANGUAGES) {
      const texts = siteLegal.privacy[lang].map((b) => b.text);
      expect(texts[texts.indexOf('Supabase Inc.') + 1]).toBe(country[lang]);
      const terms = siteLegal.terms[lang].map((b) => b.text);
      for (const notice of [
        texts[texts.findIndex((text) => text.startsWith('19. ')) + 1],
        terms[terms.findIndex((text) => text.startsWith('16. ')) + 1],
      ]) {
        expect(notice).not.toMatch(/\b30\b/);
        expect(notice).toMatch(/avviso|notice|avis|Mitteilung/);
      }
    }
    expect(fullText('privacy', 'it')).not.toContain('Non trasferiamo dati personali');
  });

  it('regola dei 6 mesi, brani di voce e sostenitori sono spiegati ovunque; nessuna sicurezza che non esiste', () => {
    const rule = { it: 'Regola dei 6 mesi', en: 'The 6-month rule', fr: 'Règle des 6 mois', de: '6-Monate-Regel' };
    const clips = { it: 'Brani di voce (facoltativi)', en: 'Voice clips (optional)', fr: 'Extraits de voix (facultatifs)', de: 'Stimmausschnitte (freiwillig)' };
    for (const lang of LANGUAGES) {
      for (const doc of ['privacy', 'terms'] as const) {
        expect(fullText(doc, lang), `${doc}.${lang}`).toContain(rule[lang]);
        expect(fullText(doc, lang), `${doc}.${lang}`).not.toMatch(/\bMFA\b/);
      }
      const privacy = fullText('privacy', lang);
      expect(privacy).toContain(clips[lang]);
      expect(privacy).toContain('RaiseNow');
      const shown = translations[lang].acceptance.points;
      expect(shown).toHaveLength(translations.it.acceptance.points.length);
    }
  });
});
