/*
  # Permessi, regole di accesso e piccole correzioni del database

  Nessun dato viene eliminato. Ogni permesso tolto qui non è usato dal browser, né dalla versione
  dell'app già pubblicata né da quella nuova: quelle scritture le fa il server con la sua chiave.

  1. Avviso «nuovo capitolo»: il segno di email inviata si azzera a ogni capitolo pubblicato.
  2. Indirizzo leggibile: una biografia nata senza titolo lo riceve alla pubblicazione.
  3. Righe legate a biografie altrui: non si possono più scrivere.
  4. Tabelle che scrive solo il server: niente inserimenti dal browser.
  5. `profiles.email` segue l'indirizzo di accesso e non si modifica dal browser.
  6. Funzioni con privilegi elevati: restano aperte solo quelle che servono.
  7. Permessi di tabella: gli anonimi non scrivono nulla, anche nelle tabelle future.
  8. Percorso di ricerca, regole valutate una volta sola per interrogazione, indici.

  Idempotente.
*/

-- ── 1. Avviso «nuovo capitolo» ───────────────────────────────────────────────

-- I trigger BEFORE partono in ordine alfabetico: questo deve seguire
-- trg_set_next_chapter_available_at, che scrive la data da cui dipende. Da qui «zz».
DROP TRIGGER IF EXISTS trg_reset_biography_engagement_email_flags ON public.biographies;
DROP TRIGGER IF EXISTS trg_zz_reset_biography_engagement_email_flags ON public.biographies;
CREATE TRIGGER trg_zz_reset_biography_engagement_email_flags
  BEFORE UPDATE ON public.biographies
  FOR EACH ROW EXECUTE FUNCTION public.reset_biography_engagement_email_flags();

-- Chi ha già pubblicato un altro capitolo dopo l'avviso. `updated_at` non cambia: nessuno ha toccato il testo.
ALTER TABLE public.biographies DISABLE TRIGGER biographies_updated_at;
UPDATE public.biographies
   SET chapter_available_email_sent_at = NULL
 WHERE chapter_available_email_sent_at < last_chapter_published_at;
ALTER TABLE public.biographies ENABLE TRIGGER biographies_updated_at;

-- ── 2. Indirizzo leggibile ───────────────────────────────────────────────────

-- Alla creazione ci pensa trg_set_biography_slug, ma solo se il titolo c'è già. Gli indirizzi esistenti non cambiano.
DROP TRIGGER IF EXISTS trg_set_biography_slug_on_publish ON public.biographies;
CREATE TRIGGER trg_set_biography_slug_on_publish
  BEFORE UPDATE ON public.biographies
  FOR EACH ROW
  WHEN (NEW.status = 'published' AND OLD.status IS DISTINCT FROM 'published' AND NEW.slug IS NULL)
  EXECUTE FUNCTION public.set_biography_slug();

-- ── 3. Righe legate a una biografia: solo alla propria ───────────────────────

ALTER POLICY "Users can insert own section completions" ON public.section_completions
  WITH CHECK (user_id = (SELECT auth.uid()) AND EXISTS (
    SELECT 1 FROM public.biographies b WHERE b.id = biography_id AND b.user_id = (SELECT auth.uid())));
ALTER POLICY "Users can update own section completions" ON public.section_completions
  WITH CHECK (user_id = (SELECT auth.uid()) AND EXISTS (
    SELECT 1 FROM public.biographies b WHERE b.id = biography_id AND b.user_id = (SELECT auth.uid())));

ALTER POLICY "Users can insert own narrative structures" ON public.narrative_structures
  WITH CHECK (user_id = (SELECT auth.uid()) AND EXISTS (
    SELECT 1 FROM public.biographies b WHERE b.id = biography_id AND b.user_id = (SELECT auth.uid())));
ALTER POLICY "Users can update own narrative structures" ON public.narrative_structures
  WITH CHECK (user_id = (SELECT auth.uid()) AND EXISTS (
    SELECT 1 FROM public.biographies b WHERE b.id = biography_id AND b.user_id = (SELECT auth.uid())));

