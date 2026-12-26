-- Registro dell'uso della IA: si vede perché una chiamata fallisce.
--
-- 1. Ogni tentativo fallito porta il motivo: stato HTTP e codice del fornitore, mai il testo
--    dell'autore. Finora una riga diceva solo che era andata male.
-- 2. La traduzione del parere della revisione ha uno scopo suo, invece di contare come controllo.
-- 3. Il riepilogo per l'amministrazione si calcola nel database: il browser riceve al massimo mille
--    righe per lettura, quindi i totali fatti lì erano parziali.
--
-- Va applicata prima di pubblicare il codice che la usa. Si può rieseguire.

ALTER TABLE public.ai_token_usage ADD COLUMN IF NOT EXISTS error_detail text;
COMMENT ON COLUMN public.ai_token_usage.error_detail IS
  'Perché il tentativo è fallito: stato HTTP e codice del fornitore. Mai testo dell''autore.';

ALTER TABLE public.ai_token_usage DROP CONSTRAINT IF EXISTS ai_token_usage_purpose_check;
ALTER TABLE public.ai_token_usage ADD CONSTRAINT ai_token_usage_purpose_check CHECK (purpose IN (
  'echo', 'grammar', 'preprint_check', 'screening', 'review_translation',
  'embedding', 'memory_compression', 'transcription', 'tts'
));

-- p_days NULL: da sempre. I giorni sono sempre gli ultimi 14, in UTC, anche quelli senza richieste.
CREATE OR REPLACE FUNCTION public.admin_ai_usage(p_days integer DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_since timestamptz := now() - make_interval(days => p_days);
  v_today date := (now() AT TIME ZONE 'UTC')::date;
BEGIN
  IF coalesce(public.get_my_role(), '') NOT IN ('admin', 'super_admin') THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  RETURN jsonb_build_object(
    'users', (
      SELECT count(DISTINCT u.user_id) FROM public.ai_token_usage u
       WHERE v_since IS NULL OR u.created_at >= v_since
    ),
    'by_model', (
      SELECT coalesce(jsonb_agg(to_jsonb(m) ORDER BY m.requests DESC, m.purpose, m.model), '[]'::jsonb)
        FROM (
          SELECT u.purpose, u.model,
                 count(*) AS requests,
                 count(*) FILTER (WHERE NOT u.ok) AS errors,
                 coalesce(sum(u.total_tokens), 0) AS tokens,
                 (array_agg(u.error_detail ORDER BY u.created_at DESC)
                   FILTER (WHERE u.error_detail IS NOT NULL))[1] AS last_error
            FROM public.ai_token_usage u
           WHERE v_since IS NULL OR u.created_at >= v_since
           GROUP BY u.purpose, u.model
        ) m
    ),
    'top_users', (
      SELECT coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.requests DESC, t.user_id), '[]'::jsonb)
        FROM (
          SELECT u.user_id, p.name, p.email, count(*) AS requests, max(u.created_at) AS last_used
            FROM public.ai_token_usage u
            LEFT JOIN public.profiles p ON p.id = u.user_id
           WHERE u.user_id IS NOT NULL AND (v_since IS NULL OR u.created_at >= v_since)
           GROUP BY u.user_id, p.name, p.email
           ORDER BY requests DESC, u.user_id
           LIMIT 10
        ) t
    ),
    'days', (
      SELECT jsonb_agg(to_jsonb(d) ORDER BY d.date DESC)
        FROM (
          SELECT g.day AS date, count(u.id) AS requests, count(DISTINCT u.user_id) AS users
            FROM (SELECT v_today - n AS day FROM generate_series(0, 13) n) g
            LEFT JOIN public.ai_token_usage u
              ON u.created_at >= g.day::timestamp AT TIME ZONE 'UTC'
             AND u.created_at < (g.day + 1)::timestamp AT TIME ZONE 'UTC'
           GROUP BY g.day
        ) d
    )
  );
END;
$$;
REVOKE ALL ON FUNCTION public.admin_ai_usage(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_ai_usage(integer) TO authenticated, service_role;
