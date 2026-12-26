import { NextRequest, NextResponse } from 'next/server';
import { translations, type Language } from '@/lib/i18n/translations';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { buildServiceClient, type AnyClient } from '@/lib/server/service-client';
import {
  deleteVoiceClip,
  grantVoiceConsent,
  keepVoiceClip,
  readVoiceClip,
  readVoiceClips,
  revokeVoiceConsent,
} from '@/lib/server/voice-clips';
import { VOICE_UPLOAD_MAX_BYTES } from '@/lib/voice-clips';

export const dynamic = 'force-dynamic';

const CLIP_ID = /^[0-9a-f-]{36}$/i;

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

async function withUser(
  req: NextRequest,
  run: (svc: AnyClient, userId: string) => Promise<NextResponse>
): Promise<NextResponse> {
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) return fail(auth.status ?? 401, String(auth.error));
  try {
    return await run(buildServiceClient(), auth.user.id);
  } catch (err) {
    console.error('[voice-clips]', err instanceof Error ? err.message : 'unknown');
    return fail(500, 'failed');
  }
}

/** Con `?clip=` l'audio di un brano; senza, il consenso e l'elenco. */
export async function GET(req: NextRequest) {
  return withUser(req, async (svc, userId) => {
    const clip = req.nextUrl.searchParams.get('clip');
    if (!clip) return NextResponse.json(await readVoiceClips(svc, userId));
    const audio = CLIP_ID.test(clip) ? await readVoiceClip(svc, userId, clip) : null;
    if (!audio) return fail(404, 'not_found');
    return new NextResponse(audio, {
      headers: { 'Content-Type': 'audio/ogg', 'Cache-Control': 'private, no-store' },
    });
  });
}

/** Consenso scritto: il nome firmato e il testo esatto che la persona ha letto. */
export async function PUT(req: NextRequest) {
  return withUser(req, async (svc, userId) => {
    const body = (await req.json().catch(() => null)) as { signedName?: unknown; language?: unknown } | null;
    const name = typeof body?.signedName === 'string' ? body.signedName.trim().replace(/\s+/g, ' ') : '';
    if (name.length < 3 || name.length > 200) return fail(400, 'invalid_name');
    if (typeof body?.language !== 'string' || !(body.language in translations)) return fail(400, 'invalid_language');
    const { voiceClips } = translations[body.language as Language];
    await grantVoiceConsent(svc, userId, name, voiceClips.consentText);
    return NextResponse.json(await readVoiceClips(svc, userId));
  });
}

export async function POST(req: NextRequest) {
  return withUser(req, async (svc, userId) => {
    const recording = Buffer.from(await req.arrayBuffer());
    if (!recording.length) return fail(400, 'empty');
    if (recording.length > VOICE_UPLOAD_MAX_BYTES) return fail(413, 'too_large');
    return NextResponse.json({ kept: await keepVoiceClip(svc, userId, recording) });
  });
}

/** Con `?clip=` un solo brano; senza, il ritiro del consenso e tutto il resto. */
export async function DELETE(req: NextRequest) {
  return withUser(req, async (svc, userId) => {
    const clip = req.nextUrl.searchParams.get('clip');
    if (!clip) await revokeVoiceConsent(svc, userId);
    else if (!CLIP_ID.test(clip) || !(await deleteVoiceClip(svc, userId, clip))) return fail(404, 'not_found');
    return NextResponse.json(await readVoiceClips(svc, userId));
  });
}
