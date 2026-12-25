import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderEmailTemplate } from '@shared/email/render';
import { sendTransactionalEmail } from '@shared/email/send';
import { EMAIL_LOCALES, type EmailTemplateId } from '@shared/email/types';

const STAFF: EmailTemplateId[] = ['reviewer_assigned', 'report_reviewer_reminder', 'report_appeal_opened', 'report_immediate_reviewer'];

describe('email della revisione', () => {
  it('nessun segnaposto arriva a chi legge, in nessuna lingua', () => {
    const templates: EmailTemplateId[] = [
      ...STAFF, 'report_author_revision_reminder', 'report_revision_requested', 'report_appeal_result',
      'publication_returned', 'publication_author_check', 'publication_under_review', 'publication_published',
      'backup_late',
    ];
    for (const templateId of templates) {
      for (const locale of EMAIL_LOCALES) {
        const r = renderEmailTemplate({ templateId, locale, vars: { biographyTitle: 'Vita', day: '21', outcome: 'x' } });
        expect(`${templateId} ${r.subject}`).not.toMatch(/[{}]|undefined/);
        expect(r.html.replace(/<style[\s\S]*?<\/style>/g, '')).not.toMatch(/\{[a-zA-Z]+\}|undefined/);
      }
    }
  });

  it('il promemoria indica il giorno nell’oggetto', () => {
    const r = renderEmailTemplate({ templateId: 'report_reviewer_reminder', locale: 'it', vars: { day: '21', biographyTitle: 'V' } });
    expect(r.subject).toContain('giorno 21');
  });

  it('porta al caso, con lingua, motivo e avviso se nessuno legge la lingua', () => {
    const r = renderEmailTemplate({
      templateId: 'reviewer_assigned',
      locale: 'it',
      vars: { biographyTitle: 'V', reviewPath: '/admin/review?biography=b1', contentLanguage: 'fr', languageMatch: 'no', reviewCause: 'check_failed' },
    });
    expect(r.html).toContain('/admin/review?biography=b1');
    expect(r.html).toContain('francese');
    expect(r.html).toContain('Nessun revisore legge questa lingua');
    expect(r.html).toContain('va letto tutto il testo');
  });

  it('un titolo con codice HTML resta testo', () => {
    const r = renderEmailTemplate({ templateId: 'publication_published', locale: 'it', vars: { biographyTitle: '<img src=x onerror=1> $& "A"' } });
    expect(r.html).not.toContain('<img src=x');
    expect(r.html).toContain('&lt;img src=x');
    expect(r.html).toContain('$&amp;');
  });
});

describe('invio', () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('RESEND_API_KEY', 'test');
    vi.stubEnv('RESEND_FROM_EMAIL', 'prova@example.com');
    fetchMock.mockReset();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('ripete una volta un errore passeggero, con la stessa chiave', async () => {
    fetchMock
      .mockResolvedValueOnce(new Response('{}', { status: 503 }))
      .mockResolvedValueOnce(new Response('{"id":"1"}', { status: 200 }));
    const sending = sendTransactionalEmail({ to: 'a@example.com', templateId: 'publication_published', locale: 'it' });
    await vi.runAllTimersAsync();
    await sending;
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const keys = fetchMock.mock.calls.map((c) => c[1].headers['Idempotency-Key']);
    expect(keys[0]).toBeTruthy();
    expect(keys[0]).toBe(keys[1]);
  });
});
