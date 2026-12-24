/*
  # Racconti a voce (schermata «Racconta»)

  Ogni racconto approvato dall'autore sta in una riga propria ed entra nel suo
  capitolo nella stessa transazione. `biographies.stories_rev` cresce a ogni
  cambiamento fatto da «Racconta»: l'editor salva solo se il numero è quello che
  conosce, così una scheda aperta altrove non cancella un racconto appena arrivato.

  Le due funzioni NON sono SECURITY DEFINER: valgono le policy di `biographies` e
  il trigger a01_ che blocca il testo fuori dagli stati modificabili.
  Idempotente. Da applicare prima del deploy dell'app.
*/

ALTER TABLE public.biographies
  ADD COLUMN IF NOT EXISTS stories_rev integer NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.biography_stories (
  id uuid PRIMARY KEY,
  biography_id uuid NOT NULL REFERENCES public.biographies (id) ON DELETE CASCADE,
  question_key text,
  question text NOT NULL DEFAULT '',
  body text NOT NULL CHECK (length(btrim(body)) > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.biography_stories IS
  'Racconti a voce approvati dall''autore. question_key: domanda del percorso (lib/story/questions.ts).';

CREATE INDEX IF NOT EXISTS biography_stories_biography_id_idx
  ON public.biography_stories (biography_id, created_at);

ALTER TABLE public.biography_stories ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.biography_stories FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE, UPDATE (body) ON TABLE public.biography_stories TO authenticated;
GRANT ALL ON TABLE public.biography_stories TO service_role;

DROP POLICY IF EXISTS "Stories: only the author" ON public.biography_stories;
CREATE POLICY "Stories: only the author" ON public.biography_stories
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.biographies b WHERE b.id = biography_id AND b.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.biographies b WHERE b.id = biography_id AND b.user_id = auth.uid()
  ));

-- Restituisce il nuovo numero, o NULL se nel frattempo il foglio è cambiato: chi chiama rilegge e riprova.
CREATE OR REPLACE FUNCTION public.add_biography_story(
  p_id uuid,
  p_biography_id uuid,
  p_question_key text,
  p_question text,
  p_body text,
  p_previous_sheet text,
  p_next_sheet text
)
RETURNS integer
LANGUAGE plpgsql
SET search_path TO ''
AS $$
DECLARE
  rev integer;
BEGIN
  -- Stesso racconto inviato due volte (risposta persa per strada): non si raddoppia.
  IF EXISTS (SELECT 1 FROM public.biography_stories s WHERE s.id = p_id) THEN
    SELECT b.stories_rev INTO rev FROM public.biographies b WHERE b.id = p_biography_id;
    RETURN rev;
  END IF;

  UPDATE public.biographies b
     SET content_freeflow = p_next_sheet,
         biography_mode = 'freeflow',
         stories_rev = b.stories_rev + 1
   WHERE b.id = p_biography_id
     AND b.user_id = auth.uid()
     AND b.content_freeflow IS NOT DISTINCT FROM p_previous_sheet
  RETURNING b.stories_rev INTO rev;
  IF rev IS NULL THEN
    RETURN NULL;
  END IF;

  INSERT INTO public.biography_stories (id, biography_id, question_key, question, body)
  VALUES (p_id, p_biography_id, p_question_key, p_question, p_body);
  RETURN rev;
END;
$$;

-- Riscrive un pezzo del foglio. Con p_story_id cambia anche il racconto; con p_body nullo lo elimina.
CREATE OR REPLACE FUNCTION public.change_biography_text(
  p_biography_id uuid,
  p_story_id uuid,
  p_body text,
  p_previous_sheet text,
  p_next_sheet text
)
RETURNS integer
LANGUAGE plpgsql
SET search_path TO ''
AS $$
DECLARE
  rev integer;
BEGIN
  UPDATE public.biographies b
     SET content_freeflow = p_next_sheet,
         biography_mode = 'freeflow',
         stories_rev = b.stories_rev + 1
   WHERE b.id = p_biography_id
     AND b.user_id = auth.uid()
     AND b.content_freeflow IS NOT DISTINCT FROM p_previous_sheet
  RETURNING b.stories_rev INTO rev;
  IF rev IS NULL THEN
    RETURN NULL;
  END IF;

  IF p_body IS NULL THEN
    DELETE FROM public.biography_stories s WHERE s.id = p_story_id AND s.biography_id = p_biography_id;
  ELSE
    UPDATE public.biography_stories s SET body = p_body
     WHERE s.id = p_story_id AND s.biography_id = p_biography_id;
  END IF;
  RETURN rev;
END;
$$;

REVOKE ALL ON FUNCTION public.add_biography_story(uuid, uuid, text, text, text, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.change_biography_text(uuid, uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.add_biography_story(uuid, uuid, text, text, text, text, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.change_biography_text(uuid, uuid, text, text, text) TO authenticated, service_role;
