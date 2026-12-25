/**
 * Pagina «Sostienici»: interruttore e coordinate, letti dall'ambiente a ogni richiesta.
 *
 * I pagamenti avvengono fuori dall'app (TWINT ospitato da RaiseNow, oppure bonifico): qui non passa
 * denaro e non si salva nulla di chi sostiene. Finché l'interruttore è spento o l'IBAN non è valido
 * resta la pagina segnaposto, così un errore di battitura non pubblica coordinate sbagliate.
 */

/** La scheda «Prima ora» vale fino al 31 dicembre 2027 compreso, a Zurigo (in inverno UTC+1). */
const FOUNDING_ENDS_AT = Date.parse('2028-01-01T00:00:00+01:00');

export interface SupportConfig {
  /** Senza spazi, 21 caratteri. */
  iban: string;
  bic: string | null;
  twint: { member: string | null; founding: string | null; donation: string | null };
  showFounding: boolean;
}

type Env = Record<string, string | undefined>;

/** IBAN svizzero: CH, 2 cifre di controllo, 5 della banca, 12 del conto; resto 1 modulo 97. */
export function normalizeSwissIban(raw: string): string | null {
  const iban = raw.replace(/\s+/g, '').toUpperCase();
  if (!/^CH\d{7}[A-Z0-9]{12}$/.test(iban)) return null;
  let remainder = 0;
  for (const char of iban.slice(4) + iban.slice(0, 4)) {
    // Le lettere valgono due cifre: A = 10 … Z = 35.
    for (const digit of parseInt(char, 36).toString()) remainder = (remainder * 10 + Number(digit)) % 97;
  }
  return remainder === 1 ? iban : null;
}

function httpsUrl(raw: string): string | null {
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' ? url.toString() : null;
  } catch {
    return null;
  }
}

function bicCode(raw: string): string | null {
  const bic = raw.replace(/\s+/g, '').toUpperCase();
  return /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(bic) ? bic : null;
}

/** `config` è null quando va mostrata la pagina segnaposto. Gli avvisi nominano la variabile, mai il valore. */
export function resolveSupportConfig(env: Env, now: Date): { config: SupportConfig | null; warnings: string[] } {
  const warnings: string[] = [];
  const read = <T>(key: string, parse: (raw: string) => T | null, expected: string): T | null => {
    const raw = env[key]?.trim();
    if (!raw) return null;
    const value = parse(raw);
    if (value === null) warnings.push(`${key} ignorata: ${expected}`);
    return value;
  };

  const live =
    read('SUPPORT_PAGE_LIVE', (raw) => (raw === 'true' ? true : raw === 'false' ? false : null), 'sono ammessi solo "true" e "false"') ?? false;
  const iban = read('SUPPORT_IBAN', normalizeSwissIban, 'non è un IBAN svizzero valido');
  const bic = read('SUPPORT_BIC', bicCode, 'non è un BIC valido');
  const twint = {
    member: read('SUPPORT_TWINT_MEMBER_URL', httpsUrl, 'non è un indirizzo https valido'),
    founding: read('SUPPORT_TWINT_FOUNDING_URL', httpsUrl, 'non è un indirizzo https valido'),
    donation: read('SUPPORT_TWINT_DONATION_URL', httpsUrl, 'non è un indirizzo https valido'),
  };

  if (live && !iban) warnings.push('SUPPORT_PAGE_LIVE è accesa ma manca un IBAN valido: resta la pagina segnaposto');
  if (!live || !iban) return { config: null, warnings };
  return { config: { iban, bic, twint, showFounding: now.getTime() < FOUNDING_ENDS_AT }, warnings };
}

const alreadyWarned = new Set<string>();

/** Legge l'ambiente adesso. Ogni avviso va nei registri una volta per avvio, non a ogni visita. */
export function readSupportConfig(): SupportConfig | null {
  const { config, warnings } = resolveSupportConfig(
    {
      SUPPORT_PAGE_LIVE: process.env.SUPPORT_PAGE_LIVE,
      SUPPORT_IBAN: process.env.SUPPORT_IBAN,
      SUPPORT_BIC: process.env.SUPPORT_BIC,
      SUPPORT_TWINT_MEMBER_URL: process.env.SUPPORT_TWINT_MEMBER_URL,
      SUPPORT_TWINT_FOUNDING_URL: process.env.SUPPORT_TWINT_FOUNDING_URL,
      SUPPORT_TWINT_DONATION_URL: process.env.SUPPORT_TWINT_DONATION_URL,
    },
    new Date()
  );
  for (const warning of warnings) {
    if (alreadyWarned.has(warning)) continue;
    alreadyWarned.add(warning);
    console.warn(`[support] ${warning}`);
  }
  return config;
}
