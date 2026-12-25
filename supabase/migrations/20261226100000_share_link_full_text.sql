/*
  # Link per i familiari: anche il testo del foglio unico

  La funzione restituiva solo i capitoli della vecchia modalità a sezioni: per le
  biografie di oggi chi apriva il link vedeva titolo e autore, senza il racconto.

  Torna anche il controllo sull'account sospeso, perso nella versione di giugno, e
  resta chiuso il link di una biografia sospesa o rimossa: la stessa regola di
  lib/server/biography-view-access.ts.

  Le colonne si aggiungono in fondo, quindi l'app già pubblicata continua a funzionare.
  Idempotente.
*/

DROP FUNCTION IF EXISTS public.get_biography_by_share_token(uuid, text);

CREATE FUNCTION public.get_biography_by_share_token(
  p_biography_id uuid,
  p_token        text
)
RETURNS TABLE (
  id                  uuid,
  title               text,
  author_name         text,
  subject_name        text,
  biography_type      text,
  content             jsonb,
  visibility          text,
  status              text,
  share_token         text,
  created_at          timestamptz,
  published_at        timestamptz,
  is_frozen           boolean,
  frozen_at           timestamptz,
  listing_cover_url   text,
  section_name        text,
  section_created_at  timestamptz,
  biography_mode      text,
  content_freeflow    text,
  record_language_tag text,
  record_script       text,
  record_direction    text,
  translation_of      uuid,
  final_pdf_url       text,
  is_pioneer          boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT
    b.id,
    b.title,
    b.author_name,
    b.subject_name,
    b.biography_type::text,
    b.content,
    b.visibility,
    b.status,
    b.share_token,
    b.created_at,
    b.published_at,
    b.is_frozen,
    b.frozen_at,
    b.listing_cover_url,
    s.section_name,
    s.created_at,
    b.biography_mode::text,
    b.content_freeflow,
    b.record_language_tag,
    b.record_script,
    b.record_direction,
    b.translation_of,
    b.final_pdf_url,
    b.is_pioneer
  FROM public.biographies b
  JOIN public.profiles p ON p.id = b.user_id AND p.account_status = 'active'
  LEFT JOIN public.biography_sections s ON s.biography_id = b.id
  WHERE b.id = p_biography_id
    AND b.visibility = 'link-only'
    AND b.share_token IS NOT NULL
    AND b.share_token = p_token
    AND b.status NOT IN (
      'revision_requested', 'revision_pending_review', 'revision_overdue',
      'suspended_pending_verification', 'removed'
    )
  ORDER BY s.created_at ASC NULLS LAST;
$$;

REVOKE ALL ON FUNCTION public.get_biography_by_share_token(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_biography_by_share_token(uuid, text) TO anon, authenticated, service_role;

/*
  Nella versione finale l'app mostra e stampa `final_version`: una correzione arrivata da
  «Racconta» deve valere anche lì, altrimenti il libro uscirebbe con il testo vecchio.
*/
CREATE OR REPLACE FUNCTION public.biographies_final_text_follows_sheet()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $$
BEGIN
  IF NEW.stories_rev IS DISTINCT FROM OLD.stories_rev
     AND NEW.status IN ('final_version', 'pdf_draft')
     AND NEW.final_version IS NOT DISTINCT FROM OLD.final_version THEN
    NEW.final_version := NEW.content_freeflow;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.biographies_final_text_follows_sheet() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS a02_final_text_follows_sheet ON public.biographies;
CREATE TRIGGER a02_final_text_follows_sheet
  BEFORE UPDATE OF stories_rev ON public.biographies
  FOR EACH ROW EXECUTE FUNCTION public.biographies_final_text_follows_sheet();
