import type { AnyClient } from '@/lib/server/service-client';
import type { EmailLocale } from '@shared/email/types';

/** Testo di una notifica nelle quattro lingue: si sceglie quella di chi la riceve. */
export type LocalizedText = Record<EmailLocale, string>;

export function textFor(message: string | LocalizedText, locale: EmailLocale): string {
  return typeof message === 'string' ? message : message[locale] ?? message.en;
}

export const reviewLink = (biographyId: string) => `/admin/review?biography=${biographyId}`;
export const reportLink = (reportId: string) => `/admin/moderation?report=${reportId}`;

/** Scrive una notifica nell'app. Non solleva: restituisce il messaggio d'errore, già registrato. */
export async function insertNotification(
  client: AnyClient,
  params: { userId: string; message: string; link?: string | null }
): Promise<string | null> {
  if (!params.message.trim()) return null;
  const { error } = await client.from('user_notifications').insert({
    user_id: params.userId,
    message: params.message,
    ...(params.link ? { link: params.link } : {}),
  });
  if (error) console.error('[notifications] insert failed', error.message);
  return error?.message ?? null;
}

export const NOTICES = {
  autoPublished: {
    en: 'Your biography has been checked and published automatically.',
    it: 'La tua biografia è stata controllata e pubblicata automaticamente.',
    fr: 'Votre biographie a été contrôlée et publiée automatiquement.',
    de: 'Ihre Biografie wurde automatisch geprüft und veröffentlicht.',
  },
  underReview: {
    en: 'Your biography is waiting for a person to review it.',
    it: 'La tua biografia è in attesa di una revisione umana.',
    fr: 'Votre biographie est en attente d’une révision humaine.',
    de: 'Ihre Biografie wartet auf die Prüfung durch eine Person.',
  },
  authorCheck: {
    en: 'Your biography is almost ready: please look at a few points before it is published.',
    it: 'La tua biografia è quasi pronta: guarda alcuni punti prima della pubblicazione.',
    fr: 'Votre biographie est presque prête : regardez quelques points avant la publication.',
    de: 'Ihre Biografie ist fast fertig: Bitte sehen Sie sich vor der Veröffentlichung einige Stellen an.',
  },
  approved: {
    en: 'Your biography has been approved and published.',
    it: 'La tua biografia è stata approvata e pubblicata.',
    fr: 'Votre biographie a été approuvée et publiée.',
    de: 'Ihre Biografie wurde freigegeben und veröffentlicht.',
  },
  completionReminder: {
    en: 'The date to finish your biography is approaching. On the Home page you can choose what to do.',
    it: 'Si avvicina la data per concludere la tua biografia. Nella Home puoi scegliere che cosa fare.',
    fr: 'La date pour terminer votre biographie approche. Sur la page d’accueil, vous pouvez choisir quoi faire.',
    de: 'Das Datum für den Abschluss Ihrer Biografie rückt näher. Auf der Startseite können Sie wählen, was geschehen soll.',
  },
  completionPaused: {
    en: 'Your biography is paused. Nothing has been lost: choose on the Home page how to continue.',
    it: 'La tua biografia è in pausa. Nulla è andato perso: scegli nella Home come continuare.',
    fr: 'Votre biographie est en pause. Rien n’a été perdu : choisissez sur la page d’accueil comment continuer.',
    de: 'Ihre Biografie ist pausiert. Nichts ging verloren: Wählen Sie auf der Startseite, wie es weitergeht.',
  },
  returned: {
    en: 'Your biography needs some changes before it can be published.',
    it: 'La tua biografia ha bisogno di qualche modifica prima della pubblicazione.',
    fr: 'Votre biographie a besoin de quelques modifications avant sa publication.',
    de: 'Ihre Biografie braucht vor der Veröffentlichung noch einige Änderungen.',
  },
  suspended: {
    en: 'Your biography is no longer public: you have 14 days to send the document we asked for by email.',
    it: 'La tua biografia non è più pubblica: hai 14 giorni per inviare il documento che ti abbiamo chiesto per email.',
    fr: 'Votre biographie n’est plus publique : vous avez 14 jours pour envoyer le document demandé par e-mail.',
    de: 'Ihre Biografie ist nicht mehr öffentlich: Sie haben 14 Tage Zeit, das per E-Mail erbetene Dokument zu senden.',
  },
  completionExtended: {
    en: 'You have more time to finish your biography: the new date is on the Home page.',
    it: 'Hai altro tempo per concludere la tua biografia: la nuova data è nella Home.',
    fr: 'Vous avez plus de temps pour terminer votre biographie : la nouvelle date est sur la page d’accueil.',
    de: 'Sie haben mehr Zeit, Ihre Biografie abzuschliessen: Das neue Datum steht auf der Startseite.',
  },
  reviewAssigned: {
    en: 'A biography has been assigned to you for review.',
    it: 'Una biografia ti è stata assegnata per la revisione.',
    fr: 'Une biographie vous a été assignée pour révision.',
    de: 'Eine Biografie wurde Ihnen zur Überprüfung zugewiesen.',
  },
  revisionReceived: {
    en: 'An author sent the revision you asked for. The report is open again.',
    it: 'Un autore ha inviato la correzione che avevi chiesto. La segnalazione è di nuovo aperta.',
    fr: 'Un auteur a envoyé la révision que vous aviez demandée. Le signalement est de nouveau ouvert.',
    de: 'Eine Überarbeitung, um die Sie gebeten hatten, ist eingegangen. Die Meldung ist wieder offen.',
  },
  revisionRequested: {
    en: 'A revision was requested. You have 30 days.',
    it: 'È stata chiesta una revisione. Hai 30 giorni.',
    fr: 'Une révision a été demandée. Vous avez 30 jours.',
    de: 'Es wurde eine Überarbeitung angefordert. Sie haben 30 Tage Zeit.',
  },
  revisionOverdue: {
    en: 'The 30 days to send the revision have passed. The biography stays out of the public catalog.',
    it: 'I 30 giorni per inviare la revisione sono passati. La biografia resta fuori dal catalogo pubblico.',
    fr: 'Les 30 jours pour envoyer la révision sont passés. La biographie reste hors du catalogue public.',
    de: 'Die 30 Tage für die Überarbeitung sind abgelaufen. Die Biografie bleibt außerhalb des öffentlichen Katalogs.',
  },
  urgentReport: {
    en: 'High-priority report: the biography was suspended pending verification.',
    it: 'Segnalazione urgente: la biografia è stata sospesa in attesa di verifica.',
    fr: 'Signalement urgent : la biographie a été suspendue en attendant la vérification.',
    de: 'Dringende Meldung: Die Biografie wurde bis zur Klärung ausgesetzt.',
  },
  appealAccepted: {
    en: 'Your appeal was accepted.',
    it: 'Il tuo ricorso è stato accolto.',
    fr: 'Votre recours a été accepté.',
    de: 'Ihrem Einspruch wurde stattgegeben.',
  },
  appealRejected: {
    en: 'Your appeal was not accepted. The decision stays as it was.',
    it: 'Il tuo ricorso non è stato accolto. La decisione resta com’era.',
    fr: 'Votre recours n’a pas été accepté. La décision reste inchangée.',
    de: 'Ihrem Einspruch wurde nicht stattgegeben. Die Entscheidung bleibt bestehen.',
  },
} satisfies Record<string, LocalizedText>;

export function revisionReminderNotice(day: number): LocalizedText {
  return {
    en: `Reminder: day ${day} of the 30 to send the revision.`,
    it: `Promemoria: giorno ${day} dei 30 per inviare la revisione.`,
    fr: `Rappel : jour ${day} sur les 30 pour envoyer la révision.`,
    de: `Erinnerung: Tag ${day} von 30 für die Überarbeitung.`,
  };
}
