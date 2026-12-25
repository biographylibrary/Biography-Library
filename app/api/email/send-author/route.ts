import { NextRequest, NextResponse } from 'next/server';
import { getCallerStaffContext } from '@/lib/server/admin-api-auth';
import {
  sendTemplateEmail,
  normalizeEmailLocale,
  type EmailTemplateId,
} from '@/lib/server/email';
import { buildServiceClient } from '@/lib/server/review-submit-pipeline';
import { NOTICES, insertNotification, textFor } from '@/lib/server/notifications';
import { isPlatformStaffRole } from '@/lib/server/staff-roles';

const ALLOWED_TEMPLATES = new Set<EmailTemplateId>([
  'admin_bio_force_published',
  'admin_bio_set_draft',
  'admin_bio_removed',
  'admin_bio_restored',
  'admin_bio_frozen',
  'admin_bio_unfrozen',
  'publication_published',
  'publication_published_warning',
  'publication_returned',
  'publication_removed',
]);

export async function POST(req: NextRequest) {
  const ctx = await getCallerStaffContext(req);
  if (!ctx || !isPlatformStaffRole(ctx.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  let body: {
    userId?: string;
    email?: string;
    templateId?: EmailTemplateId;
    locale?: string;
    vars?: Record<string, string>;
    notificationMessage?: string;
    biographyId?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { userId, email, templateId, locale, vars, biographyId } = body;
  const notificationMessage = body.notificationMessage?.trim().slice(0, 4000);
  if (!userId || !templateId || !ALLOWED_TEMPLATES.has(templateId)) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const service = buildServiceClient();
  // Prima l'avviso nell'app, che la sessione dello staff non può scrivere per un'altra persona.
  // Email e avviso seguono la lingua di chi li riceve, non quella di chi ha deciso.
  const { data: profile } = await service
    .from('profiles')
    .select('email, language')
    .eq('id', userId)
    .maybeSingle();
  const resolvedEmail = email ?? (profile as { email?: string } | null)?.email ?? null;
  const resolvedLocale = normalizeEmailLocale(
    (profile as { language?: string } | null)?.language ?? locale ?? 'en'
  );

  let message = notificationMessage ?? '';
  if (templateId === 'publication_published') message = textFor(NOTICES.approved, resolvedLocale);
  if (templateId === 'publication_returned') {
    message = [textFor(NOTICES.returned, resolvedLocale), notificationMessage].filter(Boolean).join('\n');
  }
  if (message) {
    const error = await insertNotification(service, {
      userId,
      message,
      link: !biographyId
        ? null
        : templateId === 'publication_returned'
          ? `/biography/${biographyId}/edit`
          : templateId.startsWith('publication_published')
            ? `/biography/${biographyId}/view`
            : '/dashboard',
    });
    if (error) return NextResponse.json({ error: 'Failed to notify' }, { status: 500 });
  }

  const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? '';
  const editorUrl = biographyId && siteUrl ? `${siteUrl.replace(/\/$/, '')}/biography/${biographyId}/edit` : undefined;

  let biographyTitle = vars?.biographyTitle ?? '';
  if (biographyId && !biographyTitle) {
    const { data: bio } = await service
      .from('biographies')
      .select('title')
      .eq('id', biographyId)
      .maybeSingle();
    biographyTitle = (bio as { title?: string } | null)?.title ?? '';
  }

  try {
    if (resolvedEmail) {
      await sendTemplateEmail({
        to: resolvedEmail,
        templateId,
        locale: resolvedLocale,
        vars: { ...vars, biographyTitle, editorUrl },
        idempotencyKey: `${templateId}/${userId}/${biographyId ?? 'na'}/${Date.now()}`,
      });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[email/send-author]', err);
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
  }
}
