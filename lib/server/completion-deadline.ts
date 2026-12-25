import { randomBytes } from 'node:crypto';
import {
  COMPLETION_MONTHS,
  COMPLETION_PUBLISH_DAYS,
  addMonths,
  completionApplies,
  completionStage,
  pausedForDeadline,
  type CompletionChoice,
  type CompletionFields,
} from '@/lib/completion-deadline';
import { AUTHOR_TEXT_WRITABLE_STATUSES, canAuthorWriteText } from '@/lib/publication-state';
import { notifyAuthorPublicationEmail } from '@/lib/server/email/publication-helpers';
import { NOTICES } from '@/lib/server/notifications';
import type { AnyClient } from '@/lib/server/service-client';
import { resolveUserEmailLocale } from '@shared/email/locale';

const COLUMNS =
  'id, user_id, status, is_frozen, frozen_reason, visibility, share_token, published_at, translation_of, completion_due_at, completion_extended_at, completion_notices';

type Row = CompletionFields & {
  id: string;
  user_id: string;
  status: string;
  share_token: string | null;
  completion_due_at: string;
  completion_notices: number | null;
};

const PAUSED = { is_frozen: true, frozen_reason: 'deadline' };
const RESUMED = { is_frozen: false, frozen_at: null, frozen_reason: null };

/**
 * Lavoro quotidiano: avvisa a tre mesi, a un mese e alla scadenza; alla scadenza mette in pausa.
 * Non cambia mai la visibilità e non cancella nulla: decide sempre l'autore.
 */
export async function runCompletionDeadlines(
  svc: AnyClient,
  now = new Date()
): Promise<{ reminded: number; paused: number }> {
  const { data, error } = await svc
    .from('biographies')
    .select(COLUMNS)
    .not('completion_due_at', 'is', null)
    .lte('completion_due_at', addMonths(now, 3).toISOString())
    .is('published_at', null)
    .is('translation_of', null)
    .eq('is_frozen', false)
    .neq('visibility', 'link-only')
    .in('status', [...AUTHOR_TEXT_WRITABLE_STATUSES])
    .order('completion_due_at', { ascending: true })
    .limit(200);
  if (error) throw new Error(error.message);

  const summary = { reminded: 0, paused: 0 };
  for (const bio of (data ?? []) as Row[]) {
    const stage = completionStage(bio.completion_due_at, now);
    if (!stage || (stage < 3 && (bio.completion_notices ?? 0) >= stage)) continue;
    // La scadenza letta fa da condizione: se intanto l'autore ha scelto, qui non si tocca nulla.
    const { data: changed, error: updateError } = await svc
      .from('biographies')
      .update({
        completion_notices: stage,
        ...(stage === 3 ? { ...PAUSED, frozen_at: now.toISOString() } : {}),
      })
      .eq('id', bio.id)
      .eq('completion_due_at', bio.completion_due_at)
      .eq('is_frozen', false)
      .neq('visibility', 'link-only')
      .in('status', [...AUTHOR_TEXT_WRITABLE_STATUSES])
      .select('id');
    if (updateError) throw new Error(updateError.message);
    if (!changed?.length) continue;
    if (stage === 3) summary.paused += 1;
    else summary.reminded += 1;

    const { data: profile } = await svc.from('profiles').select('language').eq('id', bio.user_id).maybeSingle();
    const locale = resolveUserEmailLocale({
      profileLanguage: (profile as { language?: string | null } | null)?.language,
    });
    await notifyAuthorPublicationEmail({
      client: svc,
      authorId: bio.user_id,
      biographyId: bio.id,
      templateId: stage === 3 ? 'completion_paused' : 'completion_reminder',
      vars: {
        dueDate: new Date(bio.completion_due_at).toLocaleDateString(`${locale}-CH`, {
          dateStyle: 'long',
          timeZone: 'Europe/Zurich',
        }),
      },
      notificationMessage: stage === 3 ? NOTICES.completionPaused : NOTICES.completionReminder,
      idempotencyKey: `completion/${bio.id}/${bio.completion_due_at}/${stage}`,
    }).catch((err) => console.error('[completion-deadline] notice', bio.id, err));
  }
  return summary;
}

