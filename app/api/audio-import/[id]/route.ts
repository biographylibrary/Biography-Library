import { NextRequest, NextResponse } from 'next/server';
import { AUDIO_IMPORT_CHUNK_BYTES } from '@/lib/audio-import-limits';
import {
  discardImport,
  importDir,
  importState,
  readPart,
  receiveChunk,
  startConversion,
} from '@/lib/server/audio-import';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { assertAiFeaturesEnabled } from '@/lib/server/require-ai-features';
import { buildServiceClient } from '@/lib/server/service-client';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const fail = (status: number, error: string, extra: Record<string, unknown> = {}) =>
  NextResponse.json({ error, ...extra }, { status });

/** Ogni persona vede solo i propri file: il suo identificativo fa parte del nome della cartella. */
async function open(
  req: NextRequest,
  id: string
): Promise<{ response: NextResponse } | { dir: string; userId: string }> {
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) return { response: fail(401, 'unauthorized') };
  const dir = importDir(auth.user.id, id);
  return dir ? { dir, userId: auth.user.id } : { response: fail(400, 'invalid_id') };
}

/** Un pezzo del file, dal punto `offset`. */
export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const opened = await open(req, params.id);
  if ('response' in opened) return opened.response;
  const offset = Number(req.nextUrl.searchParams.get('offset'));
  if (!Number.isSafeInteger(offset) || offset < 0) return fail(400, 'invalid_offset');
  if (Number(req.headers.get('content-length') ?? 0) > AUDIO_IMPORT_CHUNK_BYTES) return fail(413, 'chunk_too_big');
  if (offset === 0) {
    const gate = await assertAiFeaturesEnabled(buildServiceClient(), opened.userId);
    if (!gate.ok) return fail(gate.status, gate.error);
  }
  const data = Buffer.from(await req.arrayBuffer());
  if (!data.length || data.length > AUDIO_IMPORT_CHUNK_BYTES) return fail(400, 'invalid_chunk');
  const result = await receiveChunk(opened.dir, opened.userId, offset, data);
  if (result.ok) return NextResponse.json({ received: result.received });
  return fail({ offset: 409, too_big: 413, busy: 503 }[result.error], result.error, { received: result.received });
}

/** Il file è arrivato tutto: comincia la conversione, che continua anche se il telefono si blocca. */
export async function POST(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const opened = await open(req, params.id);
  if ('response' in opened) return opened.response;
  return (await startConversion(opened.dir))
    ? NextResponse.json({ state: 'working' }, { status: 202 })
    : fail(404, 'not_found');
}

/** A che punto è la conversione oppure, con `part`, una parte pronta. */
export async function GET(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const opened = await open(req, params.id);
  if ('response' in opened) return opened.response;
  const headers = { 'Cache-Control': 'no-store' };
  const part = req.nextUrl.searchParams.get('part');
  if (part !== null) {
    const data = await readPart(opened.dir, Number(part));
    return data
      ? new NextResponse(new Uint8Array(data), { headers: { ...headers, 'Content-Type': 'audio/ogg' } })
      : fail(404, 'not_found');
  }
  const state = await importState(opened.dir);
  return state ? NextResponse.json(state, { headers }) : fail(404, 'not_found');
}

export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const opened = await open(req, params.id);
  if ('response' in opened) return opened.response;
  await discardImport(opened.dir);
  return NextResponse.json({ ok: true });
}
