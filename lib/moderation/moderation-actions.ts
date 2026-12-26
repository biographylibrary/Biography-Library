import { fetchWithAgentAuth } from '@/lib/auth-token';
import type { StaffDecision } from './types';

type ModerationApiPayload = {
  error?: string | null;
  conflict?: boolean;
  claimed?: boolean;
  claimedByName?: string | null;
  /** Codice di un rifiuto, da spiegare nella lingua di chi legge. */
  blocked?: string;
  notified?: boolean;
};

async function moderationApiPost(body: Record<string, unknown>): Promise<ModerationApiPayload> {
  try {
    const res = await fetchWithAgentAuth('/api/admin/moderation/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const payload = (await res.json().catch(() => ({}))) as ModerationApiPayload;
    if (!res.ok && !payload.error && !payload.conflict) payload.error = 'Request failed';
    return payload;
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Request failed' };
  }
}

export async function takeOwnership(reportId: string): Promise<{ error: string | null; conflict: boolean }> {
  const payload = await moderationApiPost({ action: 'take_ownership', reportId });
  return { error: payload.error ?? null, conflict: payload.conflict === true };
}

export type ClaimResult =
  | { claimed: true; error: null }
  | { claimed: false; claimedByName: string | null; error: null }
  | { claimed: false; claimedByName: null; error: string };

export async function claimReportReview(reportId: string): Promise<ClaimResult> {
  const payload = await moderationApiPost({ action: 'claim_review', reportId });
  if (payload.error) return { claimed: false, claimedByName: null, error: payload.error };
  if (payload.claimed) return { claimed: true, error: null };
  return { claimed: false, claimedByName: payload.claimedByName ?? null, error: null };
}

/** Il server ricava da sé scheda, autore e nuovo stato: qui bastano la decisione e il motivo. */
export async function submitDecision(params: {
  reportId: string;
  decision: StaffDecision;
  /** Lo stato mostrato a chi decide: se nel frattempo è cambiato, il server non procede. */
  expectedStatus: string | null;
  note?: string;
}): Promise<{ error: string | null; conflict: boolean; blocked: string | null; notified: boolean }> {
  const payload = await moderationApiPost({ action: 'decide', ...params });
  return {
    error: payload.error ?? null,
    conflict: payload.conflict === true,
    blocked: payload.blocked ?? null,
    notified: payload.notified !== false,
  };
}

export async function saveModeratorNotes(reportId: string, text: string): Promise<{ error: string | null }> {
  const payload = await moderationApiPost({ action: 'save_notes', reportId, text });
  return { error: payload.error ?? null };
}
