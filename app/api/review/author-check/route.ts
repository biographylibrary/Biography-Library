import { NextRequest, NextResponse } from 'next/server';
import { resolveRecordLanguageTag } from '@/lib/record-language';
import { canAuthorWriteText } from '@/lib/publication-state';
import { readAuthorCheck } from '@/lib/server/author-check';
import { biographyHasCoverPhoto } from '@/lib/server/edition-cover-check';
import { editionIdenticalBlock, editionOriginalBlock } from '@/lib/server/edition-publish';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { listPublicationPhotos } from '@/lib/server/photo-screening';
import { computePublicFingerprint } from '@/lib/server/publication-fingerprint';
import { openScreeningReport } from '@/lib/server/review-submit-pipeline';
import { buildServiceClient } from '@/lib/server/service-client';
import { checkPerUserThrottle } from '@/lib/server/submit-throttle';

export const dynamic = 'force-dynamic';

type Own =
  | { response: NextResponse }
  | {
      service: ReturnType<typeof buildServiceClient>;
      bio: { user_id: string; status: string; is_frozen: boolean | null; record_language_tag: string | null };
      userId: string;
      biographyId: string;
    };

async function ownBiography(req: NextRequest, biographyId: string | null | undefined): Promise<Own> {
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) return { response: NextResponse.json({ error: auth.error }, { status: auth.status }) };
  if (!biographyId) return { response: NextResponse.json({ error: 'biographyId is required' }, { status: 400 }) };
  const service = buildServiceClient();
  const { data: bio } = await service
    .from('biographies')
    .select('user_id, status, is_frozen, record_language_tag')
    .eq('id', biographyId)
    .maybeSingle();
  if (!bio || bio.user_id !== auth.user.id) {
    return { response: NextResponse.json({ error: 'not_found' }, { status: 404 }) };
  }
  // Una copia: lo stato di partenza serve per restituirla, anche dopo averla bloccata.
  return { service, bio: { ...bio }, userId: auth.user.id, biographyId };
}

/** I dubbi lievi da mostrare all'autore, finché la biografia è nelle sue mani. */
export async function GET(req: NextRequest) {
  const own = await ownBiography(req, req.nextUrl.searchParams.get('biographyId')?.trim());
  if ('response' in own) return own.response;
  try {
    const check = canAuthorWriteText(own.bio.status, own.bio.is_frozen)
      ? await readAuthorCheck(own.service, own.biographyId)
      : null;
    return NextResponse.json(
      {
        passages: (check?.passages ?? []).map((p) => ({ text: p.text, section_key: p.section_key, reason: p.reason })),
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[review/author-check] read', err);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}

/** «Chiedo una revisione»: il testo passa a una persona così com'è, senza un nuovo controllo. */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { biographyId?: string } | null;
  const own = await ownBiography(req, body?.biographyId);
  if ('response' in own) return own.response;
  const { service, bio, userId, biographyId } = own;

  if (!canAuthorWriteText(bio.status, bio.is_frozen)) {
    return NextResponse.json({ error: 'invalid_status' }, { status: 409 });
  }
  if (!(await checkPerUserThrottle(service, userId, 'review_submit'))) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  let locked = false;
  const giveBack = async () => {
    if (!locked) return;
    await service
      .from('biographies')
      .update({ status: bio.status, ai_screening_status: null })
      .eq('id', biographyId)
      .eq('status', 'under_review');
  };
  try {
    const check = await readAuthorCheck(service, biographyId);
    if (!check) return NextResponse.json({ error: 'no_author_check' }, { status: 409 });
    const block =
      (await editionOriginalBlock(service, biographyId)) ?? (await editionIdenticalBlock(service, biographyId));
    if (block) return NextResponse.json(block, { status: 409 });
    if (!(await biographyHasCoverPhoto(service, biographyId))) {
      return NextResponse.json({ error: 'missing_cover' }, { status: 400 });
    }

    // Prima si blocca il testo, poi si confronta: così non può cambiare fra le due cose.
    const { data: taken, error } = await service
      .from('biographies')
      .update({ status: 'under_review', ai_screening_status: 'flagged' })
      .eq('id', biographyId)
      .eq('status', bio.status)
      .select('id')
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!taken) return NextResponse.json({ error: 'invalid_status' }, { status: 409 });
    locked = true;

    const [fingerprint, photos] = await Promise.all([
      computePublicFingerprint(service, biographyId),
      listPublicationPhotos(service, biographyId),
    ]);
    if (fingerprint !== check.fingerprint || photos.key !== check.photosKey) {
      await giveBack();
      return NextResponse.json({ error: 'text_changed' }, { status: 409 });
    }

    await openScreeningReport({
      serviceClient: service,
      biographyId,
      authorId: userId,
      contentLanguage: resolveRecordLanguageTag(bio),
      previousReviewerId: null,
      cause: 'author_request',
      description: 'Minor doubts from the automatic check — the author asked for a human review',
      summary: `${check.passages.length} minor doubt(s). The author asked for a person to decide.`,
      flaggedPassages: check.passages.map((p) => ({ ...p })),
      severity: 1,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[review/author-check] request', err);
    await giveBack();
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
