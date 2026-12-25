/**
 * La parola che chiediamo di scrivere prima di un'eliminazione cambia con la
 * lingua: va confrontata con quella mostrata, mai con una fissa. Le tastiere
 * dei telefoni aggiungono spazi e maiuscole a modo loro, quindi non contano.
 */
export function matchesConfirmWord(typed: string, word: string): boolean {
  const clean = (value: string) => value.normalize('NFC').trim().replace(/\s+/g, ' ').toUpperCase();
  return clean(typed) === clean(word);
}
