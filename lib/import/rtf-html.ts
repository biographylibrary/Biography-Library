/**
 * Tabelle degli elenchi di un RTF: rtf.js ne scrive i segni («•;») in testa al documento, come se
 * fossero parole dell'autore. Si tolgono prima di leggerlo.
 */
export function withoutRtfListTables(buffer: ArrayBuffer): ArrayBuffer {
  const bytes = new Uint8Array(buffer);
  // Un carattere per byte: l'RTF è ASCII e così le posizioni restano quelle dei byte.
  const source = Array.from({ length: Math.ceil(bytes.length / 8192) }, (_, i) =>
    String.fromCharCode(...bytes.subarray(i * 8192, (i + 1) * 8192))
  ).join('');
  const kept: string[] = [];
  let from = 0;
  for (const match of source.matchAll(/\{(?:\\\*)?\\(?:listtable|listoverridetable)\b/g)) {
    const start = match.index ?? 0;
    if (start < from) continue;
    let depth = 0;
    let end = start;
    for (; end < source.length; end += 1) {
      if (source[end] === '\\') end += 1;
      else if (source[end] === '{') depth += 1;
      else if (source[end] === '}' && (depth -= 1) === 0) break;
    }
    if (end >= source.length) break;
    kept.push(source.slice(from, start));
    from = end + 1;
  }
  if (!kept.length) return buffer;
  kept.push(source.slice(from));
  return Uint8Array.from(kept.join(''), (ch) => ch.charCodeAt(0)).buffer;
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Pezzi di testo di un paragrafo con la loro dimensione in punti. */
function sizedText(element: Element): Array<{ size: number; chars: number }> {
  return Array.from(element.querySelectorAll('span')).map((span) => ({
    size: Number.parseFloat((span as HTMLElement).style.fontSize) || 0,
    chars: (span.textContent ?? '').trim().length,
  }));
}

/**
 * rtf.js dà un `<div>` per paragrafo. L'RTF non dice quali sono i titoli: è un titolo un paragrafo
 * corto, senza punto in fondo e scritto tutto più grande del testo normale.
 */
export function rtfElementsToHtml(elements: HTMLElement[]): string {
  const weights = new Map<number, number>();
  for (const { size, chars } of elements.flatMap(sizedText)) {
    weights.set(size, (weights.get(size) ?? 0) + chars);
  }
  const normal = Array.from(weights).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0;

  return elements
    .map((element) => {
      const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim();
      const sizes = sizedText(element).filter(({ chars }) => chars > 0);
      const isHeading =
        normal > 0 &&
        sizes.length > 0 &&
        text.length <= 90 &&
        !/[.…]$/.test(text) &&
        sizes.every(({ size }) => size >= normal * 1.3);
      if (isHeading) return `<h1>${escapeHtml(text)}</h1>`;
      // Voce di un elenco numerato: macOS scrive il numero fra due tabulazioni, senza punto.
      const first = element.querySelector('span');
      const number = /^\t(\d+)\t$/.exec(first?.textContent ?? '')?.[1];
      if (first && number) first.textContent = `${number}. `;
      return element.outerHTML;
    })
    .join('');
}
