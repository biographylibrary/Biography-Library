import { describe, expect, it } from 'vitest';
import { translations } from '@/lib/i18n/translations';
import { publicationErrorMessage } from '@/lib/publication-errors';

const notices = { cover: 'copertina', frozen: 'pausa' };
const CODES = [
  'missing_cover',
  'frozen',
  'original_not_published',
  'translation_identical_to_original',
  'unsupported_script',
  'drafts_required',
  'photo_unavailable',
  'book_parts_unavailable',
  'record_unavailable',
  'final_pdf_failed',
  'text_changed',
  'invalid_status',
  'missing_final_text',
];

describe('messaggi dei rifiuti di pubblicazione', () => {
  it.each(['en', 'it', 'fr', 'de'] as const)('ogni codice ha una frase sua (%s)', (language) => {
    const t = translations[language];
    const messages = CODES.map((error) => publicationErrorMessage({ status: 409, error }, t, notices));
    expect(messages.every(Boolean)).toBe(true);
    expect(messages).not.toContain(t.toast.requestFailed);
    expect(new Set(messages).size).toBe(CODES.length);
  });

  it('un codice sconosciuto o assente diventa il messaggio generico, troppe richieste si dicono', () => {
    const t = translations.fr;
    expect(publicationErrorMessage({ status: 500, error: 'Could not start screening' }, t, notices)).toBe(t.toast.requestFailed);
    expect(publicationErrorMessage({ status: 502 }, t, notices)).toBe(t.toast.requestFailed);
    expect(publicationErrorMessage({ status: 429, error: 'Too many requests' }, t, notices)).toBe(t.toast.tooManyRequests);
  });
});
