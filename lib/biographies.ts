import { supabase } from './supabase';
import { ONE_BIOGRAPHY_PER_USER_ERROR, getUserBiographyCount } from './biography-limits';
import type { BiographyPublicationStatus } from './publication-state';
import { PUBLIC_EDITIONS_SELECT, PUBLISHED_SELECT } from './public-biography-selects';
import { clearStoryDraft } from '@/lib/story/draft';

export { DECLARATION_REQUIRED_ERROR, ONE_BIOGRAPHY_PER_USER_ERROR } from './biography-limits';

export type { BiographyPublicationStatus } from './publication-state';

export {
  PUBLIC_BIOGRAPHY_FILTER_COLUMNS,
  PUBLIC_EDITIONS_SELECT,
  PUBLISHED_SELECT,
} from './public-biography-selects';

export interface Biography {
  id: string;
  user_id: string;
  title: string;
  /** Memorial only: person the biography is about. */
  subject_name?: string | null;
  author_name: string;
  /** Identificativo UM normalizzato (minuscolo, senza trattini). */
  um_id?: string | null;
  content: Record<string, unknown>;
  visibility: 'private' | 'link-only' | 'public';
  status: BiographyPublicationStatus;
  share_token: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  final_version?: string;
  narrative_order?: string[];
  published_at?: string | null;
  is_frozen?: boolean;
  completion_due_at?: string | null;
  completion_extended_at?: string | null;
  frozen_at?: string | null;
  frozen_reason?: string | null;
  record_language_tag?: string | null;
  chapters_count?: number;
  last_chapter_published_at?: string | null;
  next_chapter_available_at?: string | null;
  biography_mode?: 'sections' | 'freeflow';
  biography_type: 'autobiography' | 'memorial';
  slug: string | null;
  ai_screening_status?: 'pending' | 'passed' | 'flagged' | 'parse_error' | 'ai_error';
  pdf_draft_iteration?: number | null;
  pdf_draft_started_at?: string | null;
  final_pdf_approved_at?: string | null;
  final_pdf_url?: string | null;
  listing_cover_url?: string | null;
}

export interface PublishedBiography {
  id: string;
  title: string;
  subject_name?: string | null;
  author_name: string;
  record_language_tag?: string | null;
  biography_type: 'autobiography' | 'memorial';
  chapters_count: number;
  published_at: string | null;
  view_count?: number;
  is_featured?: boolean;
  featured_at?: string | null;
  slug: string | null;
  /** Raster of PDF page 1 for catalogue cards; falls back to the graphic cover when null */
  listing_cover_url?: string | null;
  /** Memorial only. The catalog still lists the biography while this date is ahead. */
  provisional_until?: string | null;
  /** True for the first 10,000 biographies created. */
  is_pioneer?: boolean;
}

export async function fetchPublishedBiographies() {
  const { data, error } = await supabase
    .from('biographies')
    .select(PUBLISHED_SELECT)
    .eq('status', 'published')
    .eq('visibility', 'public')
    .is('translation_of', null)
    .order('published_at', { ascending: false });

  return {
    data: data as PublishedBiography[] | null,
    error: error?.message ?? null,
  };
}

export async function fetchFeaturedBiographies() {
  const { data, error } = await supabase
    .from('biographies')
    .select(PUBLISHED_SELECT)
    .eq('status', 'published')
    .eq('visibility', 'public')
    .is('translation_of', null)
    .eq('is_featured', true)
    .order('featured_at', { ascending: false })
    .limit(6);

  return {
    data: data as PublishedBiography[] | null,
    error: error?.message ?? null,
  };
}

export async function fetchMostReadBiographies() {
  const { data, error } = await supabase
    .from('biographies')
    .select(PUBLISHED_SELECT)
    .eq('status', 'published')
    .eq('visibility', 'public')
    .is('translation_of', null)
    .order('view_count', { ascending: false })
    .limit(10);

  return {
    data: data as PublishedBiography[] | null,
    error: error?.message ?? null,
  };
}

export async function fetchDiscoverBiographies(excludeIds: string[]) {
  let query = supabase
    .from('biographies')
    .select(PUBLISHED_SELECT)
    .eq('status', 'published')
    .eq('visibility', 'public')
    .is('translation_of', null);

  if (excludeIds.length > 0) {
    query = query.not('id', 'in', `(${excludeIds.join(',')})`);
  }

  const { data, error } = await query.limit(50);

  if (error || !data) {
    return { data: null, error: error?.message ?? null };
  }

  const shuffled = [...data].sort(() => Math.random() - 0.5).slice(0, 10);
  return { data: shuffled as PublishedBiography[], error: null };
}

