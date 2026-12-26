import { fetchWithAgentAuth } from '@/lib/auth-token';
import type { RejectedPassage } from '@/lib/moderation/types';
import type { AdminBiographyAction } from '@/lib/server/admin-biography-actions';

/** Rifiuto del server, con il codice per spiegarlo nella lingua di chi legge. */
export class AdminBiographyActionError extends Error {
  constructor(message: string, readonly code: string | null) {
    super(message);
  }
}

/** Azione dello staff su una biografia, eseguita dal server (POST /api/admin/biographies/action). */
export async function runAdminBiographyAction(
  biographyId: string,
  action: AdminBiographyAction,
  /** Per un rifiuto: il motivo e i passaggi da correggere, che l'autore legge. */
  details?: { note: string; rejectedPassages: RejectedPassage[] }
): Promise<{ notified: boolean }> {
  const res = await fetchWithAgentAuth('/api/admin/biographies/action', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ biographyId, action, ...details }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new AdminBiographyActionError(
      data.message || data.error || `Action failed with status ${res.status}`,
      res.status === 409 && typeof data.error === 'string' ? data.error : null
    );
  }
  return { notified: data.notified !== false };
}