ALTER POLICY "Users can insert own checkpoints" ON public.conversation_checkpoints
  WITH CHECK (user_id = (SELECT auth.uid()) AND EXISTS (
    SELECT 1 FROM public.biographies b WHERE b.id = biography_id AND b.user_id = (SELECT auth.uid())));
ALTER POLICY "Users can update own checkpoints" ON public.conversation_checkpoints
  WITH CHECK (user_id = (SELECT auth.uid()) AND EXISTS (
    SELECT 1 FROM public.biographies b WHERE b.id = biography_id AND b.user_id = (SELECT auth.uid())));

ALTER POLICY "Users can insert own book structure" ON public.biography_book_structure
  WITH CHECK (user_id = (SELECT auth.uid()) AND EXISTS (
    SELECT 1 FROM public.biographies b WHERE b.id = biography_id AND b.user_id = (SELECT auth.uid())));
ALTER POLICY "Users can update own book structure" ON public.biography_book_structure
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()) AND EXISTS (
    SELECT 1 FROM public.biographies b WHERE b.id = biography_id AND b.user_id = (SELECT auth.uid())));

-- ── 4. Tabelle che scrive solo il server ─────────────────────────────────────

-- Leggere, segnare come lette ed eliminare le proprie notifiche resta possibile.
DROP POLICY IF EXISTS "Any authenticated user can send a message" ON public.moderation_messages;
DROP POLICY IF EXISTS "Users can insert own notifications" ON public.user_notifications;
DROP POLICY IF EXISTS "Users can insert own rate limit records" ON public.ai_rate_limits;
DROP POLICY IF EXISTS "Super admins can insert role change log" ON public.role_change_log;
REVOKE INSERT ON public.moderation_messages, public.user_notifications, public.ai_rate_limits, public.role_change_log
  FROM anon, authenticated;

-- ── 5. Indirizzo email del profilo ───────────────────────────────────────────

-- Le email di servizio partono da `profiles.email`: deve essere quello verificato all'accesso.
CREATE OR REPLACE FUNCTION public.profiles_server_owned_columns()
RETURNS text[]
LANGUAGE sql
IMMUTABLE
SET search_path = ''
AS $$
  SELECT ARRAY[
    'id', 'created_at', 'email',
    'role', 'account_status', 'waitlist_granted_at',
    'legal_declaration_accepted_at', 'legal_declaration_type', 'legal_declaration_version',
    'welcome_email_sent_at',
    'ai_features_enabled',
    'supporter_since'
  ]::text[];
$$;

CREATE OR REPLACE FUNCTION public.sync_profile_email()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.profiles SET email = NEW.email WHERE id = NEW.id;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.sync_profile_email() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_email_changed ON auth.users;
CREATE TRIGGER on_auth_user_email_changed
  AFTER UPDATE OF email ON auth.users
  FOR EACH ROW
  WHEN (NEW.email IS NOT NULL AND OLD.email IS DISTINCT FROM NEW.email)
  EXECUTE FUNCTION public.sync_profile_email();

-- ── 6. Funzioni con privilegi elevati ────────────────────────────────────────

-- Agli anonimi restano biography_public_read_allowed (regole pubbliche),
-- get_biography_by_share_token e increment_view_count.
REVOKE EXECUTE ON FUNCTION
  public.delete_user_account(), public.get_my_role(), public.get_my_account_status()
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION
  public.delete_user_account(), public.get_my_role(), public.get_my_account_status()
  TO authenticated, service_role;

-- Nessuno le chiama dall'app. generate_biography_slug serve al trigger, che gira come proprietario.
REVOKE EXECUTE ON FUNCTION
  public.generate_biography_slug(text), public.increment_biography_chapters(uuid),
  public.profile_account_is_active(uuid),
  public.regenerate_share_token(uuid), public.revoke_share_token(uuid)
  FROM PUBLIC, anon, authenticated;

