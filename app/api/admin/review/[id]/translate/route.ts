import { NextRequest, NextResponse } from 'next/server';
import { sortPassages, splitReviewBlocks } from '@/lib/review/highlight';
import { getCallerStaffContext, isStaffModerator } from '@/lib/server/admin-api-auth';
import { writeModerationMessage } from '@/lib/server/moderation-register';
import { buildTranslationParts, translatePassages, translateTexts } from '@/lib/server/review-translation';
import { findReaders } from '@/lib/server/reviewer-assignment';
import { fetchScreeningPublicText } from '@/lib/server/screening-public-text';
import { buildServiceClient } from '@/lib/server/service-client';
import type { Language } from '@/lib/i18n/translations';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

const TARGETS: readonly Language[] = ['it', 'en', 'fr', 'de'];
/** Solo ciò che aspetta una decisione: la traduzione non è un modo per leggere bozze private. */
const REVIEWABLE = new Set(['under_review', 'revision_pending_review', 'suspended_pending_verification']);

/**
 * Traduzione d'emergenza per chi rivede. Senza `part` la avvia: controlla se serve davvero, lascia
 * traccia nel caso e traduce i passaggi segnalati. Con `part` traduce una parte del testo.
 */
export async function POST(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const ctx = await getCallerStaffContext(req);
  if (!ctx || !isStaffModerator(ctx.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = (await req.json().catch(() => null)) as { target?: string; part?: number; confirmed?: boolean } | null;
  const target = body?.target as Language;
  if (!TARGETS.includes(target)) return NextResponse.json({ error: 'invalid_target' }, { status: 400 });

  try {
    const service = buildServiceClient();
    const { data: bio, error } = await service
      .from('biographies')
      .select('id, user_id, status, record_language_tag')
      .eq('id', params.id)
      .maybeSingle();
    if (error || !bio) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    if (!REVIEWABLE.has(bio.status)) return NextResponse.json({ error: 'not_in_review' }, { status: 409 });
    if (bio.user_id === ctx.userId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const language: string | null = bio.record_language_tag ?? null;
    const { readers } = await findReaders(service, { contentLanguage: language, authorId: bio.user_id });
    if (readers.some((r) => r.id === ctx.userId)) {
      return NextResponse.json({ error: 'reader_is_you' }, { status: 409 });
    }
    // C'è chi legge questa lingua: la via normale è affidargli il caso. Si procede solo se lo si conferma.
    if (readers.length > 0 && body?.confirmed !== true) {
      return NextResponse.json(
        { error: 'reader_available', readers: readers.map((r) => r.name ?? '').filter(Boolean) },
        { status: 409 }
      );
    }

    const { text } = await fetchScreeningPublicText(service, params.id, 'publication');
    const parts = buildTranslationParts(splitReviewBlocks(text));
    const usage = { userId: ctx.userId, biographyId: params.id };
    const noStore = { headers: { 'Cache-Control': 'no-store' } };

    if (body?.part !== undefined) {
      const items = Number.isInteger(body.part) ? parts[body.part] : undefined;
      if (!items) return NextResponse.json({ error: 'invalid_part' }, { status: 400 });
      const translated = await translateTexts(items.map((i) => i.text), target, language, usage);
      return NextResponse.json(
        { items: items.map((i, k) => ({ block: i.block, paragraph: i.paragraph, text: translated[k] })) },
        noStore
      );
    }

    const { data: report } = await service
      .from('moderation_reports')
      .select('id, ai_analysis')
      .eq('biography_id', params.id)
      .eq('origin', 'screening')
      .in('status', ['unassigned', 'assigned', 'in_review'])
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    // Senza un caso su cui lasciare traccia, la traduzione non parte.
    if (!report?.id) return NextResponse.json({ error: 'no_open_case' }, { status: 409 });
    await writeModerationMessage(service, {
      reportId: report.id,
      senderId: ctx.userId,
      internal: true,
      message:
        `Emergency machine translation used for this review (${language ?? 'unknown'} → ${target}). ` +
        (readers.length > 0
          ? `Reviewers who read this language existed and were judged unavailable: ${readers.map((r) => r.name || r.id).join(', ')}.`
          : 'No active reviewer reads this language.'),
    });

    const stored = (report.ai_analysis as { flagged_passages?: unknown } | null)?.flagged_passages;
    const passages = sortPassages(stored);
    return NextResponse.json(
      { parts: parts.length, passages: await translatePassages(passages, target, language, usage) },
      noStore
    );
  } catch (err) {
    console.error('[admin/review/translate]', err);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
