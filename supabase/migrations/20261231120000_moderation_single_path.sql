-- Decisioni dello staff da una strada sola: il server.
--
-- 1. Il registro dei casi lo legge solo lo staff. La riga di apertura ha come mittente chi ha
--    segnalato, e la regola di lettura la apriva all'autore della biografia: lo fermava soltanto
--    un'altra regola, quella di moderation_reports. Nessuna schermata la usava, quindi ora il divieto
--    è esplicito. Ciò che riguarda l'autore arriva da /api/moderation/author-status.
-- 2. Un messaggio del lavoro automatico non ha un mittente.
-- 3. Una segnalazione che torna aperta dopo la correzione dell'autore ha il suo mese per la decisione.
--
-- Va applicata prima di pubblicare il codice che la usa. Si può rieseguire.
--
-- Passo successivo, quando nessuno avrà più aperta la versione precedente dell'app: togliere le regole
-- "Staff can update reports" su moderation_reports e "Staff can insert own actions" su
-- admin_action_log, che servono solo alle scritture dal browser di quella versione.

DROP POLICY IF EXISTS "Internal messages visible to staff only" ON public.moderation_messages;
DROP POLICY IF EXISTS "Staff can read moderation messages" ON public.moderation_messages;
CREATE POLICY "Staff can read moderation messages" ON public.moderation_messages
  FOR SELECT TO authenticated
  USING ((SELECT public.get_my_role()) = ANY (ARRAY['reviewer'::text, 'admin'::text, 'super_admin'::text]));

UPDATE public.moderation_messages AS message
   SET is_internal = true
  FROM public.moderation_reports AS report
 WHERE report.id = message.report_id
   AND report.reporter_id = message.sender_id
   AND NOT message.is_internal;

ALTER TABLE public.moderation_messages ALTER COLUMN sender_id DROP NOT NULL;

ALTER TABLE public.moderation_reports ADD COLUMN IF NOT EXISTS reopened_at timestamptz;
COMMENT ON COLUMN public.moderation_reports.reopened_at IS
  'Quando la segnalazione è tornata aperta dopo la correzione dell''autore: il termine per decidere parte da qui.';
