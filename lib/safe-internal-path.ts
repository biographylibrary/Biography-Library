const BASE = 'https://base.invalid';

/**
 * Percorso interno preso da un indirizzo o da una notifica, oppure null. Non basta che cominci
 * con «/»: `//altro.example` e `/\altro.example` portano il browser su un altro sito.
 */
export function safeInternalPath(value: string | null | undefined): string | null {
  if (!value?.startsWith('/')) return null;
  try {
    const url = new URL(value, BASE);
    if (url.origin !== BASE) return null;
    const path = `${url.pathname}${url.search}${url.hash}`;
    // `/.//altro.example` resta sulla stessa origine, ma il percorso ripulito torna a cominciare con «//».
    return path.startsWith('//') ? null : path;
  } catch {
    return null;
  }
}
