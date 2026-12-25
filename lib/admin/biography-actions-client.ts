import { fetchWithAgentAuth } from '@/lib/auth-token';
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
  action: AdminBiographyAction
): Promise<void> {
  const res = await fetchWithAgentAuth('/api/admin/biographies/action', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ biographyId, action }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new AdminBiographyActionError(
      data.message || data.error || `Action failed with status ${res.status}`,
      res.status === 409 && typeof data.error === 'string' ? data.error : null
    );
  }
}
