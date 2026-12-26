import { NextRequest, NextResponse } from 'next/server';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { buildServiceClient } from '@/lib/server/service-client';
import { checkPerUserThrottle } from '@/lib/server/submit-throttle';
import { PDF_DRAFT_MAX_ITERATION } from '@/lib/pdf-draft-constants';

type AnyClient = SupabaseClient<any, any, any>;

function buildAnonClient(jwt: string): AnyClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  return createClient(url, anonKey, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${jwt}` } },
  }) as AnyClient;
}

/**
 * Dopo ogni scarico di bozza PDF filigranata: incrementa `pdf_draft_iteration`
 * senza chiamare modelli. Il controllo AI è solo `preprint-check`, a richiesta.
 */
export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') ?? '';
    const jwt = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    if (!jwt) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const anonClient = buildAnonClient(jwt);
    const {
      data: { user },
      error: authError,
    } = await anonClient.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = await req.json();
    const biographyId = body?.biographyId as string | undefined;
    if (!biographyId) {
      return NextResponse.json({ error: 'biographyId is required' }, { status: 400 });
    }

    const serviceClient = buildServiceClient();

    if (!(await checkPerUserThrottle(serviceClient, user.id, 'record_pdf_draft'))) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }

    const { data: bio } = await serviceClient
      .from('biographies')
      .select('user_id, status, pdf_draft_iteration')
      .eq('id', biographyId)
      .maybeSingle();

    if (!bio) {
      return NextResponse.json({ error: 'Biography not found' }, { status: 404 });
    }
    if ((bio as { user_id?: string }).user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if ((bio as { status?: string }).status !== 'pdf_draft') {
      return NextResponse.json(
        { error: 'invalid_status', message: 'Biography must be in pdf_draft status' },
        { status: 400 }
      );
    }

    const currentIteration =
      (bio as { pdf_draft_iteration?: number | null }).pdf_draft_iteration ?? null;
    if ((currentIteration ?? 0) >= PDF_DRAFT_MAX_ITERATION) {
      return NextResponse.json({ error: 'max_drafts_reached' }, { status: 400 });
    }
    const nextIteration = (currentIteration ?? 0) + 1;

    // Il valore letto fa da condizione: di due scarichi insieme, il secondo riceve un errore invece di credersi contato.
    const pending = serviceClient
      .from('biographies')
      .update({ pdf_draft_iteration: nextIteration })
      .eq('id', biographyId)
      .eq('status', 'pdf_draft');
    const { data: counted, error: updErr } = await (currentIteration === null
      ? pending.is('pdf_draft_iteration', null)
      : pending.eq('pdf_draft_iteration', currentIteration)
    )
      .select('id')
      .maybeSingle();

    if (updErr) {
      console.error('[record-pdf-draft] update error:', updErr);
      return NextResponse.json({ error: 'Update failed' }, { status: 500 });
    }

    if (!counted) return NextResponse.json({ error: 'conflict' }, { status: 409 });

    return NextResponse.json({ iteration: nextIteration });
  } catch (err) {
    console.error('[record-pdf-draft]', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
