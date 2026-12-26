import type { AnyClient } from '@/lib/server/service-client';
import { PLATFORM_STAFF_ROLES } from '@/lib/server/staff-roles';

const ACTIVE_REPORT_STATUSES = ['unassigned', 'assigned', 'in_review'];

type StaffRow = { id: string; name?: string | null; role: string; language?: string | null; account_status?: string | null };

export interface ReviewerChoice {
  reviewerId: string | null;
  /** Falso se nessuno legge la lingua del testo: il caso va segnalato, non assegnato in silenzio. */
  languageMatch: boolean;
}

export type StaffPerson = { id: string; email: string | null; language: string | null };

/** Chi riceve gli avvisi dello staff: revisori e amministratori con l'account attivo. */
export async function listActiveStaff(client: AnyClient): Promise<StaffPerson[]> {
  const { data, error } = await client
    .from('profiles')
    .select('id, email, language')
    .in('role', [...PLATFORM_STAFF_ROLES])
    .eq('account_status', 'active');
  if (error) console.error('[reviewer-assignment] active staff', error.message);
  return (data ?? []) as StaffPerson[];
}

/** «it-CH» e «it» sono la stessa lingua per chi deve leggere. */
export function baseLanguage(tag: string | null | undefined): string {
  return (tag ?? '').trim().split('-')[0].toLowerCase();
}

/**
 * Staff attivo, autore escluso, e chi di loro legge la lingua. Chi non ha lingue impostate vale
 * per quella del suo profilo.
 */
export async function findReaders(
  client: AnyClient,
  params: { contentLanguage?: string | null; authorId?: string | null }
): Promise<{ staff: StaffRow[]; readers: StaffRow[] }> {
  const { data: staffRows, error } = await client
    .from('profiles')
    .select('id, name, role, language, account_status')
    .in('role', [...PLATFORM_STAFF_ROLES]);
  if (error) console.error('[reviewer-assignment] staff', error.message);

  const staff = ((staffRows ?? []) as StaffRow[]).filter(
    (s) => s.id !== params.authorId && (s.account_status ?? 'active') === 'active'
  );
  if (staff.length === 0) return { staff, readers: [] };

  const { data: langRows } = await client
    .from('reviewer_languages')
    .select('user_id, language_code')
    .in('user_id', staff.map((s) => s.id));
  const declared = new Map<string, string[]>();
  for (const row of (langRows ?? []) as Array<{ user_id: string; language_code: string }>) {
    declared.set(row.user_id, [...(declared.get(row.user_id) ?? []), baseLanguage(row.language_code)]);
  }
  const wanted = baseLanguage(params.contentLanguage);
  const readers = staff.filter(
    (s) => Boolean(wanted) && (declared.get(s.id) ?? [baseLanguage(s.language)]).includes(wanted)
  );
  return { staff, readers };
}

/**
 * Sceglie chi rivede un testo: prima chi legge quella lingua, poi il carico di lavoro.
 * Mai l'autore, mai un account sospeso. Il super admin riceve un caso solo se è l'unico a leggere la lingua o se
 * non c'è nessun altro.
 */
export async function pickReviewer(
  client: AnyClient,
  params: { contentLanguage?: string | null; authorId?: string | null; preferredReviewerId?: string | null }
): Promise<ReviewerChoice> {
  const { staff, readers } = await findReaders(client, params);
  if (staff.length === 0) return { reviewerId: null, languageMatch: false };
  const reads = (s: StaffRow) => readers.includes(s);

  // Chi ha già seguito questa biografia la conosce: resta, se legge la lingua o se non la legge nessuno.
  const preferred = staff.find((s) => s.id === params.preferredReviewerId);
  if (preferred && (reads(preferred) || readers.length === 0)) {
    return { reviewerId: preferred.id, languageMatch: reads(preferred) };
  }

  const pool = readers.length > 0 ? readers : staff;
  const withoutSuper = pool.filter((s) => s.role !== 'super_admin');
  const candidates = withoutSuper.length > 0 ? withoutSuper : pool;

  const loads = await Promise.all(
    candidates.map(async ({ id }) => {
      const { count } = await client
        .from('moderation_reports')
        .select('id', { count: 'exact', head: true })
        .eq('assigned_to', id)
        .in('status', ACTIVE_REPORT_STATUSES);
      const { data: last } = await client
        .from('moderation_reports')
        .select('assigned_at')
        .eq('assigned_to', id)
        .not('assigned_at', 'is', null)
        .order('assigned_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      return { id, load: count ?? 0, last: (last as { assigned_at?: string } | null)?.assigned_at ?? '1970-01-01T00:00:00Z' };
    })
  );
  loads.sort((a, b) => a.load - b.load || Date.parse(a.last) - Date.parse(b.last));
  return { reviewerId: loads[0].id, languageMatch: readers.length > 0 };
}
