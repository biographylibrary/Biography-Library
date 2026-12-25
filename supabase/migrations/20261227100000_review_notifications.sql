/*
  # Avvisi della revisione

  - `user_notifications.link`: percorso interno a cui porta la notifica (la biografia da
    rivedere, l'editor, la pagina pubblicata). Solo percorsi dell'app, mai indirizzi esterni.
  - `moderation_reports.reviewer_overdue_reminder_at`: ultimo promemoria dopo il 28° giorno.
    Prima i promemoria finivano lì e un caso dimenticato restava fermo in silenzio.
  - Le notifiche entrano in Realtime: l'app le ascoltava già, ma la tabella non era nella
    pubblicazione e comparivano solo ricaricando la pagina. Ognuno riceve solo le proprie,
    per la regola di lettura esistente.

  Colonne facoltative: l'app già pubblicata continua a funzionare. Idempotente.
*/

ALTER TABLE public.user_notifications ADD COLUMN IF NOT EXISTS link text;
ALTER TABLE public.user_notifications DROP CONSTRAINT IF EXISTS user_notifications_link_internal;
ALTER TABLE public.user_notifications ADD CONSTRAINT user_notifications_link_internal
  CHECK (link IS NULL OR (link ~ '^/[A-Za-z0-9]' AND length(link) <= 500));

ALTER TABLE public.moderation_reports
  ADD COLUMN IF NOT EXISTS reviewer_overdue_reminder_at timestamptz;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (
       SELECT 1 FROM pg_publication_tables
       WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'user_notifications'
     ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.user_notifications;
  END IF;
END $$;
