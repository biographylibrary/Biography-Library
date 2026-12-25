/*
  # Rimettere online non è scrivere un capitolo nuovo

  L'attesa di 365 giorni vale per un capitolo nuovo e la controlla già il server quando
  l'autore riapre la biografia (lib/server/biography-reopen.ts). Qui bloccava anche le
  biografie che lo staff aveva sospeso o rimandato e poi approvato: il ruolo si leggeva
  dalla sessione, che per il ruolo di servizio non c'è.

  Dentro l'attesa nessun autore può avere riaperto la biografia: tornare `published` è
  quindi una ripubblicazione. Non si blocca, non conta come capitolo e non fa ripartire
  il conto dei giorni.

  Il contatore delle letture non deve cambiare la data dell'ultima modifica.
  Idempotente.
*/

CREATE OR REPLACE FUNCTION public.handle_biography_published()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $$
BEGIN
  IF NEW.translation_of IS NOT NULL THEN
    RETURN NEW;
  END IF;

  IF NEW.status = 'published' AND OLD.status IS DISTINCT FROM 'published' THEN
    IF COALESCE(OLD.chapters_count, 0) > 0
       AND OLD.next_chapter_available_at IS NOT NULL
       AND now() < OLD.next_chapter_available_at THEN
      RETURN NEW;
    END IF;
    NEW.last_chapter_published_at := now();
    NEW.chapters_count := COALESCE(OLD.chapters_count, 0) + 1;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS biographies_updated_at ON public.biographies;
CREATE TRIGGER biographies_updated_at
  BEFORE UPDATE ON public.biographies
  FOR EACH ROW
  WHEN (OLD.view_count IS NOT DISTINCT FROM NEW.view_count)
  EXECUTE FUNCTION public.update_updated_at();
