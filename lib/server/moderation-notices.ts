import { sendTemplateEmail, type EmailTemplateId } from '@/lib/server/email';
import { NOTICES, insertNotification, textFor, type LocalizedText } from '@/lib/server/notifications';
import { listActiveStaff } from '@/lib/server/reviewer-assignment';
import type { AnyClient } from '@/lib/server/service-client';
import { normalizeEmailLocale } from '@shared/email/locale';

export interface AuthorNotice {
  templateId: EmailTemplateId;
  text: LocalizedText;
}

/** Che cosa riceve l'autore dopo una decisione dello staff, nella sua lingua: email e avviso nell'app. */
export const AUTHOR_NOTICES = {
  approved: { templateId: 'publication_published', text: NOTICES.approved },
  publishedWarning: {
    templateId: 'publication_published_warning',
    text: {
      en: 'Your biography has been published. Please review our content guidelines for future reference.',
      it: 'La tua biografia è stata pubblicata. Ti invitiamo a rivedere le nostre linee guida.',
      fr: 'Votre biographie a été publiée. Veuillez consulter nos directives de contenu.',
      de: 'Ihre Biografie wurde veröffentlicht. Bitte lesen Sie unsere Inhaltsrichtlinien.',
    },
  },
  returned: { templateId: 'publication_returned', text: NOTICES.returned },
  revisionRequested: { templateId: 'report_revision_requested', text: NOTICES.revisionRequested },
  removed: {
    templateId: 'publication_removed',
    text: {
      en: 'Your biography has been removed and is no longer public.',
      it: 'La tua biografia è stata rimossa e non è più pubblica.',
      fr: 'Votre biographie a été retirée et n’est plus publique.',
      de: 'Ihre Biografie wurde entfernt und ist nicht mehr öffentlich.',
    },
  },
  publishedByStaff: {
    templateId: 'admin_bio_force_published',
    text: {
      en: 'Your biography has been published by an administrator.',
      it: 'La tua biografia è stata pubblicata da un amministratore.',
      fr: 'Votre biographie a été publiée par un administrateur.',
      de: 'Ihre Biografie wurde von einem Administrator veröffentlicht.',
    },
  },
  backToDraft: {
    templateId: 'admin_bio_set_draft',
    text: {
      en: 'Your biography has been returned to draft by an administrator.',
      it: 'La tua biografia è stata restituita come bozza da un amministratore.',
      fr: 'Votre biographie a été remise en brouillon par un administrateur.',
      de: 'Ihre Biografie wurde von einem Administrator als Entwurf zurückgesetzt.',
    },
  },
  restored: {
    templateId: 'admin_bio_restored',
    text: {
      en: 'Your biography has been restored. You can review and republish it.',
      it: 'La tua biografia è stata ripristinata. Puoi rivederla e ripubblicarla.',
      fr: 'Votre biographie a été restaurée. Vous pouvez la réviser et la republier.',
      de: 'Ihre Biografie wurde wiederhergestellt. Sie können sie überprüfen und erneut veröffentlichen.',
    },
  },
  frozen: {
    templateId: 'admin_bio_frozen',
    text: {
      en: 'Your biography has been frozen by an administrator and is now read-only.',
      it: 'La tua biografia è stata congelata da un amministratore ed è ora di sola lettura.',
      fr: 'Votre biographie a été gelée par un administrateur et est maintenant en lecture seule.',
      de: 'Ihre Biografie wurde von einem Administrator eingefroren und ist jetzt schreibgeschützt.',
    },
  },
  unfrozen: {
    templateId: 'admin_bio_unfrozen',
    text: {
      en: 'Your biography has been unfrozen by an administrator. You can now edit it again.',
      it: 'La tua biografia è stata scongelata da un amministratore. Puoi modificarla di nuovo.',
      fr: 'Votre biographie a été dégelée par un administrateur. Vous pouvez à nouveau la modifier.',
      de: 'Ihre Biografie wurde von einem Administrator aufgetaut. Sie können sie wieder bearbeiten.',
    },
  },
} satisfies Record<string, AuthorNotice>;

