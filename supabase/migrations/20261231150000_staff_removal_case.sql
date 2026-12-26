-- Una biografia rimossa dallo staff ha sempre un caso con la decisione, anche quando nessuno
-- l'aveva segnalata: senza quella riga l'autore non poteva fare ricorso. L'origine «staff»
-- distingue questi casi dalle segnalazioni e dal controllo prima della pubblicazione.
--
-- Va applicata prima di pubblicare il codice che la usa. Si può rieseguire.

ALTER TABLE public.moderation_reports DROP CONSTRAINT IF EXISTS moderation_reports_origin_check;
ALTER TABLE public.moderation_reports ADD CONSTRAINT moderation_reports_origin_check
  CHECK (origin IS NULL OR origin = ANY (ARRAY['in_app'::text, 'email_channel'::text, 'screening'::text, 'staff'::text]));
