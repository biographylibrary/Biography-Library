/*
  # Accettazione dei testi, regola dei 6 mesi, sostenitori, brani di voce

  - `legal_acceptances`: chi ha accettato quale versione dei testi, e quando.
  - `biographies.completion_due_at`: entro quando una biografia mai pubblicata va conclusa.
    Parte dall'accettazione dei testi che contengono la regola, o dalla creazione se la
    persona li ha già accettati. Alla scadenza il server mette la scheda in pausa con
    `is_frozen` e `frozen_reason = 'deadline'`: i blocchi sul testo esistono già. La
    visibilità non cambia mai da sola.
  - `profiles.supporter_since`: lo imposta lo staff; spegne l'invito a sostenere.
  - `voice_consents` e `voice_clips`: brani di voce conservati solo con consenso scritto.
    Scrive soltanto il server; i file stanno in un archivio privato.
  - `admin_active_users`: persone attive negli ultimi giorni, per il pannello dello staff.

  L'app già pubblicata non usa nulla di tutto questo. Idempotente. Da applicare prima del deploy.
*/

-- ── Accettazione dei testi ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.legal_acceptances (
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  version text NOT NULL CHECK (version ~ '^[0-9]{4}-[0-9]{2}(-[0-9]{2})?$'),
  accepted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, version)
);
ALTER TABLE public.legal_acceptances ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.legal_acceptances FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.legal_acceptances TO authenticated;
GRANT ALL ON public.legal_acceptances TO service_role;
DROP POLICY IF EXISTS "Acceptances: only the person" ON public.legal_acceptances;
CREATE POLICY "Acceptances: only the person" ON public.legal_acceptances
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

-- ── Regola dei 6 mesi ────────────────────────────────────────────────────────

ALTER TABLE public.biographies
  ADD COLUMN IF NOT EXISTS completion_due_at timestamptz,
  ADD COLUMN IF NOT EXISTS completion_extended_at timestamptz,
  ADD COLUMN IF NOT EXISTS completion_notices smallint;
COMMENT ON COLUMN public.biographies.completion_notices IS
  'Avvisi già inviati per la scadenza in corso: 1 a tre mesi, 2 a un mese, 3 alla scadenza.';

ALTER TABLE public.biographies DROP CONSTRAINT IF EXISTS biographies_frozen_reason_check;
ALTER TABLE public.biographies ADD CONSTRAINT biographies_frozen_reason_check
  CHECK (frozen_reason = ANY (ARRAY['death'::text, 'admin_action'::text, 'deadline'::text]));

CREATE INDEX IF NOT EXISTS idx_biographies_completion_due
  ON public.biographies (completion_due_at)
  WHERE completion_due_at IS NOT NULL AND published_at IS NULL;

CREATE OR REPLACE FUNCTION public.biographies_server_owned_columns()
RETURNS text[]
LANGUAGE sql
IMMUTABLE
SET search_path = ''
AS $$
  SELECT ARRAY[
    'id', 'user_id', 'created_at', 'schema_version',
    'ai_screening_status',
    'published_at', 'published_at_iso', 'published_um_year',
    'provisional_until', 'revised_at',
    'reviewed_by', 'reviewed_at',
    'final_pdf_approved_at', 'final_pdf_url', 'listing_cover_url',
    'export_txt_url', 'export_docx_url',
    'pdf_draft_iteration', 'pdf_draft_started_at', 'pdf_draft_reminder_sent_at',
    'draft_ai_feedback',
    'is_frozen', 'frozen_at', 'frozen_reason',
    'is_featured', 'featured_at', 'featured_by',
    'view_count',
    'chapters_count', 'last_chapter_published_at', 'next_chapter_available_at',
    'chapter_available_email_sent_at',
    'is_pioneer', 'um_id',
    'translation_of',
    'original_version_at',
    'completion_due_at', 'completion_extended_at', 'completion_notices'
  ]::text[];
$$;