export type PublicEditionRow = {
  id: string;
  slug: string | null;
  title: string;
  subject_name: string | null;
  record_language_tag: string | null;
  translation_of: string;
};

/** Published public editions of the given originals (one query). Empty ids → no query. */
export async function fetchPublicEditionsOf(originalIds: string[]) {
  if (originalIds.length === 0) {
    return { data: [] as PublicEditionRow[], error: null };
  }

  const { data, error } = await supabase
    .from('biographies')
    .select(PUBLIC_EDITIONS_SELECT)
    .in('translation_of', originalIds)
    .eq('status', 'published')
    .eq('visibility', 'public');

  return {
    data: (data as PublicEditionRow[] | null) ?? null,
    error: error?.message ?? null,
  };
}

/** Distinct record_language_tag values for all published public rows (originals + editions). */
export async function fetchPublicLanguageTags() {
  const { data, error } = await supabase
    .from('biographies')
    .select('record_language_tag')
    .eq('status', 'published')
    .eq('visibility', 'public');

  return {
    data: (data as { record_language_tag: string | null }[] | null) ?? null,
    error: error?.message ?? null,
  };
}

/**
 * Le biografie dell'utente: solo gli originali. Le traduzioni (edizioni, `translation_of` valorizzato)
 * stanno nel menu Strumenti dell'originale. Senza questo filtro la dashboard mostrava come «la tua
 * biografia» la scheda aggiornata per ultima, cioè spesso una traduzione: «Continua a scrivere» apriva
 * la traduzione e l'eliminazione poteva puntare a lei.
 */
export async function fetchBiographies(userId: string) {
  const { data, error } = await supabase
    .from('biographies')
    .select('*')
    .eq('user_id', userId)
    .is('translation_of', null)
    .order('updated_at', { ascending: false });

  return {
    data: data as Biography[] | null,
    error: error?.message ?? null,
  };
}

async function resolveAuthorName(userId: string): Promise<string> {
  const { data: profile } = await supabase
    .from('profiles')
    .select('name')
    .eq('id', userId)
    .maybeSingle();

  return profile?.name?.trim() ?? '';
}

export async function createBiography(
  userId: string,
  title: string,
  visibility: 'private' | 'link-only' | 'public',
  authorName: string | undefined,
  biographyType: 'autobiography' | 'memorial',
  contentLanguage: string,
  subjectName?: string | null,
  rightsStatementUri?: string | null
) {
  const existingCount = await getUserBiographyCount(userId);
  if (existingCount > 0) {
    return { data: null, error: ONE_BIOGRAPHY_PER_USER_ERROR };
  }

  const resolvedAuthor = authorName?.trim() || (await resolveAuthorName(userId));
  const resolvedSubject =
    biographyType === 'memorial' ? subjectName?.trim() || title.trim() : null;

  const { getValidAccessToken } = await import('@/lib/auth-token');
  const token = await getValidAccessToken();
  if (!token) {
    return { data: null, error: 'Authentication required' };
  }

  const res = await fetch('/api/biography/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      title: biographyType === 'memorial' ? resolvedSubject || title : title,
      visibility,
      authorName: resolvedAuthor,
      biographyType,
      contentLanguage,
      subjectName: resolvedSubject,
      rightsStatementUri: rightsStatementUri ?? null,
    }),
  });

  const payload = (await res.json().catch(() => ({}))) as {
    data?: Biography | null;
    error?: string;
  };

  if (!res.ok) {
    const message = payload.error ?? `Create failed (${res.status})`;
    if (message.includes('one_biography_per_user') || message === ONE_BIOGRAPHY_PER_USER_ERROR) {
      return { data: null, error: ONE_BIOGRAPHY_PER_USER_ERROR };
    }
    return { data: null, error: message };
  }

  return {
    data: (payload.data as Biography | null) ?? null,
    error: payload.error ?? null,
  };
}

async function deleteOnServer(url: string) {
  const { data } = await supabase.auth.getSession();
  if (!data.session) return { error: 'Authentication required' };
  const res = await fetch(url, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${data.session.access_token}` },
  }).catch(() => null);
  if (res?.ok) return { error: null };
  const body = (await res?.json().catch(() => null)) as { error?: string } | null | undefined;
  return { error: body?.error ?? 'Delete failed' };
}

/** Foto, file definitivi e copie d'archivio li toglie il server, solo a eliminazione avvenuta. */
export async function deleteBiography(id: string) {
  const result = await deleteOnServer(`/api/biography/${id}`);
  // Il racconto in rilettura su questo dispositivo apparteneva a quella biografia.
  if (!result.error) clearStoryDraft(id);
  return result;
}

/** Elimina l'account e tutto ciò che contiene, con una sola richiesta. */
export function deleteAccount() {
  return deleteOnServer('/api/account');
}
