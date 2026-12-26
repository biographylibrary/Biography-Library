import type { AnyClient } from '@/lib/server/service-client';
import { isPlatformStaffRole } from '@/lib/server/staff-roles';

export const AI_FEATURES_DISABLED_ERROR = 'ai_features_disabled' as const;
export const ACCOUNT_NOT_ACTIVE_ERROR = 'account_not_active' as const;

export type AiFeaturesGateResult =
  | { ok: true }
  | { ok: false; status: 403; error: typeof AI_FEATURES_DISABLED_ERROR | typeof ACCOUNT_NOT_ACTIVE_ERROR };

/**
 * Chi può usare l'IA: account attivo (lo staff è esente) e `profiles.ai_features_enabled` acceso.
 * Se il profilo non si legge, la richiesta va rifiutata con 403.
 */
export async function assertAiFeaturesEnabled(
  serviceClient: AnyClient,
  userId: string
): Promise<AiFeaturesGateResult> {
  const { data, error } = await serviceClient
    .from('profiles')
    .select('ai_features_enabled, account_status, role')
    .eq('id', userId)
    .maybeSingle();
  const profile = data as { ai_features_enabled?: boolean; account_status?: string; role?: string } | null;

  if (error || !profile) return { ok: false, status: 403, error: AI_FEATURES_DISABLED_ERROR };
  if (profile.account_status !== 'active' && !isPlatformStaffRole(profile.role)) {
    return { ok: false, status: 403, error: ACCOUNT_NOT_ACTIVE_ERROR };
  }
  if (!profile.ai_features_enabled) return { ok: false, status: 403, error: AI_FEATURES_DISABLED_ERROR };
  return { ok: true };
}
