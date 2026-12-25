import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { buildServiceClient } from '@/lib/server/service-client';

export const dynamic = 'force-dynamic';

/**
 * Dalla bozza PDF alla scrittura (pdf_draft -> draft). Passa dal server perché il database non
 * lascia al browser gli stati della bozza PDF. Vale per ogni scrittura: chi ha cambiato lingua e
 * ne ha una non coperta dal PDF altrimenti resterebbe bloccato qui.
 */
export async function POST(req: NextRequest) {
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const body = (await req.json().catch(() => null)) as { biographyId?: string } | null;
  const biographyId = body?.biographyId?.trim();
  if (!biographyId) return NextResponse.json({ error: 'biographyId is required' }, { status: 400 });

  const svc = buildServiceClient();
  const { data, error: readError } = await svc
    .from('biographies')
    .select('user_id, is_frozen')
    .eq('id', biographyId)
    .maybeSingle();
  if (readError) return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  const bio = data as { user_id?: string; is_frozen?: boolean | null } | null;
  if (!bio) return NextResponse.json({ error: 'Biography not found' }, { status: 404 });
  if (bio.user_id !== auth.user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (bio.is_frozen) return NextResponse.json({ error: 'frozen' }, { status: 409 });

  const { data: moved, error } = await svc
    .from('biographies')
    .update({ status: 'draft', pdf_draft_started_at: null, pdf_draft_iteration: null, draft_ai_feedback: null })
    .eq('id', biographyId)
    .eq('user_id', auth.user.id)
    .eq('status', 'pdf_draft')
    .select('id')
    .maybeSingle();
  if (error) return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  if (!moved) return NextResponse.json({ error: 'invalid_status' }, { status: 409 });
  return NextResponse.json({ ok: true, status: 'draft' });
}
