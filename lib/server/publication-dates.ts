import { provisionalUntilOnFirstPublish, republicationClock } from '@/lib/provisional-window';
import { computePublicFingerprint, latestPublished } from '@/lib/server/publication-fingerprint';
import type { AnyClient } from '@/lib/server/service-client';

export type PublicationDates = {
  published_at?: string;
  revised_at?: string;
  provisional_until?: string;
};

/** Inviata dall'autore: senza traccia della pubblicazione precedente si considera cambiata. */
const SENT_BY_AUTHOR = new Set(['under_review', 'locked_pending_screening']);

/**
 * Date da scrivere quando una scheda va online, uguali per tutte le vie.
 * Prima volta: data di pubblicazione e, per un memorial, il periodo provvisorio.
 * Dopo una correzione o una riapertura con testo diverso: `revised_at` (che avvisa le traduzioni)
 * e, per un memorial, un nuovo periodo provvisorio. Ritorno online con lo stesso testo: nessuna data.
 * Va chiamata prima di `gatedPublish`.
 */
export async function publicationDates(
  client: AnyClient,
  biographyId: string,
  nowIso: string
): Promise<PublicationDates> {
  const { data, error } = await client
    .from('biographies')
    .select('status, biography_type, published_at, provisional_until, translation_of')
    .eq('id', biographyId)
    .maybeSingle();
  if (error || !data) throw new Error(`publication_dates_failed: ${error?.message ?? 'not found'}`);
  const row = data as {
    status?: string | null;
    biography_type?: string | null;
    published_at?: string | null;
    provisional_until?: string | null;
    translation_of?: string | null;
  };

  if (!row.published_at) {
    const until =
      row.translation_of || row.provisional_until
        ? null
        : provisionalUntilOnFirstPublish(row.biography_type, nowIso);
    return { published_at: nowIso, ...(until ? { provisional_until: until } : {}) };
  }

  if (row.status !== 'revision_pending_review') {
    const previous = await latestPublished(client, biographyId);
    const changed = previous
      ? previous.fingerprint !== (await computePublicFingerprint(client, biographyId))
      : SENT_BY_AUTHOR.has(row.status ?? '');
    if (!changed) return {};
  }
  return row.translation_of ? { revised_at: nowIso } : republicationClock(row.biography_type, nowIso);
}