-- Chiuse dalle migrazioni d'origine, ma l'istantanea non toglie i permessi che su un progetto
-- Supabase nuovo ogni funzione riceve alla nascita: una ricostruzione le riaprirebbe.
REVOKE EXECUTE ON FUNCTION
  public.ai_author_token_usage(uuid, timestamptz, text[]),
  public.check_and_record_submit_attempt(uuid, integer, integer, text)
  FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION
  public.author_text_writable_statuses(), public.biographies_author_text_columns(),
  public.biographies_insert_defaults(), public.biographies_server_owned_columns(),
  public.profiles_insert_defaults(), public.profiles_server_owned_columns()
  FROM PUBLIC, anon;

-- ── 7. Permessi di tabella ───────────────────────────────────────────────────

-- Le regole di accesso già rifiutano queste scritture: qui si toglie anche il permesso.
-- La lettura non si tocca: su `biographies` gli anonimi la hanno colonna per colonna.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN
  ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE TRUNCATE, REFERENCES, TRIGGER, MAINTAIN
  ON ALL TABLES IN SCHEMA public FROM authenticated;

-- Vale per le tabelle create da `postgres`, cioè dalle migrazioni. Quelle create da
-- `supabase_admin` (schermate del pannello) seguono i suoi predefiniti, non modificabili da qui.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE TRUNCATE, REFERENCES, TRIGGER, MAINTAIN ON TABLES FROM authenticated;

-- ── 8. Rifiniture segnalate dagli avvisi del database ────────────────────────

-- I corpi usano solo funzioni di pg_catalog.
ALTER FUNCTION public.reset_biography_engagement_email_flags() SET search_path = '';
ALTER FUNCTION public.biographies_um_id_immutable() SET search_path = '';
ALTER FUNCTION public.biographies_sync_published_um() SET search_path = '';
ALTER FUNCTION public.biographies_require_rights_for_public() SET search_path = '';

-- (SELECT auth.uid()) si calcola una volta per interrogazione, auth.uid() una volta per riga.
ALTER POLICY "Staff can insert own actions" ON public.admin_action_log
  WITH CHECK (performed_by = (SELECT auth.uid()) AND EXISTS (
    SELECT 1 FROM public.profiles
     WHERE profiles.id = (SELECT auth.uid()) AND profiles.role IN ('reviewer', 'admin', 'super_admin')));
ALTER POLICY "Staff can read action log" ON public.admin_action_log
  USING (EXISTS (
    SELECT 1 FROM public.profiles
     WHERE profiles.id = (SELECT auth.uid()) AND profiles.role IN ('reviewer', 'admin', 'super_admin')));
ALTER POLICY "Staff can read all ai_rate_limits" ON public.ai_rate_limits
  USING (EXISTS (
    SELECT 1 FROM public.profiles
     WHERE profiles.id = (SELECT auth.uid()) AND profiles.role IN ('reviewer', 'admin', 'super_admin')));
ALTER POLICY "Users can select own book structure" ON public.biography_book_structure
  USING (user_id = (SELECT auth.uid()));
ALTER POLICY "Users can delete own book structure" ON public.biography_book_structure
  USING (user_id = (SELECT auth.uid()));
ALTER POLICY "Users can view own notifications" ON public.user_notifications
  USING (user_id = (SELECT auth.uid()));
ALTER POLICY "Users can update own notifications" ON public.user_notifications
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));
ALTER POLICY "Users can delete own notifications" ON public.user_notifications
  USING (user_id = (SELECT auth.uid()));
ALTER POLICY "Stories: only the author" ON public.biography_stories
  USING (EXISTS (
    SELECT 1 FROM public.biographies b WHERE b.id = biography_id AND b.user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.biographies b WHERE b.id = biography_id AND b.user_id = (SELECT auth.uid())));

-- Chiavi esterne percorse quando si elimina un account, una biografia o una foto.
CREATE INDEX IF NOT EXISTS ai_token_usage_biography_id_idx ON public.ai_token_usage (biography_id);
CREATE INDEX IF NOT EXISTS biography_edition_captions_media_id_idx ON public.biography_edition_captions (media_id);
CREATE INDEX IF NOT EXISTS section_completions_user_id_idx ON public.section_completions (user_id);
CREATE INDEX IF NOT EXISTS biography_book_structure_user_id_idx ON public.biography_book_structure (user_id);
