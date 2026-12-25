import { NextRequest, NextResponse } from 'next/server';
import { COMPLETION_CHOICES, type CompletionChoice } from '@/lib/completion-deadline';
import { applyCompletionChoice } from '@/lib/server/completion-deadline';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { buildServiceClient } from '@/lib/server/service-client';

export const dynamic = 'force-dynamic';

/** Che cosa fare della biografia alla fine dei 6 mesi: lo decide l'autore. */
export async function POST(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = (await req.json().catch(() => null)) as { choice?: string } | null;
  const choice = body?.choice as CompletionChoice;
  if (!COMPLETION_CHOICES.includes(choice)) {
    return NextResponse.json({ error: 'invalid_choice' }, { status: 400 });
  }
  try {
    const result = await applyCompletionChoice(buildServiceClient(), {
      biographyId: id,
      userId: auth.user.id,
      choice,
    });
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
    return NextResponse.json(result);
  } catch (err) {
    console.error('[completion-deadline] choice', err);
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
}
