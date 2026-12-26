/*
  # Eliminare l'account di chi ha lavorato nella redazione

  admin_action_log.performed_by e role_change_log.changed_by erano NOT NULL con
  ON DELETE SET NULL: le due regole si contraddicono, e l'eliminazione del profilo falliva
  per chi aveva almeno una riga nei registri. reviewer_languages.assigned_by non aveva
  nessuna regola di eliminazione. Le righe dei registri restano, senza il nome di chi non c'è più.
*/

ALTER TABLE public.admin_action_log ALTER COLUMN performed_by DROP NOT NULL;
ALTER TABLE public.role_change_log ALTER COLUMN changed_by DROP NOT NULL;

ALTER TABLE public.reviewer_languages DROP CONSTRAINT IF EXISTS reviewer_languages_assigned_by_fkey;
ALTER TABLE public.reviewer_languages
  ADD CONSTRAINT reviewer_languages_assigned_by_fkey
  FOREIGN KEY (assigned_by) REFERENCES public.profiles(id) ON DELETE SET NULL;