/** Lo staff concede altri 6 mesi, per esempio per malattia o lutto. Non consuma la proroga dell'autore. */
export async function grantMoreTime(
  svc: AnyClient,
  biographyId: string,
  now = new Date(),
  options: { onlyPaused?: boolean } = {}
): Promise<boolean> {
  const { data, error } = await svc.from('biographies').select(COLUMNS).eq('id', biographyId).maybeSingle();
  if (error) throw new Error(error.message);
  const bio = data as Row | null;
  if (!bio) return false;
  const paused = pausedForDeadline(bio);
  if (!paused && (options.onlyPaused || !completionApplies(bio))) return false;
  const start = new Date(Math.max(now.getTime(), Date.parse(bio.completion_due_at)));
  const { error: updateError } = await svc
    .from('biographies')
    .update({
      completion_due_at: addMonths(start, COMPLETION_MONTHS).toISOString(),
      completion_notices: null,
      ...(paused ? RESUMED : {}),
    })
    .eq('id', biographyId);
  if (updateError) throw new Error(updateError.message);
  return true;
}

/** Chi riceve una richiesta di correzioni non deve trovarsi in pausa il giorno dopo. */
export async function leaveTimeForCorrections(svc: AnyClient, biographyId: string, now = new Date()): Promise<void> {
  const until = new Date(now.getTime() + COMPLETION_PUBLISH_DAYS * 86_400_000).toISOString();
  const { error } = await svc
    .from('biographies')
    .update({ completion_due_at: until, completion_notices: 2 })
    .eq('id', biographyId)
    .is('published_at', null)
    .lt('completion_due_at', until);
  if (error) console.error('[completion-deadline] corrections', error.message);
}

export type ChoiceResult =
  | { ok: true; dueAt: string; shareToken: string | null }
  | { ok: false; status: number; error: 'not_found' | 'not_applicable' | 'already_extended' | 'conflict' };

/** La scelta dell'autore, prima della scadenza o durante la pausa. */
export async function applyCompletionChoice(
  svc: AnyClient,
  params: { biographyId: string; userId: string; choice: CompletionChoice; now?: Date }
): Promise<ChoiceResult> {
  const now = params.now ?? new Date();
  const { data, error } = await svc.from('biographies').select(COLUMNS).eq('id', params.biographyId).maybeSingle();
  if (error) throw new Error(error.message);
  const bio = data as Row | null;
  if (!bio || bio.user_id !== params.userId) return { ok: false, status: 404, error: 'not_found' };
  const paused = pausedForDeadline(bio);
  // Un blocco deciso dallo staff non si toglie da qui.
  if ((!paused && !completionApplies(bio)) || !canAuthorWriteText(bio.status, paused ? false : bio.is_frozen)) {
    return { ok: false, status: 409, error: 'not_applicable' };
  }

  const start = new Date(Math.max(now.getTime(), Date.parse(bio.completion_due_at)));
  let dueAt = bio.completion_due_at;
  let shareToken: string | null = null;
  const patch: Record<string, unknown> = { ...(paused ? RESUMED : {}) };

  if (params.choice === 'extend') {
    if (bio.completion_extended_at) return { ok: false, status: 409, error: 'already_extended' };
    dueAt = addMonths(start, COMPLETION_MONTHS).toISOString();
    Object.assign(patch, { completion_extended_at: now.toISOString(), completion_notices: null });
  } else if (params.choice === 'publish') {
    const until = new Date(now.getTime() + COMPLETION_PUBLISH_DAYS * 86_400_000).toISOString();
    if (until > new Date(dueAt).toISOString()) dueAt = until;
    // L'avviso «manca un mese» arriverebbe il giorno stesso della scelta.
    patch.completion_notices = 2;
  } else {
    shareToken = bio.share_token ?? randomBytes(24).toString('hex');
    Object.assign(patch, { visibility: 'link-only', share_token: shareToken, completion_notices: null });
  }
  patch.completion_due_at = dueAt;

  const { data: changed, error: updateError } = await svc
    .from('biographies')
    .update(patch)
    .eq('id', bio.id)
    .eq('completion_due_at', bio.completion_due_at)
    .eq('is_frozen', Boolean(bio.is_frozen))
    .select('id');
  if (updateError) throw new Error(updateError.message);
  if (!changed?.length) return { ok: false, status: 409, error: 'conflict' };
  return { ok: true, dueAt, shareToken };
}
