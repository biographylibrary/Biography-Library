/**
 * `\b` di JavaScript non conosce le lettere accentate: «sì» non finiva mai «a fine parola» e non
 * veniva riconosciuto come risposta affermativa. Qui il confine di parola vale per tutte le lettere.
 */
const LETTER_BEFORE = '(?<![\\p{L}\\p{N}_])';
const LETTER_AFTER = '(?![\\p{L}\\p{N}_])';
export function unicodeWordBoundaries(re: RegExp): RegExp {
  const source = re.source.replace(/\\b/g, (_m, offset: number, whole: string) => {
    const next = whole[offset + 2];
    return next !== undefined && (next === '(' || /[\p{L}\p{N}]/u.test(next)) ? LETTER_BEFORE : LETTER_AFTER;
  });
  return new RegExp(source, 'iu');
}

/**
 * Vale come conferma (o rinvio) solo una risposta fatta per intero di queste parole. Cercarne una
 * qualsiasi non basta: «Certo, sono nato a Bellinzona» e «Dopo la guerra siamo tornati» sono racconti,
 * e scambiarli per una risposta li farebbe sparire.
 */
const AFFIRMATIVE_WORDS = [
  'sì', 'si', 'ok', 'okay', 'va bene', 'certo', 'certamente', "d'accordo", 'perfetto', 'procedi', 'confermo', 'volentieri',
  'inserisci', 'inseriscilo', 'inseriscila', 'inserire', 'aggiungi', 'aggiungilo', 'aggiungila', 'metti', 'mettilo', 'mettila',
  'copia', 'copialo', 'copiala',
  'yes', 'yeah', 'yep', 'sure', 'insert', 'add', 'copy', 'confirm', 'go ahead', 'please',
  'oui', "d'accord", 'bien sûr', 'insère', 'insérer', 'ajoute', 'confirme', 'vas-y',
  'ja', 'gerne', 'einverstanden', 'einfügen', 'einfuegen', 'hinzufügen', 'bestätigen', 'füge',
];
const DISMISSIVE_WORDS = [
  'non ora', 'più tardi', 'dopo', 'rimanda', 'not now', 'later', 'pas maintenant', 'plus tard', 'nicht jetzt', 'später',
];
/** Parole di contorno: da sole non dicono né sì né no. */
const FILLER_WORDS = [
  'pure', 'grazie', 'prego', 'per favore', 'tutto', 'così', 'adesso', 'ora', 'subito', 'magari', 'lo', 'la', 'il', 'nel', 'nella', 'in',
  'fondo', 'testo', 'bozza', 'libro', 'foglio', 'capitolo', 'biografia', 'questo', 'questa',
  'it', 'the', 'this', 'that', 'to', 'my', 'text', 'draft', 'book', 'chapter', 'biography', 'thanks', 'thank you', 'now', 'maybe',
  'merci', "s'il te plaît", "s'il vous plaît", 'le', 'ce', 'cela', 'ça', 'dans', 'texte', 'livre', 'chapitre', 'maintenant',
  'danke', 'bitte', 'es', 'das', 'den', 'dem', 'diesen', 'buch', 'kapitel', 'jetzt', 'ein', 'hinzu',
];

const alternatives = (words: string[]) =>
  [...words]
    .sort((x, y) => y.length - x.length)
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');

/** La risposta è fatta solo di `words` e di contorno, con almeno una di `words`. */
function madeOf(words: string[]): (text: string) => boolean {
  const own = new RegExp(`(?:^| )(?:${alternatives(words)})(?= |$)`, 'u');
  const whole = new RegExp(`^(?:(?:${alternatives([...words, ...FILLER_WORDS])})(?: |$))+$`, 'u');
  return (text) => own.test(text) && whole.test(text);
}

const isAffirmative = madeOf(AFFIRMATIVE_WORDS);
const isDismissive = madeOf(DISMISSIVE_WORDS);

function normalize(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/[^\p{L}\p{N}' -]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isAffirmativeDraftReply(text: string): boolean {
  const normalized = normalize(text);
  return !isDismissive(normalized) && isAffirmative(normalized);
}

export function isDismissiveDraftReply(text: string): boolean {
  return isDismissive(normalize(text));
}
