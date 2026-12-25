import { sendTemplateEmail } from '@/lib/server/email';
import type { AnyClient } from '@/lib/server/service-client';
import { normalizeEmailLocale } from '@shared/email/locale';

/** La copia parte alle 2:40 UTC e questo controllo alle 8:20: una copia sana ha meno di 6 ore. */
export const BACKUP_MAX_AGE_HOURS = 12;

/** Nome della cartella scritto da `run-backup-cron.sh`, per esempio 20261225T182921Z. */
export function backupTime(stamp: unknown): Date | null {
  const m = /^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/.exec(typeof stamp === 'string' ? stamp : '');
  const time = m ? new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z`) : null;
  return time && !Number.isNaN(time.getTime()) ? time : null;
}

/** Scrive agli amministratori, una volta al giorno, finché manca una copia recente. */
export async function checkBackup(
  svc: AnyClient,
  stamp: unknown,
  now = new Date()
): Promise<{ late: boolean; notified: number }> {
  const last = backupTime(stamp);
  if (last && now.getTime() - last.getTime() < BACKUP_MAX_AGE_HOURS * 3_600_000) {
    return { late: false, notified: 0 };
  }

  const { data, error } = await svc
    .from('profiles')
    .select('id, email, language')
    .in('role', ['admin', 'super_admin'])
    .eq('account_status', 'active');
  if (error) throw new Error(error.message);

  let notified = 0;
  for (const person of (data ?? []) as Array<{ id: string; email: string | null; language: string | null }>) {
    if (!person.email) continue;
    const locale = normalizeEmailLocale(person.language);
    try {
      await sendTemplateEmail({
        to: person.email,
        templateId: 'backup_late',
        locale,
        vars: {
          lastBackup: last
            ? new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Zurich' }).format(last)
            : undefined,
        },
        idempotencyKey: `backup-late/${person.id}/${now.toISOString().slice(0, 10)}`,
      });
      notified += 1;
    } catch (err) {
      console.error('[backup-check] email', err);
    }
  }
  return { late: true, notified };
}
