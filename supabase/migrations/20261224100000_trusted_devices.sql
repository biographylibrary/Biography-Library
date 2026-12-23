/*
  # Dispositivi collegati (accesso lungo)

  Un dispositivo su cui l'autore ha scelto «Resta collegato» conserva un cookie
  HttpOnly con un gettone casuale; qui ne sta solo l'impronta SHA-256. Se il
  telefono perde i dati locali, il gettone permette di riaprire la sessione.

  Tabella e funzione sono solo per service_role (rotte /api/auth/device).
  Il cambio della password scollega tutti i dispositivi.
  Idempotente. Da applicare prima del deploy dell'app.
*/

CREATE TABLE IF NOT EXISTS public.trusted_devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  label text NOT NULL DEFAULT '',
  session_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_used_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);

COMMENT ON TABLE public.trusted_devices IS
  'Dispositivi con accesso lungo. Solo impronta del gettone. Accesso solo service_role.';

CREATE INDEX IF NOT EXISTS trusted_devices_user_id_idx ON public.trusted_devices (user_id);

ALTER TABLE public.trusted_devices ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.trusted_devices FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.trusted_devices TO service_role;

-- Chiude una sessione precisa: serve a scollegare un telefono perso.
CREATE OR REPLACE FUNCTION public.end_user_session(p_user_id uuid, p_session_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path TO ''
AS $$
  DELETE FROM auth.sessions WHERE id = p_session_id AND user_id = p_user_id;
$$;

REVOKE ALL ON FUNCTION public.end_user_session(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.end_user_session(uuid, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.revoke_trusted_devices_on_password_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  DELETE FROM public.trusted_devices WHERE user_id = NEW.id;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.revoke_trusted_devices_on_password_change() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_password_changed ON auth.users;
CREATE TRIGGER on_auth_user_password_changed
  AFTER UPDATE OF encrypted_password ON auth.users
  FOR EACH ROW
  WHEN (OLD.encrypted_password IS DISTINCT FROM NEW.encrypted_password)
  EXECUTE FUNCTION public.revoke_trusted_devices_on_password_change();
