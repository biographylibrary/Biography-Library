/** Indirizzo della schermata semplice, senza intestazione né piè di pagina. */
export function tellPath(biographyId: string): string {
  return `/biography/${biographyId}/tell`;
}

export function isTellPage(pathname: string | null): boolean {
  return /^\/biography\/[^/]+\/tell\/?$/.test(pathname ?? '');
}
