import { getValidAccessToken } from '@/lib/auth-token';

export type AuthorModerationStatus = {
  status: string;
  canAppeal: boolean;
  appealPending: boolean;
  documentNeeded: boolean;
  note: string | null;
  passages: Array<{ section_key: string; ai_reason: string }>;
};

export async function fetchAuthorModerationStatus(biographyId: string): Promise<AuthorModerationStatus | null> {
  try {
    const token = await getValidAccessToken();
    if (!token) return null;
    const res = await fetch(`/api/moderation/author-status?biographyId=${encodeURIComponent(biographyId)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.ok ? ((await res.json()) as AuthorModerationStatus) : null;
  } catch {
    return null;
  }
}
