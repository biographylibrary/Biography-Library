/**
 * File definitivi di una biografia pubblicata. Le colonne `*_url` dicono solo che il file esiste:
 * chi legge passa sempre dalla rotta, che controlla l'accesso come la pagina di lettura.
 */
export const BIOGRAPHY_FILES = {
  pdf: { column: 'final_pdf_url', name: 'final.pdf' },
  txt: { column: 'export_txt_url', name: 'biography.txt' },
  docx: { column: 'export_docx_url', name: 'biography.docx' },
  cover: { column: 'listing_cover_url', name: 'listing-cover.jpg' },
} as const;

export type BiographyFileKind = keyof typeof BIOGRAPHY_FILES;

export const EXPORTS_BUCKET = 'biography-exports';

/** Percorso nel contenitore: il prefisso ripetuto è storico. */
export function biographyFilePath(biographyId: string, kind: BiographyFileKind): string {
  return `${EXPORTS_BUCKET}/${biographyId}/${BIOGRAPHY_FILES[kind].name}`;
}

/** Indirizzo da usare nell'interfaccia, o null se il file non c'è. */
export function biographyFileHref(
  biographyId: string,
  kind: BiographyFileKind,
  storedUrl: string | null | undefined,
  shareToken?: string | null
): string | null {
  const url = storedUrl?.trim();
  if (!url) return null;
  // Le biografie dimostrative hanno copertine prese altrove.
  if (!url.includes(`/${EXPORTS_BUCKET}/`)) return url;
  const query = shareToken ? `?shareToken=${encodeURIComponent(shareToken)}` : '';
  return `/api/biography/${biographyId}/files/${kind}${query}`;
}

/**
 * Autore e staff su una biografia non pubblica: un semplice collegamento non porta la sessione,
 * quindi si chiede prima alla rotta l'indirizzo firmato di breve durata.
 */
export async function fetchBiographyFileUrl(href: string, accessToken: string): Promise<string | null> {
  if (!href.startsWith('/')) return href;
  const res = await fetch(`${href}${href.includes('?') ? '&' : '?'}format=json`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return null;
  const body = (await res.json().catch(() => null)) as { url?: string } | null;
  return body?.url ?? null;
}
