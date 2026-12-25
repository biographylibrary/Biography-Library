import { provisionalUntilOnFirstPublish } from '@/lib/provisional-window';
import { grantMoreTime, leaveTimeForCorrections } from '@/lib/server/completion-deadline';
import { purgeAgentMemoryForBiography } from '@/lib/agents/purge-agent-memory';
import { gatedPublish, type GateFailureCode } from '@/lib/server/publication-fingerprint';
import { editionOriginalBlock } from '@/lib/server/edition-publish';
import { ensureUmIdFor } from '@/lib/server/um-id-registry';
import type { AnyClient } from '@/lib/server/service-client';

/**
 * Scritture dello staff sulle colonne riservate di `biographies` (stato,
 * congelamento, presa in carico). Prima le faceva il browser con la sessione
 * dello staff; dopo la migrazione 20260930120000 le colonne riservate si
 * scrivono solo dal server (ruolo di servizio), quindi passano da qui.
 */
export type AdminBiographyAction =
  | 'claim_review'
  | 'approve'
  | 'reject'
  | 'freeze'
  | 'unfreeze'
  | 'extend_deadline'
  | 'force_publish'
  | 'set_draft'
  | 'remove'
  | 'restore';

export const ADMIN_BIOGRAPHY_ACTIONS: readonly AdminBiographyAction[] = [
  'claim_review',
  'approve',
  'reject',
  'freeze',
  'unfreeze',
  'extend_deadline',
  'force_publish',
  'set_draft',
  'remove',
  'restore',
];

export interface AdminBiographyActionResult {
  error: string | null;
  status?: string;
  /** Pubblicazione rifiutata dal confronto dell'impronta: il testo non è quello esaminato. */
  blocked?: { code: GateFailureCode; message: string };
}

export async function applyAdminBiographyAction(
  service: AnyClient,
  params: { biographyId: string; action: AdminBiographyAction; actorId: string; now?: Date }
): Promise<AdminBiographyActionResult> {
  const { biographyId, action, actorId } = params;
  const nowIso = (params.now ?? new Date()).toISOString();
  let patch: Record<string, unknown>;
  let isEdition = false;

  if (action === 'extend_deadline') {
    const extended = await grantMoreTime(service, biographyId, params.now);
    return { error: extended ? null : 'No deadline to extend' };
  }
  // Togliere la pausa senza spostare la data la farebbe tornare il giorno dopo.
  if (action === 'unfreeze' && (await grantMoreTime(service, biographyId, params.now, { onlyPaused: true }))) {
    return { error: null };
  }

  switch (action) {
    case 'claim_review':
      patch = { reviewed_by: actorId, reviewed_at: nowIso };
      break;
    case 'reject':
      patch = { status: 'draft', reviewed_by: null, reviewed_at: null };
      break;
    case 'freeze':
      patch = { is_frozen: true, frozen_at: nowIso, frozen_reason: 'admin_action' };
      break;
    case 'unfreeze':
      patch = { is_frozen: false, frozen_at: null, frozen_reason: null };
      break;
    case 'set_draft':
    case 'restore':
      patch = { status: 'draft' };
      break;
    case 'remove':
      patch = { status: 'removed' };
      break;
    case 'approve':
    case 'force_publish': {
      const { data } = await service
        .from('biographies')
        .select('published_at, biography_type, provisional_until, translation_of')
        .eq('id', biographyId)
        .maybeSingle();
      const row = data as {
        published_at: string | null;
        biography_type: string | null;
        provisional_until?: string | null;
        translation_of?: string | null;
      } | null;
      if (!row) return { error: 'Biography not found' };
      isEdition = Boolean(row.translation_of);
      if (action === 'approve') {
        const block = await editionOriginalBlock(service, biographyId);
        if (block) return { error: block.message };
      }
      patch = {
        status: 'published',
        ...(action === 'approve' ? { reviewed_by: null, reviewed_at: null } : {}),
      };
      // La data di prima pubblicazione resta quella vera anche dopo una nuova revisione.
      if (!row.published_at) {
        patch.published_at = nowIso;
        const until =
          isEdition || row.provisional_until
            ? null
            : provisionalUntilOnFirstPublish(row.biography_type, nowIso);
        if (until) patch.provisional_until = until;
      }
      break;
    }
    default:
      return { error: 'Unknown action' };
  }

  if (patch.status === 'published') {
    // Ogni pubblicazione dal server passa dal confronto dell'impronta del testo:
    // l'approvazione umana richiede lo screening di esattamente questo testo; la
    // pubblicazione forzata salta il confronto ma lascia impronta e autore.
    const published = await gatedPublish(
      service,
      {
        biographyId,
        mode: action === 'force_publish' ? 'forced' : 'human_approval',
        actorId,
      },
      async () => {
        // Come nella pubblicazione automatica: nessuna biografia pubblica senza identificativo UM.
        if (!isEdition) await ensureUmIdFor(service, biographyId);
        const { error: updateError } = await service.from('biographies').update(patch).eq('id', biographyId);
        return updateError ? updateError.message : null;
      }
    );
    if (!published.ok && published.blocked) {
      return { error: published.message, blocked: { code: published.code, message: published.message } };
    }
    if (!published.ok) return { error: published.error };
  } else {
    const { error } = await service.from('biographies').update(patch).eq('id', biographyId);
    if (error) return { error: error.message };
    if (action === 'reject') await leaveTimeForCorrections(service, biographyId, params.now);
  }

  // Pubblicazione riuscita: si cancella la memoria di Echo di questa biografia.
  if (patch.status === 'published') {
    try {
      await purgeAgentMemoryForBiography(service, biographyId);
    } catch (err) {
      console.error('[admin-biography-actions] purgeAgentMemory failed:', err);
    }
  }
  return { error: null, status: typeof patch.status === 'string' ? patch.status : undefined };
}
