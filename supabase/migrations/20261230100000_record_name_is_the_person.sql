/*
  # Il nome nella scheda è quello della persona, non il titolo

  L'app copiava il titolo in `name_as_written` a ogni salvataggio: nelle autobiografie la scheda
  d'archivio diceva «La mia storia» invece di «Elena Rossi». Ora la colonna contiene solo il nome
  che l'autore ha scritto di sua mano; se è vuota, la scheda usa l'autore (autobiografia) o la
  persona ricordata (memorial). Qui si svuotano le copie del titolo.

  Da applicare DOPO la pubblicazione dell'app: quella vecchia le riscriverebbe.
  `updated_at` non cambia: nessuno ha toccato il proprio testo. Idempotente.
*/

ALTER TABLE public.biographies DISABLE TRIGGER biographies_updated_at;

UPDATE public.biographies
SET name_as_written = NULL
WHERE btrim(name_as_written) = btrim(title);

ALTER TABLE public.biographies ENABLE TRIGGER biographies_updated_at;
