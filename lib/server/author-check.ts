import type { AnyClient } from '@/lib/server/service-client';

/**
 * La corsia di mezzo della pubblicazione: il controllo ha trovato solo dubbi lievi, quindi la
 * biografia torna all'autore, che corregge oppure chiede una revisione umana. Non pubblica mai
 * nulla: per andare online serve un nuovo controllo pulito o l'approvazione di una persona.
 */

/** Dopo due ritorni all'autore decide una persona: il testo non si lima fino a passare il filtro. */
export const MAX_AUTHOR_CHECKS = 2;

export interface AuthorCheckPassage {
  text: string;
  section_key: string | null;
  reason: string;
  level: number;
  media_id?: string;
}

export interface AuthorCheck {
  fingerprint: string;
  photosKey: string;
  passages: AuthorCheckPassage[];
  rounds: number;
}

export async function readAuthorCheck(client: AnyClient, biographyId: string): Promise<AuthorCheck | null> {
  const { data, error } = await client
    .from('publication_author_checks')
    .select('fingerprint, photos_key, passages, rounds')
    .eq('biography_id', biographyId)
    .maybeSingle();
  if (error) throw new Error(`author_check_read_failed: ${error.message}`);
  if (!data) return null;
  const row = data as { fingerprint: string; photos_key: string | null; passages: unknown; rounds: number };
  return {
    fingerprint: row.fingerprint,
    photosKey: row.photos_key ?? '',
    passages: Array.isArray(row.passages) ? (row.passages as AuthorCheckPassage[]) : [],
    rounds: row.rounds,
  };
}

export async function saveAuthorCheck(client: AnyClient, biographyId: string, check: AuthorCheck): Promise<void> {
  const { error } = await client.from('publication_author_checks').upsert(
    {
      biography_id: biographyId,
      fingerprint: check.fingerprint,
      photos_key: check.photosKey,
      passages: check.passages,
      rounds: check.rounds,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'biography_id' }
  );
  if (error) throw new Error(`author_check_write_failed: ${error.message}`);
}

/** Pubblicata, o passata a una persona: il conto riparte. Non solleva, è solo pulizia. */
export async function clearAuthorCheck(client: AnyClient, biographyId: string): Promise<void> {
  const { error } = await client.from('publication_author_checks').delete().eq('biography_id', biographyId);
  if (error) console.error('[author-check] clear failed', { biographyId, message: error.message });
}

/**
 * Solo dubbi di livello 1, ciascuno riconoscibile dall'autore (una frase o una foto) e mai
 * dopo l'intervento di una persona. Qualsiasi altra cosa va in revisione.
 */
export function canReturnToAuthor(params: {
  passages: AuthorCheckPassage[];
  overallSeverity: number;
  humanCaseExists: boolean;
  previousRounds: number;
}): boolean {
  return (
    params.passages.length > 0 &&
    params.overallSeverity === 1 &&
    params.passages.every((p) => p.level === 1 && (p.text.trim().length > 0 || Boolean(p.media_id))) &&
    !params.humanCaseExists &&
    params.previousRounds < MAX_AUTHOR_CHECKS
  );
}