/** Avvisi all'arrivo di una segnalazione o di un ricorso. Quello all'autore non dice chi segnala né perché. */
export const REPORT_NOTICES = {
  authorReported: {
    en: 'We received a report about your biography. A person will review it; it stays public in the meantime.',
    it: 'Abbiamo ricevuto una segnalazione sulla tua biografia. Una persona la esaminerà; nel frattempo resta pubblica.',
    fr: 'Nous avons reçu un signalement sur votre biographie. Une personne l’examinera ; entre-temps, elle reste publique.',
    de: 'Wir haben eine Meldung zu Ihrer Biografie erhalten. Eine Person prüft sie; bis dahin bleibt die Biografie öffentlich.',
  },
  authorHidden: {
    en: 'Your biography is not public for now: we received a report and a person is checking it. You do not need to do anything.',
    it: 'La tua biografia per ora non è pubblica: abbiamo ricevuto una segnalazione e una persona la sta controllando. Non devi fare nulla.',
    fr: 'Votre biographie n’est pas publique pour l’instant : nous avons reçu un signalement et une personne l’examine. Vous n’avez rien à faire.',
    de: 'Ihre Biografie ist vorerst nicht öffentlich: Wir haben eine Meldung erhalten und eine Person prüft sie. Sie müssen nichts tun.',
  },
  staffHidden: {
    en: 'Urgent report: the biography is hidden until a person decides whether to remove it or publish it again.',
    it: 'Segnalazione urgente: la biografia è nascosta finché una persona non decide se rimuoverla o ripubblicarla.',
    fr: 'Signalement urgent : la biographie est masquée jusqu’à ce qu’une personne décide de la retirer ou de la republier.',
    de: 'Dringende Meldung: Die Biografie ist verborgen, bis eine Person entscheidet, ob sie entfernt oder wieder veröffentlicht wird.',
  },
  staffNew: {
    en: 'A new report is waiting for a decision.',
    it: 'Una nuova segnalazione aspetta una decisione.',
    fr: 'Un nouveau signalement attend une décision.',
    de: 'Eine neue Meldung wartet auf eine Entscheidung.',
  },
  staffAppeal: {
    en: 'An author filed an appeal: it is waiting for a decision.',
    it: 'Un autore ha presentato ricorso: aspetta una decisione.',
    fr: 'Un auteur a formé un recours : il attend une décision.',
    de: 'Ein Einspruch ist eingegangen und wartet auf eine Entscheidung.',
  },
} satisfies Record<string, LocalizedText>;

/** Aggiunge all'avviso le righe scritte dal revisore, uguali in ogni lingua. */
export function withLines(text: LocalizedText, lines: string[]): LocalizedText {
  const add = (base: string) => [base, ...lines].join('\n');
  return { en: add(text.en), it: add(text.it), fr: add(text.fr), de: add(text.de) };
}

/** Avviso nell'app ed email a tutto lo staff attivo. Un invio fallito non ferma gli altri. */
export async function notifyStaff(
  client: AnyClient,
  params: {
    message: LocalizedText;
    link: string;
    /** Chi ha appena registrato il caso lo conosce già. */
    except?: string | null;
    email: { templateId: EmailTemplateId; vars: Record<string, string>; key: string };
  },
): Promise<void> {
  for (const person of await listActiveStaff(client)) {
    if (person.id === params.except) continue;
    const locale = normalizeEmailLocale(person.language);
    await insertNotification(client, { userId: person.id, message: textFor(params.message, locale), link: params.link });
    if (!person.email) continue;
    try {
      await sendTemplateEmail({
        to: person.email,
        templateId: params.email.templateId,
        locale,
        vars: params.email.vars,
        idempotencyKey: `${params.email.key}/${person.id}`,
      });
    } catch (err) {
      console.error('[notify-staff]', params.email.templateId, err);
    }
  }
}
