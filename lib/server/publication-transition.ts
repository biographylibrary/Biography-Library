import type { BiographyPublicationStatus } from '@/lib/publication-state';
import type { AnyClient } from '@/lib/server/service-client';

/** Stati di una scheda ferma ad aspettare il controllo automatico, o una persona. */
export const SCREENING_STATUSES = ['under_review', 'locked_pending_screening'] as const;

/**
 * Cambia la scheda solo se è ancora in uno degli stati attesi, in una scrittura sola.
 * `false`: nel frattempo qualcuno l'ha spostata, e vale la sua scelta. Solleva se la scrittura fallisce.
 */
export async function moveBiography(
  client: AnyClient,
  biographyId: string,
  from: readonly BiographyPublicationStatus[],
  patch: Record<string, unknown>
): Promise<boolean> {
  const { data, error } = await client
    .from('biographies')
    .update(patch)
    .eq('id', biographyId)
    .in('status', [...from])
    .select('id')
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data !== null;
}
