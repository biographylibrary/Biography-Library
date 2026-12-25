import { NextRequest, NextResponse } from 'next/server';
import { BIOGRAPHY_FILES, biographyFilePath, EXPORTS_BUCKET, type BiographyFileKind } from '@/lib/biography-files';
import { resolveBiographyId, verifyBiographyViewAccess } from '@/lib/server/biography-view-access';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { buildServiceClient } from '@/lib/server/service-client';

export const dynamic = 'force-dynamic';

const SIGNED_URL_SECONDS = 300;
const PRIVATE = { 'Cache-Control': 'private, no-store' };

const refuse = (error: string, status: number) => NextResponse.json({ error }, { status, headers: PRIVATE });

/**
 * PDF, testo, Word e copertina del catalogo di una biografia pubblicata, per chi può leggerla:
 * pubblica, link con codice, autore, staff. I documenti si aprono con un indirizzo firmato di
 * breve durata; la copertina di una biografia pubblica esce da qui e il browser la può conservare.
 * Con `?format=json` risponde l'indirizzo invece di rimandarci.
 */
export async function GET(req: NextRequest, props: { params: Promise<{ id: string; kind: string }> }) {
  const params = await props.params;
  try {
    if (!Object.hasOwn(BIOGRAPHY_FILES, params.kind)) return refuse('Not found', 404);
    const kind = params.kind as BiographyFileKind;
    const { column } = BIOGRAPHY_FILES[kind];

    const svc = buildServiceClient();
    const biographyId = await resolveBiographyId(svc, params.id);
    if (!biographyId) return refuse('Not found', 404);

    let userId: string | null = null;
    if (req.headers.get('authorization')) {
      const auth = await getAuthenticatedUser(req);
      userId = 'error' in auth ? null : auth.user.id;
    }
    const access = await verifyBiographyViewAccess(svc, biographyId, {
      shareToken: req.nextUrl.searchParams.get('shareToken'),
      userId,
    });
    if (!access.ok) return refuse('Access denied', access.status);

    const { data } = await svc.from('biographies').select(`status, ${column}`).eq('id', biographyId).maybeSingle();
    const row = data as Record<string, string | null> | null;
    // Fuori dalla pubblicazione i file riportano un testo che non vale più: non si offrono a nessuno.
    if (row?.status !== 'published' || !row[column]?.includes(`/${EXPORTS_BUCKET}/`)) return refuse('Not found', 404);

    const bucket = svc.storage.from(EXPORTS_BUCKET);
    const path = biographyFilePath(biographyId, kind);
    const asJson = req.nextUrl.searchParams.get('format') === 'json';

    if (kind === 'cover' && !asJson) {
      const { data: image, error } = await bucket.download(path);
      if (error || !image) return refuse('Not found', 404);
      return new NextResponse(await image.arrayBuffer(), {
        headers: {
          'Content-Type': 'image/jpeg',
          'Cache-Control': access.accessType === 'public' ? 'public, max-age=3600' : PRIVATE['Cache-Control'],
        },
      });
    }

    const { data: signed, error } = await bucket.createSignedUrl(
      path,
      SIGNED_URL_SECONDS,
      kind === 'txt' || kind === 'docx' ? { download: true } : undefined
    );
    if (error || !signed?.signedUrl) return refuse('Not found', 404);
    return asJson
      ? NextResponse.json({ url: signed.signedUrl }, { headers: PRIVATE })
      : NextResponse.redirect(signed.signedUrl, { status: 302, headers: PRIVATE });
  } catch (err) {
    console.error('[api/biography/files]', err);
    return refuse('Internal error', 500);
  }
}
