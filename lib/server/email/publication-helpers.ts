import type { SupabaseClient } from '@supabase/supabase-js';
import { appealWindowOpen } from '@/lib/moderation/report-deadlines';
import { REFUSAL_DECISIONS } from '@/lib/publication-state';
import {
  notifyUserEmailAndInApp,
  sendTemplateEmail,
  type EmailTemplateId,
} from '@/lib/server/email';
import {
  NOTICES,
  insertNotification,
  reviewLink,
  textFor,
  type LocalizedText,
} from '@/lib/server/notifications';
import { resolveUserEmailLocale } from '@shared/email/locale';

type AnyClient = SupabaseClient<any, any, any>;

export async function fetchProfileEmailContext(
  client: AnyClient,
  userId: string,
): Promise<{ email: string | null; locale: string }> {
  const { data } = await client
    .from('profiles')
    .select('email, language')
    .eq('id', userId)
    .maybeSingle();
  return {
    email: (data as { email?: string | null } | null)?.email ?? null,
    locale: (data as { language?: string | null } | null)?.language ?? 'en',
  };
}

export async function fetchBiographyTitle(client: AnyClient, biographyId: string): Promise<string> {
  const { data } = await client
    .from('biographies')
    .select('title')
    .eq('id', biographyId)
    .maybeSingle();
  return (data as { title?: string } | null)?.title ?? '';
}

function editorUrl(biographyId: string): string | undefined {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? '';
  if (!base) return undefined;
  return `${base.replace(/\/$/, '')}/biography/${biographyId}/edit`;
}

/** Dove porta la notifica dell'autore, secondo che cosa può fare in quel momento. */
function authorLink(templateId: EmailTemplateId, biographyId: string): string {
  switch (templateId) {
    case 'publication_auto_published':
    case 'publication_published':
    case 'publication_published_warning':
    case 'admin_bio_force_published':
      return `/biography/${biographyId}/view`;
    case 'publication_returned':
    case 'publication_author_check':
    case 'report_revision_requested':
    case 'report_author_revision_reminder':
    case 'report_revision_overdue':
    case 'report_appeal_result':
    // Anche sospesa o rimossa: è lì che si legge che cosa fare e si presenta il ricorso.
    case 'report_immediate_author':
    case 'publication_removed':
    case 'admin_bio_set_draft':
    case 'admin_bio_restored':
    case 'admin_bio_unfrozen':
      return `/biography/${biographyId}/edit`;
    default:
      return '/dashboard';
  }
}

/**
 * Il ricorso esiste solo contro il rifiuto di una persona. Una rimozione automatica può seguire
 * un'approvazione recente: l'email non deve promettere ciò che `/api/moderation/appeal` rifiuta.
 */
async function removalVars(
  client: AnyClient,
  templateId: EmailTemplateId,
  biographyId: string,
): Promise<{ canAppeal?: 'yes' }> {
  if (templateId !== 'publication_removed') return {};
  const { data } = await client
    .from('moderation_reports')
    .select('decision, decided_at, appeal_status')
    .eq('biography_id', biographyId)
    .not('decided_at', 'is', null)
    .order('decided_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  const report = data as { decision: string | null; decided_at: string | null; appeal_status: string | null } | null;
  return report &&
    REFUSAL_DECISIONS.includes(report.decision ?? '') &&
    appealWindowOpen(report.decided_at, new Date(), report.appeal_status)
    ? { canAppeal: 'yes' }
    : {};
}

/**
 * Email e notifica all'autore, nella lingua del suo profilo. Non solleva: un'email che non
 * parte non deve interrompere una pubblicazione o una decisione già prese.
 */
export async function notifyAuthorPublicationEmail(params: {
  client: AnyClient;
  authorId: string;
  biographyId: string;
  templateId: EmailTemplateId;
  vars?: Record<string, string>;
  notificationMessage: string | LocalizedText;
  /** Solo se lo stesso avviso può partire due volte. Deve distinguere l'evento, non solo la biografia. */
  idempotencyKey?: string;
}): Promise<boolean> {
  try {
    const author = await fetchProfileEmailContext(params.client, params.authorId);
    const title = await fetchBiographyTitle(params.client, params.biographyId);
    const locale = resolveUserEmailLocale({ profileLanguage: author.locale });

    await notifyUserEmailAndInApp({
      supabase: params.client,
      userId: params.authorId,
      email: author.email,
      templateId: params.templateId,
      locale,
      vars: {
        biographyTitle: title,
        editorUrl: editorUrl(params.biographyId),
        ...(await removalVars(params.client, params.templateId, params.biographyId)),
        ...params.vars,
      },
      idempotencyKey: params.idempotencyKey,
      notificationMessage: textFor(params.notificationMessage, locale),
      link: authorLink(params.templateId, params.biographyId),
    });
    return true;
  } catch (err) {
    console.error('[publication-email] author', { templateId: params.templateId, biographyId: params.biographyId, err });
    return false;
  }
}

export type ReviewCause = 'flagged' | 'check_failed' | 'text_changed' | 'incomplete' | 'photos_unchecked' | 'author_request' | 'after_request';

/** Email e notifica a chi deve rivedere, con il motivo, la lingua e il collegamento al caso. Non solleva. */
export async function notifyReviewerAssignedEmail(params: {
  client: AnyClient;
  reviewerId: string;
  biographyId: string;
  reportId: string;
  contentLanguage: string;
  languageMatch: boolean;
  cause: ReviewCause;
}): Promise<boolean> {
  try {
    const reviewer = await fetchProfileEmailContext(params.client, params.reviewerId);
    const title = await fetchBiographyTitle(params.client, params.biographyId);
    const locale = resolveUserEmailLocale({ profileLanguage: reviewer.locale });

    const message = textFor(NOTICES.reviewAssigned, locale);
    await insertNotification(params.client, {
      userId: params.reviewerId,
      message: title ? `${message} «${title}»` : message,
      link: reviewLink(params.biographyId),
    });

    if (reviewer.email) {
      await sendTemplateEmail({
        to: reviewer.email,
        templateId: 'reviewer_assigned',
        locale,
        vars: {
          biographyTitle: title,
          reviewPath: reviewLink(params.biographyId),
          contentLanguage: params.contentLanguage,
          languageMatch: params.languageMatch ? 'yes' : 'no',
          reviewCause: params.cause,
        },
        idempotencyKey: `reviewer-assigned/${params.reviewerId}/${params.reportId}`,
      });
    }
    return true;
  } catch (err) {
    console.error('[publication-email] reviewer', { biographyId: params.biographyId, err });
    return false;
  }
}
