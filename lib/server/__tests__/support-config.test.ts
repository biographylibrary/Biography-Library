import { describe, expect, it } from 'vitest';
import { normalizeSwissIban, resolveSupportConfig } from '@/lib/server/support-config';
import { fakeIban } from './helpers/fake-iban';

const IBAN = fakeIban();
const URL_OK = 'https://twint.invalid/quota';
const NOW = new Date('2027-01-15T12:00:00Z');
const env = (over: Record<string, string | undefined> = {}) => ({
  SUPPORT_PAGE_LIVE: 'true',
  SUPPORT_IBAN: IBAN,
  SUPPORT_TWINT_MEMBER_URL: URL_OK,
  SUPPORT_TWINT_FOUNDING_URL: URL_OK,
  SUPPORT_TWINT_DONATION_URL: URL_OK,
  ...over,
});
const resolve = (over: Record<string, string | undefined> = {}, now = NOW) => resolveSupportConfig(env(over), now);

describe('interruttore della pagina «Sostienici»', () => {
  it.each([undefined, '', 'false', '1', 'TRUE', 'sì'])('spenta con SUPPORT_PAGE_LIVE = %s', (value) => {
    expect(resolve({ SUPPORT_PAGE_LIVE: value }).config).toBeNull();
  });

  it('accesa con IBAN valido, anche scritto a gruppi e in minuscolo', () => {
    const grouped = IBAN.toLowerCase().match(/.{1,4}/g)!.join(' ');
    expect(resolve({ SUPPORT_IBAN: grouped }).config).toMatchObject({ iban: IBAN, twint: { member: URL_OK } });
    expect(resolve().warnings).toEqual([]);
  });

  it('un IBAN mancante lascia il segnaposto e lo segnala', () => {
    const { config, warnings } = resolve({ SUPPORT_IBAN: undefined });
    expect(config).toBeNull();
    expect(warnings.join()).toContain('SUPPORT_PAGE_LIVE');
  });

  it('due cifre scambiate, un altro Paese o una lunghezza diversa non passano', () => {
    const wrongCheck = IBAN.slice(0, 2) + IBAN[3] + IBAN[2] + IBAN.slice(4);
    expect(wrongCheck).not.toBe(IBAN);
    for (const bad of [wrongCheck, IBAN.replace('CH', 'IT'), IBAN.slice(0, -1), `${IBAN}0`]) {
      expect(normalizeSwissIban(bad)).toBeNull();
      expect(resolve({ SUPPORT_IBAN: bad }).config).toBeNull();
    }
  });
});

describe('collegamenti TWINT e BIC', () => {
  it.each([undefined, 'http://twint.invalid/quota', 'javascript:alert(1)', 'twint'])(
    'con %s sparisce solo quel pulsante',
    (value) => {
      const { config } = resolve({ SUPPORT_TWINT_MEMBER_URL: value });
      expect(config).toMatchObject({ iban: IBAN, twint: { member: null, founding: URL_OK, donation: URL_OK } });
    }
  );

  it('un BIC non valido non compare', () => {
    expect(resolve({ SUPPORT_BIC: 'provchzz' }).config?.bic).toBe('PROVCHZZ');
    expect(resolve({ SUPPORT_BIC: '12' }).config?.bic).toBeNull();
  });

  it('gli avvisi nominano la variabile e mai il valore', () => {
    const { warnings } = resolve({
      SUPPORT_PAGE_LIVE: 'segreto-0',
      SUPPORT_IBAN: 'segreto-1',
      SUPPORT_BIC: 'segreto-2',
      SUPPORT_TWINT_MEMBER_URL: 'segreto-3',
    });
    expect(warnings).toHaveLength(4);
    expect(warnings.join()).not.toMatch(/segreto/i);
  });
});

describe('scheda «Prima ora»', () => {
  it('c’è il 31 dicembre 2027 alle 23:59 di Zurigo, non a mezzanotte', () => {
    expect(resolve({}, new Date('2027-12-31T23:59:59+01:00')).config?.showFounding).toBe(true);
    expect(resolve({}, new Date('2028-01-01T00:00:00+01:00')).config?.showFounding).toBe(false);
  });
});
