import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { buildServiceClient } from '@/lib/server/service-client';
import { mintUmIdFor } from '@/lib/server/um-id-registry';
import { DECLARATION_REQUIRED_ERROR, ONE_BIOGRAPHY_PER_USER_ERROR } from '@/lib/biography-limits';
import { buildBiographyInsertPayload, type CreateBiographyBody } from '@/lib/server/biography-create-payload';

export async function POST(req: NextRequest) {
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: CreateBiographyBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const built = buildBiographyInsertPayload(auth.user.id, body, new Date().toISOString());
  if (!built.ok) {
    return NextResponse.json({ error: built.error }, { status: built.status });
  }
  const insertPayload = built.payload;

  // Senza la dichiarazione per questo tipo non si crea nulla: la guida riporta al passo che la chiede.
  const { data: profile, error: profileError } = await auth.anonClient
    .from('profiles')
    .select('legal_declaration_type, legal_declaration_accepted_at')
    .eq('id', auth.user.id)
    .maybeSingle();
  if (profileError) {
    console.error('[biography/create] profile', profileError.message);
    return NextResponse.json({ error: 'create_failed' }, { status: 500 });
  }
  if (
    !profile?.legal_declaration_accepted_at ||
    profile.legal_declaration_type !== insertPayload.biography_type
  ) {
    return NextResponse.json({ error: DECLARATION_REQUIRED_ERROR }, { status: 409 });
  }

  const { data, error } = await auth.anonClient
    .from('biographies')
    .insert(insertPayload)
    .select()
    .maybeSingle();

  if (error) {
    const message = error.message ?? '';
    if (message.includes('one_biography_per_user')) {
      return NextResponse.json({ error: ONE_BIOGRAPHY_PER_USER_ERROR }, { status: 409 });
    }
    if (message.includes('licenza registrata')) {
      return NextResponse.json({ error: message }, { status: 400 });
    }
    console.error('[biography/create]', message);
    return NextResponse.json({ error: 'create_failed' }, { status: 500 });
  }

  if (!data?.id) {
    return NextResponse.json({ error: 'Insert returned no row' }, { status: 500 });
  }

  // La biografia c'è già: se il conio non riesce lo rifà la pubblicazione, e qui non è un errore.
  try {
    const minted = await mintUmIdFor(buildServiceClient(), data.id as string);
    return NextResponse.json({ data: { ...data, um_id: minted.umIdNormalized } });
  } catch (err) {
    console.error('[biography/create] UM', err);
    return NextResponse.json({ data });
  }
}
