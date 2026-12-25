import { supabase } from '@/lib/supabase';

/** Lingue che la persona collegata può rivedere: quelle impostate o, se mancano, quella del suo profilo. */
export async function fetchMyReviewLanguages(userId: string): Promise<string[]> {
  const [{ data: rows }, { data: profile }] = await Promise.all([
    supabase.from('reviewer_languages').select('language_code').eq('user_id', userId),
    supabase.from('profiles').select('language').eq('id', userId).maybeSingle(),
  ]);
  const declared = (rows ?? []).map((r) => String((r as { language_code: string }).language_code));
  const own = (profile as { language?: string | null } | null)?.language;
  return (declared.length > 0 ? declared : own ? [own] : []).map((c) => c.split('-')[0].toLowerCase());
}
