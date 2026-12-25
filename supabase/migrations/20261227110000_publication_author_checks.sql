/*
  # Dubbi lievi rimandati all'autore

  Quando il controllo automatico trova solo dubbi lievi, la biografia non si pubblica e non
  occupa un revisore: torna all'autore, che corregge o chiede una revisione umana. Qui stanno
  i passaggi da mostrargli e quante volte è già successo (dopo la seconda decide una persona).

  Una riga per biografia, tolta alla pubblicazione o quando il caso passa a una persona.
  Solo il server legge e scrive: RLS attiva, nessuna regola, nessun permesso agli altri ruoli.
  Tabella nuova: l'app già pubblicata non la usa. Idempotente.
*/

CREATE TABLE IF NOT EXISTS public.publication_author_checks (
  biography_id uuid PRIMARY KEY REFERENCES public.biographies(id) ON DELETE CASCADE,
  fingerprint text NOT NULL,
  photos_key text NOT NULL DEFAULT '',
  passages jsonb NOT NULL DEFAULT '[]'::jsonb,
  rounds integer NOT NULL DEFAULT 1 CHECK (rounds >= 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.publication_author_checks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.publication_author_checks FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.publication_author_checks TO service_role;
