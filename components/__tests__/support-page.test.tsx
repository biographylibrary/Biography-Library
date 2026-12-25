// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { translations, type Language } from '@/lib/i18n/translations';
import { fakeIban } from '@/lib/server/__tests__/helpers/fake-iban';

const state = vi.hoisted(() => ({ language: 'it' as 'it' | 'en' | 'fr' | 'de', cookie: undefined as string | undefined }));
vi.mock('@/lib/i18n/i18n-context', () => ({
  useTranslation: () => ({ t: translations[state.language], language: state.language }),
}));
vi.mock('next/headers', () => ({
  cookies: () => ({ get: () => (state.cookie ? { value: state.cookie } : undefined) }),
}));

import SupportUsPage, { generateMetadata } from '@/app/support-us/page';

const IBAN = fakeIban();
const LANGUAGES = Object.keys(translations) as Language[];

function turnOn() {
  vi.stubEnv('SUPPORT_PAGE_LIVE', 'true');
  vi.stubEnv('SUPPORT_IBAN', IBAN);
  vi.stubEnv('SUPPORT_TWINT_MEMBER_URL', 'https://twint.invalid/quota');
  vi.stubEnv('SUPPORT_TWINT_FOUNDING_URL', 'https://twint.invalid/prima-ora');
  vi.stubEnv('SUPPORT_TWINT_DONATION_URL', 'https://twint.invalid/dono');
}

beforeEach(() => {
  state.language = 'it';
  state.cookie = undefined;
  for (const key of ['PAGE_LIVE', 'IBAN', 'BIC', 'TWINT_MEMBER_URL', 'TWINT_FOUNDING_URL', 'TWINT_DONATION_URL']) {
    vi.stubEnv(`SUPPORT_${key}`, '');
  }
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

/** Percorso → testo, per confrontare le lingue. */
function flatten(value: unknown, path = ''): Record<string, string> {
  if (typeof value === 'string') return { [path]: value };
  return Object.assign({}, ...Object.entries(value as object).map(([k, v]) => flatten(v, `${path}.${k}`)));
}

describe('testi della pagina «Sostienici»', () => {
  it.each(LANGUAGES)('%s ha le stesse voci dell’italiano, nessuna vuota', (language) => {
    const texts = flatten(translations[language].supportUs);
    expect(Object.keys(texts).sort()).toEqual(Object.keys(flatten(translations.it.supportUs)).sort());
    expect(Object.entries(texts).filter(([, text]) => !text.trim())).toEqual([]);
  });
});

describe('interruttore spento', () => {
  it('mostra la pagina di oggi, senza quote, e non cambia il titolo', async () => {
    vi.stubEnv('SUPPORT_IBAN', IBAN);
    render(<SupportUsPage />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(translations.it.supportPage.title);
    expect(screen.getByText(translations.it.supportPage.inPreparation)).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/49|TWINT|IBAN/);
    expect(await generateMetadata()).toEqual({});
  });
});

describe('interruttore acceso', () => {
  beforeEach(turnOn);

  it.each(LANGUAGES)('%s: un solo h1, sezioni in ordine, contatti nella lingua giusta', (language) => {
    state.language = language;
    const s = translations[language].supportUs;
    render(<SupportUsPage />);
    expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual([s.hero.title]);
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      s.member.title, s.donation.title, s.bank.title, s.faq.title, s.other.title,
    ]);
    const path = language === 'en' ? '' : `${language}/`;
    expect(screen.getByRole('link', { name: s.other.button }).getAttribute('href')).toBe(
      `https://biographylibrary.org/${path}#contacts`
    );
    const mail = new URL(screen.getByRole('link', { name: s.company.button }).getAttribute('href')!);
    expect(mail.pathname).toBe('support@biographylibrary.org');
    expect(mail.search).not.toContain('+');
    expect(mail.searchParams.get('subject')).toBe(s.company.subject);
    expect(document.title).toBe(s.meta.title);
  });

  it('i collegamenti TWINT si aprono in una scheda nuova, senza opener', () => {
    render(<SupportUsPage />);
    const links = screen.getAllByRole('link', { name: /TWINT/ });
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      'https://twint.invalid/quota', 'https://twint.invalid/prima-ora', 'https://twint.invalid/dono',
    ]);
    for (const link of links) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    }
  });

  it('senza un collegamento resta la scheda, senza pulsante', () => {
    vi.stubEnv('SUPPORT_TWINT_MEMBER_URL', '');
    render(<SupportUsPage />);
    const card = screen.getByRole('heading', { name: translations.it.supportUs.standard.title }).closest('li')!;
    expect(within(card).queryByRole('link')).toBeNull();
    expect(screen.getAllByRole('link', { name: /TWINT/ })).toHaveLength(2);
  });

  it('copia l’IBAN senza spazi e lo annuncia', async () => {
    const user = userEvent.setup();
    const s = translations.it.supportUs.bank;
    render(<SupportUsPage />);
    expect(screen.getByText(IBAN.match(/.{1,4}/g)!.join(' '))).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('');
    await user.click(screen.getByRole('button', { name: s.copy }));
    expect(await navigator.clipboard.readText()).toBe(IBAN);
    expect(screen.getByRole('status').textContent).toBe(s.copied);
  });

  it('titolo e descrizione seguono la lingua salvata, altrimenti l’inglese', async () => {
    state.cookie = 'fr';
    expect(await generateMetadata()).toEqual(translations.fr.supportUs.meta);
    state.cookie = 'xx';
    expect(await generateMetadata()).toEqual(translations.en.supportUs.meta);
  });
});
