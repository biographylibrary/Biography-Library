/** Firme di file che non sono testo, anche se il nome finisce in .txt: Word, RTF e PDF. */
const NOT_TEXT = /^(?:PK\u0003\u0004|\{\\rtf|%PDF-)/;

/**
 * Il testo di un file .txt. UTF-8 (o UTF-16, con o senza segno iniziale); se i byte non sono UTF-8
 * valido il file viene da un vecchio Blocco note, cioè Windows-1252. `null` se non è testo.
 */
export function decodeTextFile(buffer: ArrayBuffer): string | null {
  const bytes = new Uint8Array(buffer);
  const [a, b] = bytes;
  let text: string;
  if ((a === 0xff && b === 0xfe) || (a > 0 && b === 0)) {
    text = new TextDecoder('utf-16le').decode(bytes);
  } else if ((a === 0xfe && b === 0xff) || (a === 0 && b > 0)) {
    text = new TextDecoder('utf-16be').decode(bytes);
  } else {
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
      text = new TextDecoder('windows-1252').decode(bytes);
    }
  }
  return NOT_TEXT.test(text) || text.includes('\u0000') ? null : text;
}
