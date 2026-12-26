import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { readImportPdf, TooManyPagesError } from '@/lib/server/read-import-pdf';
import { buildServiceClient } from '@/lib/server/service-client';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MAX_PDF_BYTES = 30 * 1024 * 1024;
/** Margine per i campi del modulo e la separazione delle parti, oltre al file. */
const MULTIPART_OVERHEAD_BYTES = 1024 * 1024;

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

async function ownsBiography(userId: string, biographyId: string): Promise<boolean> {
  const { data } = await buildServiceClient()
    .from('biographies')
    .select('user_id')
    .eq('id', biographyId)
    .maybeSingle();
  return (data as { user_id?: string } | null)?.user_id === userId;
}

export async function POST(req: NextRequest) {
  try {
    const auth = await getAuthenticatedUser(req);
    if ('error' in auth) return fail(401, 'auth');

    // Dimensione dichiarata e proprietario si controllano prima di leggere il corpo.
    const declared = Number(req.headers.get('content-length'));
    if (Number.isFinite(declared) && declared > MAX_PDF_BYTES + MULTIPART_OVERHEAD_BYTES) {
      return fail(413, 'too_large');
    }
    const idInAddress = req.nextUrl.searchParams.get('biographyId');
    if (idInAddress && !(await ownsBiography(auth.user.id, idInAddress))) return fail(403, 'forbidden');

    const form = await req.formData();
    const biographyId = idInAddress ?? String(form.get('biographyId') ?? '');
    const file = form.get('file');
    if (!biographyId || !(file instanceof File)) return fail(400, 'bad_request');
    if (file.size > MAX_PDF_BYTES) return fail(413, 'too_large');
    // Le schede aperte prima dell'aggiornamento mandano l'identificativo solo nel modulo.
    if (!idInAddress && !(await ownsBiography(auth.user.id, biographyId))) return fail(403, 'forbidden');

    const read = await readImportPdf(await file.arrayBuffer());
    if (!read.hasText || !read.previewJpeg || !read.coverJpeg) {
      return NextResponse.json({ kind: 'scanned' });
    }

    return NextResponse.json({
      kind: 'text',
      bodyHasText: read.bodyHasText,
      htmlAll: read.htmlAll,
      htmlAfterCover: read.htmlAfterCover,
      previewJpegBase64: read.previewJpeg.toString('base64'),
      coverJpegBase64: read.coverJpeg.toString('base64'),
    });
  } catch (err) {
    if (err instanceof TooManyPagesError) return fail(413, 'too_many_pages');
    console.error('[api/import/pdf]', err);
    return fail(500, 'read_failed');
  }
}
