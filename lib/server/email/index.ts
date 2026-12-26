import type { SupabaseClient } from '@supabase/supabase-js';
import { insertNotification } from '@/lib/server/notifications';
import { normalizeEmailLocale } from '@shared/email/locale';
import { sendTransactionalEmail } from '@shared/email/send';
import type { EmailTemplateId, EmailTemplateVars } from '@shared/email/types';

export type { EmailTemplateId, EmailTemplateVars };

export async function sendTemplateEmail(params: {
  to: string;
  templateId: EmailTemplateId;
  locale?: string | null;
  vars?: EmailTemplateVars;
  idempotencyKey?: string;
}): Promise<void> {
  const locale = normalizeEmailLocale(params.locale);
  await sendTransactionalEmail({
    to: params.to,
    templateId: params.templateId,
    locale,
    vars: params.vars,
    idempotencyKey: params.idempotencyKey,
  });
}

export async function notifyUserEmailAndInApp(params: {
  supabase: SupabaseClient;
  userId: string;
  email: string | null | undefined;
  templateId: EmailTemplateId;
  locale?: string | null;
  vars?: EmailTemplateVars;
  idempotencyKey?: string;
  notificationMessage: string;
  /** Percorso interno a cui porta la notifica nell'app. */
  link?: string | null;
}): Promise<void> {
  await insertNotification(params.supabase, {
    userId: params.userId,
    message: params.notificationMessage,
    link: params.link,
  });

  if (params.email) {
    await sendTemplateEmail({
      to: params.email,
      templateId: params.templateId,
      locale: params.locale,
      vars: params.vars,
      idempotencyKey: params.idempotencyKey,
    });
  }
}

/** Nella chiave: una seconda sospensione, un altro giorno, va comunicata di nuovo. */
const today = () => new Date().toISOString().slice(0, 10);

export async function sendAccountSuspendedEmail(to: string, locale?: string | null): Promise<void> {
  await sendTemplateEmail({ to, templateId: 'account_suspended', locale, idempotencyKey: `account-suspended/${to}/${today()}` });
}

export async function sendAccountReinstatedEmail(to: string, locale?: string | null): Promise<void> {
  await sendTemplateEmail({ to, templateId: 'account_reinstated', locale, idempotencyKey: `account-reinstated/${to}/${today()}` });
}

export async function sendAccountDeletedEmail(to: string, locale?: string | null): Promise<void> {
  await sendTemplateEmail({ to, templateId: 'account_deleted', locale, idempotencyKey: `account-deleted/${to}` });
}
