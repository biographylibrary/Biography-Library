/** Divide un brano in frasi senza perdere un carattere: unite, ridanno il brano. */
const SENTENCE_END = /[.!?…]+[»”"')\]*_]*\s+(?=[\p{Lu}\p{N}«“„"'(*_>-])|\s*\n\s*/gu;

export function splitSentences(text: string): string[] {
  const out: string[] = [];
  let from = 0;
  for (const match of Array.from(text.matchAll(SENTENCE_END))) {
    const end = match.index! + match[0].length;
    if (text.slice(from, end).trim()) {
      out.push(text.slice(from, end));
      from = end;
    }
  }
  if (from < text.length) out.push(text.slice(from));
  return out;
}

/** Il brano con alcune frasi riscritte (indice da zero); una frase vuota è tolta. */
export function fillSentences(text: string, changed: Map<number, string>): string {
  let out = '';
  splitSentences(text).forEach((sentence, i) => {
    const next = changed.get(i);
    const gap = /\s*$/.exec(sentence)![0];
    if (next === undefined) out += sentence;
    else if (next) out += next + gap;
    else if (gap.includes('\n')) out = out.trimEnd() + gap;
  });
  return out.trim();
}
