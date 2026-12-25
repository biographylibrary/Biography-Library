/** Passaggio segnalato come lo salva il filtro (`level`) o come lo salvavano i casi più vecchi (`severity`). */
export interface StoredPassage {
  text?: string | null;
  section_key?: string | null;
  reason?: string | null;
  level?: number | string | null;
  severity?: number | string | null;
  /** Foto segnalata (riga di `biography_media`). */
  media_id?: string | null;
}

/** Gravità da 1 a 3. Senza un valore leggibile vale 3: nel dubbio va guardato per primo. */
export function passageSeverity(p: StoredPassage): 1 | 2 | 3 {
  const n = Math.round(Number(p.level ?? p.severity ?? NaN));
  return n === 1 || n === 2 ? n : 3;
}

/** Prima i più gravi. Lettura e traduzione usano lo stesso ordine, perché si abbinano per posizione. */
export function sortPassages(passages: unknown): StoredPassage[] {
  return Array.isArray(passages)
    ? [...(passages as StoredPassage[])].sort((a, b) => passageSeverity(b) - passageSeverity(a))
    : [];
}

export interface TextRange {
  start: number;
  end: number;
  /** Posizione del passaggio nell'elenco ricevuto. */
  passage: number;
}

/** Lettere e cifre in minuscolo, con la posizione di ciascuna nel testo originale. */
function skeleton(text: string): { chars: string; at: number[] } {
  let chars = '';
  const at: number[] = [];
  for (let i = 0; i < text.length; i += 1) {
    if (!/[\p{L}\p{N}]/u.test(text[i])) continue;
    const lower = text[i].toLowerCase();
    // Una lettera può diventare più caratteri («İ»): tutti puntano alla stessa posizione.
    for (let k = 0; k < lower.length; k += 1) {
      chars += lower[k];
      at.push(i);
    }
  }
  return { chars, at };
}

/** Sotto questa misura una «citazione» si troverebbe ovunque. */
const MIN_CHARS = 6;

/**
 * Trova i passaggi nel testo ignorando spazi, virgolette, punteggiatura e maiuscole, perché
 * il modello non le ricopia sempre uguali. Gli intervalli non si sovrappongono.
 */
export function findPassages(text: string, passages: ReadonlyArray<{ text?: string | null }>): TextRange[] {
  const hay = skeleton(text);
  const found: TextRange[] = [];
  passages.forEach((p, passage) => {
    const needle = skeleton(p.text ?? '').chars;
    if (needle.length < MIN_CHARS) return;
    let from = hay.chars.indexOf(needle);
    while (from !== -1) {
      found.push({ start: hay.at[from], end: hay.at[from + needle.length - 1] + 1, passage });
      from = hay.chars.indexOf(needle, from + needle.length);
    }
  });
  found.sort((a, b) => a.start - b.start || b.end - a.end);
  const out: TextRange[] = [];
  for (const r of found) {
    const last = out[out.length - 1];
    if (last && r.start < last.end) {
      if (r.end > last.end) out.push({ ...r, start: last.end });
      continue;
    }
    out.push(r);
  }
  return out;
}

/** Paragrafi di un blocco, con la loro posizione: gli stessi per la lettura e per la traduzione. */
export function splitParagraphs(text: string): Array<{ start: number; end: number }> {
  const out: Array<{ start: number; end: number }> = [];
  let from = 0;
  for (const match of Array.from(text.matchAll(/\n{2,}/g))) {
    out.push({ start: from, end: match.index ?? from });
    from = (match.index ?? from) + match[0].length;
  }
  out.push({ start: from, end: text.length });
  return out;
}

/** «photo:3» → «Foto 3», «photo:cover» → copertina. Ogni altra chiave: `null`. */
export function photoLabel(key: string | null | undefined, words: { photo: string; cover: string }): string | null {
  if (!key?.startsWith('photo:')) return null;
  const which = key.slice('photo:'.length);
  return which === 'cover' ? words.cover : `${words.photo} ${which}`;
}

export interface ReviewBlock {
  key: string;
  text: string;
}

/** Divide il testo esaminato nei blocchi `[SECTION: nome]` che il filtro ha letto. */
export function splitReviewBlocks(text: string): ReviewBlock[] {
  const parts = text.split(/^\[SECTION: ([^\]\n]+)\]$/m);
  const blocks: ReviewBlock[] = [];
  if (parts[0].trim()) blocks.push({ key: 'freeflow', text: parts[0].trim() });
  for (let i = 1; i < parts.length; i += 2) {
    const body = (parts[i + 1] ?? '').trim();
    if (body) blocks.push({ key: parts[i].trim(), text: body });
  }
  return blocks;
}
