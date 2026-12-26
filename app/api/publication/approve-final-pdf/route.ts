import { NextRequest, NextResponse } from 'next/server';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { startAnalysisJob } from '@/lib/server/analysis-jobs';
import { routeScreeningFailureToManualReview, runReviewSubmitScreening } from '@/lib/server/review-submit-pipeline';
import { buildServiceClient } from '@/lib/server/service-client';
import { checkPerUserThrottle } from '@/lib/server/submit-throttle';
import { renderFinalPdf } from '@/lib/server/final-pdf-artifacts';
import { resolveRecordLanguageTag } from '@/lib/record-language';
import { isPdfScriptCovered } from '@/lib/pdf/covered-scripts';
import { editionIdenticalBlock, editionOriginalBlock } from '@/lib/server/edition-publish';
import { biographyHasCoverPhoto } from '@/lib/server/edition-cover-check';
import { computePublicFingerprint } from '@/lib/server/publication-fingerprint';
import { prepareSubmittedText, unifiedTextPatch } from '@/lib/server/publication-text';

type AnyClient = SupabaseClient<any, any, any>;

function buildAnonClient(jwt: string): AnyClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  return createClient(url, anonKey, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${jwt}` } },
  }) as AnyClient;
}

/** Errori del motore PDF che l'autore può capire e risolvere. */
const PDF_ERROR_CODES: Record<string, string> = {
  PHOTO_UNAVAILABLE: 'photo_unavailable',
  BOOK_PARTS_UNAVAILABLE: 'book_parts_unavailable',
  RECORD_UNAVAILABLE: 'record_unavailable',
};

function pdfErrorCode(err: unknown): string {
  return (err instanceof Error && PDF_ERROR_CODES[err.message]) || 'final_pdf_failed';
}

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

    if (!(await checkPerUserThrottle(serviceClient, user.id, 'approve_final_pdf'))) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }

    const { data: bio } = await serviceClient
      .from('biographies')
      .select(
        'user_id, status, is_frozen, pdf_draft_iteration, final_version, content_freeflow, biography_mode, record_language_tag, record_script, translation_of'
      )
      .eq('id', biographyId)
      .maybeSingle();

    if (!bio) {
      return NextResponse.json({ error: 'Biography not found' }, { status: 404 });
    }
    if ((bio as any).user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if ((bio as { is_frozen?: boolean | null }).is_frozen) {
      return NextResponse.json({ error: 'frozen' }, { status: 409 });
    }
    const originalBlock = await editionOriginalBlock(serviceClient, biographyId);
    if (originalBlock) {
      return NextResponse.json(originalBlock, { status: 409 });
    }
    const identicalBlock = await editionIdenticalBlock(serviceClient, biographyId);
    if (identicalBlock) {
      return NextResponse.json(identicalBlock, { status: 409 });
    }
    if (!isPdfScriptCovered((bio as { record_script?: string | null }).record_script)) {
      return NextResponse.json(
        { error: 'unsupported_script', message: 'This writing is published from the text, without a PDF.' },
        { status: 400 }
      );
    }
    if ((bio as any).status !== 'pdf_draft') {
      return NextResponse.json(
        { error: 'invalid_status', message: 'Biography must be in pdf_draft status' },
        { status: 400 }
      );
    }

    const iter = (bio as any).pdf_draft_iteration as number | null;
    if (iter == null || iter < 1) {
      return NextResponse.json(
        {
          error: 'drafts_required',
          message: 'Generate at least one watermarked draft PDF before final approval.',
        },
        { status: 400 }
      );
    }

    const finalV = (bio as any).final_version as string | null | undefined;
    if (!finalV || finalV.trim().length < 50) {
      return NextResponse.json(
        { error: 'missing_final_text', message: 'Final version text is missing or too short.' },
        { status: 400 }
      );
    }

    if (!(await biographyHasCoverPhoto(serviceClient, biographyId))) {
      return NextResponse.json(
        { error: 'missing_cover', message: 'Cover photo required' },
        { status: 400 }
      );
    }

    // Schede vecchie: foglio e versione finale possono essere ancora diversi. Vale ciò che l'autore ha visto.
    const textPatch = unifiedTextPatch(bio as any, 'pdf_draft');
    if (Object.keys(textPatch).length > 0) {
      const { error: textErr } = await serviceClient
        .from('biographies')
        .update(textPatch)
        .eq('id', biographyId)
        .eq('status', 'pdf_draft')
        .eq('final_version', finalV);
      if (textErr) return NextResponse.json({ error: 'Update failed' }, { status: 500 });
    }

    // Il PDF si genera per essere sicuri che si possa stampare: quello definitivo, con identificativo
    // e data, si scrive dopo la pubblicazione. In questi secondi il testo può ancora cambiare: si confronta.
    const fingerprintBefore = await computePublicFingerprint(serviceClient, biographyId);
    try {
      await renderFinalPdf(serviceClient, biographyId, resolveRecordLanguageTag(bio as any));
    } catch (e) {
      console.error('[approve-final-pdf] final PDF generation failed:', e);
      return NextResponse.json({ error: pdfErrorCode(e) }, { status: 500 });
    }

    const { data: locked, error: lockErr } = await serviceClient
      .from('biographies')
      .update({
        status: 'locked_pending_screening',
        final_pdf_approved_at: new Date().toISOString(),
        pdf_draft_iteration: null,
        ai_screening_status: 'pending',
      })
      .eq('id', biographyId)
      .eq('status', 'pdf_draft')
      .select('id')
      .maybeSingle();

    if (lockErr) {
      console.error('[approve-final-pdf] lock update error:', lockErr);
      return NextResponse.json({ error: 'Update failed' }, { status: 500 });
    }
    if (!locked) return NextResponse.json({ error: 'invalid_status' }, { status: 409 });

    const backToDraft = async () => {
      const { error } = await serviceClient
        .from('biographies')
        .update({
          status: 'pdf_draft',
          final_pdf_approved_at: null,
          pdf_draft_iteration: iter,
          ai_screening_status: null,
        })
        .eq('id', biographyId)
        .eq('status', 'locked_pending_screening');
      if (error) console.error('[approve-final-pdf] lock not undone:', error);
    };
    // Dopo il blocco nessuno può più scrivere: questa è l'impronta di ciò che andrebbe al controllo.
    if ((await computePublicFingerprint(serviceClient, biographyId).catch(() => null)) !== fingerprintBefore) {
      await backToDraft();
      return NextResponse.json({ error: 'text_changed' }, { status: 409 });
    }
    const textError = await prepareSubmittedText(serviceClient, biographyId, 'pdf_draft');
    if (textError) {
      console.error('[approve-final-pdf] text not aligned:', textError);
      await backToDraft();
      return NextResponse.json({ error: 'Update failed' }, { status: 500 });
    }

    // Il controllo finale (preprint) non blocca: solo lo screening di conformità decide.
    // Lo screening parte in background; i file definitivi si scrivono dopo la pubblicazione.
    try {
      const { jobId } = await startAnalysisJob(serviceClient, biographyId, 'screening', () =>
        runReviewSubmitScreening(serviceClient, biographyId)
      );
      return NextResponse.json({ jobId }, { status: 202 });
    } catch (e: any) {
      if (e?.message === 'Biography not found') {
        return NextResponse.json({ error: 'Biography not found' }, { status: 404 });
      }
      console.error('[approve-final-pdf] startAnalysisJob failed:', e);
      await routeScreeningFailureToManualReview(serviceClient, biographyId, 'start_failed');
      return NextResponse.json({ error: 'Internal error' }, { status: 500 });
    }
  } catch (err) {
    console.error('[approve-final-pdf]', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
