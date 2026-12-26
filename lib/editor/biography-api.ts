import { getValidAccessToken } from '@/lib/auth-token';

export interface BiographyActionResponse {
  ok: boolean;
  status: number;
  /** Codice del rifiuto, da tradurre con `publicationErrorMessage`. */
  error?: string;
  /** Presente quando il controllo del testo è partito. */
  jobId?: string;
  pdf_draft_started_at?: string;
}

/**
 * Azione sulla biografia aperta. A differenza di `fetchWithAgentAuth` non ricarica mai la pagina
 * se la sessione è scaduta: nell'editor può esserci testo non ancora salvato.
 */
export async function postBiographyAction(
  path: string,
  body: Record<string, unknown>
): Promise<BiographyActionResponse> {
  const token = await getValidAccessToken();
  const res = await fetch(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const payload = (await res.json().catch(() => null)) as Partial<BiographyActionResponse> | null;
  return { ...payload, ok: res.ok, status: res.status };
}