-- Dopo la guardia a00_, che riguarda solo ciò che scrive il browser.
CREATE OR REPLACE FUNCTION public.biographies_set_completion_due()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.translation_of IS NULL AND NEW.completion_due_at IS NULL
     AND EXISTS (SELECT 1 FROM public.legal_acceptances a WHERE a.user_id = NEW.user_id) THEN
    NEW.completion_due_at := now() + interval '6 months';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.biographies_set_completion_due() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_biographies_set_completion_due ON public.biographies;
CREATE TRIGGER trg_biographies_set_completion_due BEFORE INSERT ON public.biographies
  FOR EACH ROW EXECUTE FUNCTION public.biographies_set_completion_due();

-- Registra l'accettazione e, la prima volta, fa partire i 6 mesi delle biografie esistenti.
CREATE OR REPLACE FUNCTION public.record_legal_acceptance(p_user_id uuid, p_version text)
RETURNS void
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.legal_acceptances (user_id, version) VALUES (p_user_id, p_version)
  ON CONFLICT DO NOTHING;
  UPDATE public.biographies b
     SET completion_due_at = now() + interval '6 months'
   WHERE b.user_id = p_user_id
     AND b.completion_due_at IS NULL
     AND b.published_at IS NULL
     AND b.translation_of IS NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.record_legal_acceptance(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_legal_acceptance(uuid, text) TO service_role;

-- ── Sostenitori ──────────────────────────────────────────────────────────────

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS supporter_since timestamptz;

CREATE OR REPLACE FUNCTION public.profiles_server_owned_columns()
RETURNS text[]
LANGUAGE sql
IMMUTABLE
SET search_path = ''
AS $$
  SELECT ARRAY[
    'id', 'created_at',
    'role', 'account_status', 'waitlist_granted_at',
    'legal_declaration_accepted_at', 'legal_declaration_type', 'legal_declaration_version',
    'welcome_email_sent_at',
    'ai_features_enabled',
    'supporter_since'
  ]::text[];
$$;

-- ── Brani di voce ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.voice_consents (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  signed_name text NOT NULL CHECK (length(btrim(signed_name)) BETWEEN 3 AND 200),
  consent_text text NOT NULL,
  granted_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.voice_consents IS
  'Consenso scritto alla sola conservazione di brani di voce. Il ritiro cancella riga, brani e file.';

CREATE TABLE IF NOT EXISTS public.voice_clips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.voice_consents (user_id) ON DELETE CASCADE,
  storage_path text NOT NULL UNIQUE,
  seconds numeric(5, 1) NOT NULL CHECK (seconds > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_voice_clips_user ON public.voice_clips (user_id, created_at);

ALTER TABLE public.voice_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voice_clips ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.voice_consents, public.voice_clips FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.voice_consents, public.voice_clips TO service_role;

-- Nessuna regola su storage.objects per questo archivio: lo apre solo il server.
DO $$
BEGIN
  IF to_regclass('storage.buckets') IS NOT NULL THEN
    INSERT INTO storage.buckets (id, name, public) VALUES ('voice-clips', 'voice-clips', false)
    ON CONFLICT (id) DO UPDATE SET public = false;
  END IF;
END;
$$;

-- ── Persone attive ───────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.admin_active_users(p_days integer DEFAULT 30)
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF coalesce(public.get_my_role(), '') NOT IN ('admin', 'super_admin') THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;
  -- Con l'accesso lungo si entra di rado: conta anche il rinnovo della sessione.
  RETURN (
    SELECT count(*)::integer FROM auth.users u
     WHERE u.last_sign_in_at > now() - make_interval(days => p_days)
        OR EXISTS (
          SELECT 1 FROM auth.sessions s
           WHERE s.user_id = u.id AND s.updated_at > now() - make_interval(days => p_days)
        )
  );
END;
$$;
REVOKE ALL ON FUNCTION public.admin_active_users(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_active_users(integer) TO authenticated, service_role;
