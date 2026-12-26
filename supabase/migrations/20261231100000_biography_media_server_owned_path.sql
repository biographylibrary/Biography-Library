/*
  Le righe delle foto le crea solo il server (POST /api/biography/[id]/media).

  Prima un autore poteva scrivere dal browser qualunque indirizzo in `file_url`, e il server lo
  firmava, lo scaricava o lo cancellava con la chiave di servizio. Il codice ora controlla che il
  file stia nella cartella della biografia; qui si toglie anche la possibilità di scriverlo.

  Dal browser restano possibili le tre modifiche che l'editor fa davvero (didascalia, impaginazione,
  ordine) e l'eliminazione, sempre sulle proprie righe grazie alle regole già presenti.
*/
REVOKE INSERT, UPDATE ON public.biography_media FROM anon, authenticated;
GRANT UPDATE (caption, layout, display_order) ON public.biography_media TO authenticated;
