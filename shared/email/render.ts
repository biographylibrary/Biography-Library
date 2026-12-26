import { resolveSiteName, resolveSiteUrl } from './locale';
import type { EmailLocale, EmailTemplateId, EmailTemplateVars, RenderedEmail } from './types';
import { formatUmYear, umYearFromDate } from './um-year';

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function link(href: string, label: string): string {
  return `<a href="${esc(href)}" style="color:#121212;font-weight:600;">${esc(label)}</a>`;
}

const EMAIL_LOGO_WIDTH = 47;
const EMAIL_LOGO_HEIGHT = 56;

function emailLogoHtml(siteUrl: string, siteName: string): string {
  const logoUrl = `${siteUrl}/logo-email.png`;
  return `<p style="margin:0 0 24px;text-align:left;">
  <a href="${esc(siteUrl)}" style="text-decoration:none;display:inline-block;">
    <img src="${esc(logoUrl)}" alt="${esc(siteName)}" width="${EMAIL_LOGO_WIDTH}" height="${EMAIL_LOGO_HEIGHT}" style="display:block;border:0;outline:none;text-decoration:none;height:${EMAIL_LOGO_HEIGHT}px;width:${EMAIL_LOGO_WIDTH}px;">
  </a>
</p>`;
}

export function wrapEmailHtml(params: {
  siteName: string;
  siteUrl: string;
  locale: EmailLocale;
  bodyHtml: string;
}): string {
  const { siteName, siteUrl, locale, bodyHtml } = params;
  const umShort = formatUmYear(umYearFromDate(new Date()), 'short');
  const yearWord: Record<EmailLocale, string> = {
    en: 'Year',
    it: 'Anno',
    fr: 'An',
    de: 'Jahr',
  };
  const footerByLocale: Record<EmailLocale, string> = {
    en: `Hosted in Switzerland · ${yearWord.en} ${umShort}`,
    it: `Ospitato in Svizzera · ${yearWord.it} ${umShort}`,
    fr: `Hébergé en Suisse · ${yearWord.fr} ${umShort}`,
    de: `Gehostet in der Schweiz · ${yearWord.de} ${umShort}`,
  };
  return `<!DOCTYPE html>
<html lang="${locale}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f0e8;font-family:Georgia,'Times New Roman',serif;color:#121212;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f0e8;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border:1px solid #e8e0d4;border-radius:12px;padding:32px 28px;">
        <tr><td>
          ${emailLogoHtml(siteUrl, siteName)}
          ${bodyHtml}
          <hr style="border:none;border-top:1px solid #e8e0d4;margin:28px 0 16px;">
          <p style="margin:0;font-size:12px;color:#666;line-height:1.5;">
            ${esc(footerByLocale[locale])}<br>
            <a href="${esc(siteUrl)}" style="color:#666;">${esc(siteUrl.replace(/^https?:\/\//, ''))}</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

type InnerContent = { subject: string; paragraphs: string[] };

function inner(
  locale: EmailLocale,
  map: Record<EmailLocale, InnerContent>,
): InnerContent {
  return map[locale] ?? map.en;
}

function varsWithDefaults(
  vars: EmailTemplateVars,
  siteName: string,
  siteUrl: string,
): Record<string, string> {
  return {
    siteName,
    siteUrl,
    dashboardUrl: `${siteUrl}/dashboard`,
    workspaceUrl: `${siteUrl}/workspace`,
    echoUrl: `${siteUrl}/dashboard`,
    loginUrl: `${siteUrl}/login`,
    contactsUrl: 'https://biographylibrary.org/contacts',
    supportEmail: 'support@biographylibrary.org',
    moderationUrl: `${siteUrl}/admin/moderation`,
    caseUrl: `${siteUrl}${String(vars.casePath ?? '/admin/moderation')}`,
    reviewUrl: `${siteUrl}${String(vars.reviewPath ?? '/admin/review')}`,
    biographyTitle: String(vars.biographyTitle ?? ''),
    reviewerMessage: String(vars.reviewerMessage ?? ''),
    availableDate: String(vars.availableDate ?? ''),
    draftIteration: String(vars.draftIteration ?? '1'),
    editorUrl: String(vars.editorUrl ?? `${siteUrl}/dashboard`),
    confirmUrl: String(vars.confirmUrl ?? siteUrl),
    ...Object.fromEntries(
      Object.entries(vars).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)]),
    ),
  };
}

/** Sostituisce {nome} con il valore. Un segnaposto senza valore sparisce: non deve mai arrivare a chi legge. */
function fill(text: string, v: Record<string, string>, format: (value: string) => string): string {
  return text.replace(/\{([a-zA-Z]+)\}/g, (_match, key: string) => format(v[key] ?? ''));
}

function renderParagraphs(paragraphs: string[], v: Record<string, string>): string {
  return paragraphs
    .filter((p) => p.trim())
    .map((p) => {
      // I valori (titoli, note) li scrivono le persone: sono testo, mai codice della pagina.
      const text = p.startsWith('HTML:') ? p : fill(p, v, esc);
      if (text.startsWith('LINK:')) {
        const rest = text.slice(5);
        const pipe = rest.indexOf('|');
        const href = pipe >= 0 ? rest.slice(0, pipe) : rest;
        const label = pipe >= 0 ? rest.slice(pipe + 1) : rest;
        return `<p style="margin:0 0 16px;line-height:1.6;">${link(href, label)}</p>`;
      }
      if (text.startsWith('HTML:')) {
        return `<p style="margin:0 0 16px;line-height:1.6;">${text.slice(5)}</p>`;
      }
      return `<p style="margin:0 0 16px;line-height:1.6;">${text}</p>`;
    })
    .join('');
}

const REVIEW_CAUSE_TEXT: Record<string, Record<EmailLocale, string>> = {
  flagged: {
    en: 'The automatic check flagged one or more passages.',
    it: 'Il controllo automatico ha segnalato uno o più passaggi.',
    fr: 'Le contrôle automatique a signalé un ou plusieurs passages.',
    de: 'Die automatische Prüfung hat eine oder mehrere Stellen markiert.',
  },
  check_failed: {
    en: 'The automatic check did not work: the whole text needs to be read.',
    it: 'Il controllo automatico non è riuscito: va letto tutto il testo.',
    fr: 'Le contrôle automatique n’a pas abouti : il faut lire tout le texte.',
    de: 'Die automatische Prüfung ist fehlgeschlagen: Der ganze Text muss gelesen werden.',
  },
  text_changed: {
    en: 'The text changed while it was being checked.',
    it: 'Il testo è cambiato durante il controllo.',
    fr: 'Le texte a changé pendant le contrôle.',
    de: 'Der Text hat sich während der Prüfung geändert.',
  },
  incomplete: {
    en: 'The automatic check did not cover the whole text, which needs to be read in full.',
    it: 'Il controllo automatico non ha coperto tutto il testo, che va letto per intero.',
    fr: 'Le contrôle automatique n’a pas couvert tout le texte, qu’il faut lire en entier.',
    de: 'Die automatische Prüfung hat nicht den ganzen Text erfasst. Er muss vollständig gelesen werden.',
  },
  photos_unchecked: {
    en: 'The automatic check could not examine some photos: all the photos need to be looked at.',
    it: 'Il controllo automatico non è riuscito a esaminare alcune foto: vanno guardate tutte.',
    fr: 'Le contrôle automatique n’a pas pu examiner certaines photos : il faut toutes les regarder.',
    de: 'Die automatische Prüfung konnte einige Fotos nicht untersuchen: Alle Fotos müssen angesehen werden.',
  },
  after_request: {
    en: 'Changes had been requested: the automatic check found nothing, but a person must confirm the correction.',
    it: 'Erano state chieste modifiche: il controllo automatico non ha trovato nulla, ma la correzione va confermata da una persona.',
    fr: 'Des modifications avaient été demandées : le contrôle automatique n’a rien trouvé, mais une personne doit confirmer la correction.',
    de: 'Es waren Änderungen verlangt worden: Die automatische Prüfung hat nichts gefunden, aber eine Person muss die Korrektur bestätigen.',
  },
  author_request: {
    en: 'The automatic check has minor doubts and the author asked for a person to decide.',
    it: 'Il controllo automatico ha dubbi lievi e l’autore ha chiesto che decida una persona.',
    fr: 'Le contrôle automatique a des doutes légers et l’auteur a demandé qu’une personne décide.',
    de: 'Die automatische Prüfung hat leichte Zweifel, und es wurde um die Entscheidung einer Person gebeten.',
  },
};

function languageName(tag: string | undefined, locale: EmailLocale): string {
  if (!tag) return '';
  try {
    return new Intl.DisplayNames([locale], { type: 'language' }).of(tag) ?? tag;
  } catch {
    return tag;
  }
}

export function renderEmailTemplate(params: {
  templateId: EmailTemplateId;
  locale: EmailLocale;
  vars?: EmailTemplateVars;
  siteName?: string;
  siteUrl?: string;
}): RenderedEmail {
  const siteName = resolveSiteName(params.siteName);
  const siteUrl = resolveSiteUrl(params.siteUrl);
  const v = varsWithDefaults(params.vars ?? {}, siteName, siteUrl);
  const content = getTemplateInner(params.templateId, params.locale, v);
  const bodyHtml = renderParagraphs(content.paragraphs, v);
  return {
    subject: fill(content.subject, v, (value) => value.replace(/\s+/g, ' ').trim()),
    html: wrapEmailHtml({
      siteName,
      siteUrl,
      locale: params.locale,
      bodyHtml,
    }),
  };
}

function getTemplateInner(
  templateId: EmailTemplateId,
  locale: EmailLocale,
  v: Record<string, string>,
): InnerContent {
  switch (templateId) {
    case 'auth_confirm_signup':
      return inner(locale, {
        en: {
          subject: '{siteName} — Confirm your email',
          paragraphs: [
            'Hello,',
            'Thank you for signing up. Please confirm your email address to join the waitlist.',
            `LINK:${v.confirmUrl}|Confirm email address`,
            'If you did not create an account, you can ignore this message.',
          ],
        },
        it: {
          subject: '{siteName} — Conferma la tua email',
          paragraphs: [
            'Ciao,',
            'Grazie per esserti registrato. Conferma il tuo indirizzo email per entrare nella lista d’attesa.',
            `LINK:${v.confirmUrl}|Conferma indirizzo email`,
            'Se non hai creato un account, ignora questo messaggio.',
          ],
        },
        fr: {
          subject: '{siteName} — Confirmez votre email',
          paragraphs: [
            'Bonjour,',
            'Merci pour votre inscription. Veuillez confirmer votre adresse email pour rejoindre la liste d’attente.',
            `LINK:${v.confirmUrl}|Confirmer l'adresse email`,
            'Si vous n\'avez pas créé de compte, ignorez ce message.',
          ],
        },
        de: {
          subject: '{siteName} — E-Mail bestätigen',
          paragraphs: [
            'Hallo,',
            'Vielen Dank für Ihre Registrierung. Bitte bestätigen Sie Ihre E-Mail-Adresse, um auf die Warteliste zu kommen.',
            `LINK:${v.confirmUrl}|E-Mail-Adresse bestätigen`,
            'Wenn Sie kein Konto erstellt haben, ignorieren Sie diese Nachricht.',
          ],
        },
      });
    case 'auth_reset_password':
      return inner(locale, {
        en: {
          subject: '{siteName} — Reset your password',
          paragraphs: [
            'Hello,',
            'We received a request to reset your password.',
            `LINK:${v.confirmUrl}|Reset password`,
            'If you did not request this, you can ignore this email.',
          ],
        },
        it: {
          subject: '{siteName} — Reimposta la password',
          paragraphs: [
            'Ciao,',
            'Abbiamo ricevuto una richiesta di reimpostazione password.',
            `LINK:${v.confirmUrl}|Reimposta password`,
            'Se non l\'hai richiesto tu, ignora questa email.',
          ],
        },
        fr: {
          subject: '{siteName} — Réinitialiser votre mot de passe',
          paragraphs: [
            'Bonjour,',
            'Nous avons reçu une demande de réinitialisation de mot de passe.',
            `LINK:${v.confirmUrl}|Réinitialiser le mot de passe`,
            'Si vous n\'êtes pas à l\'origine de cette demande, ignorez cet email.',
          ],
        },
        de: {
          subject: '{siteName} — Passwort zurücksetzen',
          paragraphs: [
            'Hallo,',
            'Wir haben eine Anfrage zum Zurücksetzen Ihres Passworts erhalten.',
            `LINK:${v.confirmUrl}|Passwort zurücksetzen`,
            'Wenn Sie dies nicht angefordert haben, ignorieren Sie diese E-Mail.',
          ],
        },
      });
    case 'auth_email_change':
      return inner(locale, {
        en: {
          subject: '{siteName} — Confirm email change',
          paragraphs: ['Hello,', 'Please confirm your new email address.', `LINK:${v.confirmUrl}|Confirm new email`],
        },
        it: {
          subject: '{siteName} — Conferma cambio email',
          paragraphs: ['Ciao,', 'Conferma il tuo nuovo indirizzo email.', `LINK:${v.confirmUrl}|Conferma nuova email`],
        },
        fr: {
          subject: '{siteName} — Confirmer le changement d\'email',
          paragraphs: ['Bonjour,', 'Veuillez confirmer votre nouvelle adresse email.', `LINK:${v.confirmUrl}|Confirmer le nouvel email`],
        },
        de: {
          subject: '{siteName} — E-Mail-Änderung bestätigen',
          paragraphs: ['Hallo,', 'Bitte bestätigen Sie Ihre neue E-Mail-Adresse.', `LINK:${v.confirmUrl}|Neue E-Mail bestätigen`],
        },
      });
    case 'welcome':
      return inner(locale, {
        en: {
          subject: '{siteName} — Welcome! Here is how to get started',
          paragraphs: [
            'Hello,',
            'Welcome to Biography Library — a free, permanent, non-profit digital archive hosted in Switzerland where you can preserve your own story or that of a family member.',
            'HTML:<strong>Getting started</strong><br>1. Open the dashboard and create your biography.<br>2. Write on your single page — chapters are simply the titles you mark in the text — or talk to <strong>Echo</strong>, your AI guide (voice or text), who walks you through every step.',
            'HTML:<strong>Privacy</strong><br>You choose who can read it: only you, anyone who has the link, or everyone.',
            'HTML:<strong>Publishing</strong><br>When your text is ready, complete the final review by downloading the PDF draft → submit for approval → AI and human review → publication.',
            'HTML:<strong>Autobiography rules</strong><br>One biography per account. After the first published chapter, the next unlocks after 365 days.',
            `LINK:${v.workspaceUrl}|Go to workspace`,
          ],
        },
        it: {
          subject: '{siteName} — Benvenuto! Ecco come iniziare',
          paragraphs: [
            'Ciao,',
            'Benvenuto in Biography Library — un archivio digitale gratuito permanente e non profit, ospitato in Svizzera, dove puoi preservare la tua storia o quella di un familiare.',
            'HTML:<strong>Primi passi</strong><br>1. Apri la dashboard e crea la tua biografia.<br>2. Scrivi sul tuo foglio unico — i capitoli sono semplicemente i titoli che segni nel testo — oppure parla con <strong>Echo</strong>, la tua guida AI (voce o testo) che ti guida e aiuta passo passo.',
            'HTML:<strong>Privacy</strong><br>Scegli tu chi può leggerla: solo tu, chi ha il link oppure tutti.',
            'HTML:<strong>Pubblicazione</strong><br>Quando il testo è pronto fai la revisione finale scaricando la bozza in PDF → manda in approvazione → controllo con AI e umani → pubblicazione.',
            'HTML:<strong>Regole autobiografia</strong><br>Una biografia per account. Dopo il primo capitolo pubblicato, il successivo si sblocca dopo 365 giorni.',
            `LINK:${v.workspaceUrl}|Vai al workspace`,
          ],
        },
        fr: {
          subject: '{siteName} — Bienvenue ! Comment commencer',
          paragraphs: [
            'Bonjour,',
            'Bienvenue sur Biography Library — une archive numérique gratuite, permanente et à but non lucratif, hébergée en Suisse, où vous pouvez préserver votre histoire ou celle d\'un proche.',
            'HTML:<strong>Premiers pas</strong><br>1. Ouvrez le tableau de bord et créez votre biographie.<br>2. Écrivez sur votre page unique — les chapitres sont simplement les titres que vous marquez dans le texte — ou parlez à <strong>Echo</strong>, votre guide IA (voix ou texte), qui vous accompagne pas à pas.',
            'HTML:<strong>Confidentialité</strong><br>Vous choisissez qui peut la lire : vous uniquement, les personnes qui ont le lien ou tout le monde.',
            'HTML:<strong>Publication</strong><br>Quand le texte est prêt, effectuez la révision finale en téléchargeant le brouillon PDF → soumettez pour approbation → contrôle IA et humain → publication.',
            'HTML:<strong>Règles autobiographie</strong><br>Une biographie par compte. Après le premier chapitre publié, le suivant se débloque après 365 jours.',
            `LINK:${v.workspaceUrl}|Aller au workspace`,
          ],
        },
        de: {
          subject: '{siteName} — Willkommen! So starten Sie',
          paragraphs: [
            'Hallo,',
            'Willkommen bei Biography Library — einem kostenlosen, dauerhaften, gemeinnützigen digitalen Archiv in der Schweiz, in dem Sie Ihre Geschichte oder die eines Familienmitglieds bewahren können.',
            'HTML:<strong>Erste Schritte</strong><br>1. Öffnen Sie das Dashboard und erstellen Sie Ihre Biografie.<br>2. Schreiben Sie auf Ihrer einzigen Seite — Kapitel sind einfach die Titel, die Sie im Text setzen — oder sprechen Sie mit <strong>Echo</strong>, Ihrem KI-Guide (Sprache oder Text), der Sie Schritt für Schritt begleitet.',
            'HTML:<strong>Datenschutz</strong><br>Sie wählen, wer sie lesen kann: nur Sie, Personen mit dem Link oder alle.',
            'HTML:<strong>Veröffentlichung</strong><br>Wenn der Text bereit ist: Abschlussprüfung mit PDF-Entwurf → zur Freigabe einreichen → KI- und menschliche Prüfung → Veröffentlichung.',
            'HTML:<strong>Autobiografie-Regeln</strong><br>Eine Biografie pro Konto. Nach dem ersten veröffentlichten Kapitel wird das nächste nach 365 Tagen freigeschaltet.',
            `LINK:${v.workspaceUrl}|Zum Workspace`,
          ],
        },
      });
    case 'welcome_waitlist':
      return inner(locale, {
        en: {
          subject: '{siteName} — You are on the waitlist',
          paragraphs: [
            'Hello,',
            'Thank you for confirming your email. You are on the Biography Library waitlist. You will not need to register again.',
            'We will open the platform gradually, in order of registration date. You will receive another email when you have access.',
            'The platform is in beta: some parts may not work correctly.',
          ],
        },
        it: {
          subject: '{siteName} — Sei in lista d’attesa',
          paragraphs: [
            'Ciao,',
            'Grazie per aver confermato la tua email. Sei in lista d’attesa di Biography Library. Non dovrai registrarti di nuovo.',
            'Apriremo la piattaforma gradualmente, in base alla data di registrazione. Riceverai un’altra email quando avrai accesso.',
            'La piattaforma è in versione beta: alcune parti potrebbero non funzionare correttamente.',
          ],
        },
        fr: {
          subject: '{siteName} — Vous êtes sur la liste d’attente',
          paragraphs: [
            'Bonjour,',
            'Merci d’avoir confirmé votre e-mail. Vous êtes sur la liste d’attente de Biography Library. Vous n’aurez pas à vous inscrire à nouveau.',
            'Nous ouvrirons la plateforme progressivement, selon la date d’inscription. Vous recevrez un autre e-mail lorsque vous aurez accès.',
            'La plateforme est en version bêta : certaines parties peuvent ne pas fonctionner correctement.',
          ],
        },
        de: {
          subject: '{siteName} — Sie stehen auf der Warteliste',
          paragraphs: [
            'Hallo,',
            'Danke, dass Sie Ihre E-Mail bestätigt haben. Sie stehen auf der Warteliste von Biography Library. Sie müssen sich nicht erneut registrieren.',
            'Wir öffnen die Plattform schrittweise nach Anmeldedatum. Sie erhalten eine weitere E-Mail, sobald Sie Zugang haben.',
            'Die Plattform ist in der Beta: Einige Teile funktionieren möglicherweise nicht korrekt.',
          ],
        },
      });
    case 'waitlist_access_granted':
      return inner(locale, {
        en: {
          subject: '{siteName} — You now have access',
          paragraphs: [
            'Hello,',
            'You now have access to Biography Library.',
            'The platform is in beta: some parts may not work correctly.',
            'After every writing session, save a copy on your computer. In the editor, open Export and download a UTF-8 text file and a PDF.',
            'We welcome your feedback and reports of problems.',
            `LINK:${v.contactsUrl}|Contact us`,
            `LINK:${v.loginUrl}|Sign in`,
          ],
        },
        it: {
          subject: '{siteName} — Da ora hai accesso',
          paragraphs: [
            'Ciao,',
            'Da ora hai accesso a Biography Library.',
            'La piattaforma è in versione beta: alcune parti potrebbero non funzionare correttamente.',
            'Dopo ogni sessione di scrittura, salva una copia sul computer. Nell’editor apri Esporta e scarica un file di testo UTF-8 e un PDF.',
            'Ci fa piacere il tuo feedback e la segnalazione dei problemi.',
            `LINK:${v.contactsUrl}|Contattaci`,
            `LINK:${v.loginUrl}|Accedi`,
          ],
        },
        fr: {
          subject: '{siteName} — Vous avez désormais accès',
          paragraphs: [
            'Bonjour,',
            'Vous avez désormais accès à Biography Library.',
            'La plateforme est en version bêta : certaines parties peuvent ne pas fonctionner correctement.',
            'Après chaque session d’écriture, enregistrez une copie sur votre ordinateur. Dans l’éditeur, ouvrez Exporter et téléchargez un fichier texte UTF-8 et un PDF.',
            'Vos retours et signalements de problèmes sont les bienvenus.',
            `LINK:${v.contactsUrl}|Nous contacter`,
            `LINK:${v.loginUrl}|Se connecter`,
          ],
        },
        de: {
          subject: '{siteName} — Sie haben jetzt Zugang',
          paragraphs: [
            'Hallo,',
            'Sie haben jetzt Zugang zu Biography Library.',
            'Die Plattform ist in der Beta: Einige Teile funktionieren möglicherweise nicht korrekt.',
            'Speichern Sie nach jeder Schreibsitzung eine Kopie auf Ihrem Computer. Öffnen Sie im Editor Export und laden Sie eine UTF-8-Textdatei und ein PDF herunter.',
            'Wir freuen uns über Rückmeldungen und Hinweise auf Probleme.',
            `LINK:${v.contactsUrl}|Kontakt`,
            `LINK:${v.loginUrl}|Anmelden`,
          ],
        },
      });
    case 'account_suspended':
      return inner(locale, {
        en: { subject: '{siteName} — Account suspended', paragraphs: ['Hello,', 'Your account has been <strong>suspended</strong>. You cannot access the platform at this time.', 'If you need more information, write to {supportEmail}.'] },
        it: { subject: '{siteName} — Account sospeso', paragraphs: ['Gentile utente,', 'Il tuo account è stato <strong>sospeso</strong>. Non è al momento possibile accedere alla piattaforma.', 'Per informazioni scrivi a {supportEmail}.'] },
        fr: { subject: '{siteName} — Compte suspendu', paragraphs: ['Bonjour,', 'Votre compte a été <strong>suspendu</strong>. Vous ne pouvez pas accéder à la plateforme pour le moment.', 'Pour plus d’informations, écrivez à {supportEmail}.'] },
        de: { subject: '{siteName} — Konto gesperrt', paragraphs: ['Hallo,', 'Ihr Konto wurde <strong>gesperrt</strong>. Sie können derzeit nicht auf die Plattform zugreifen.', 'Für weitere Informationen schreiben Sie an {supportEmail}.'] },
      });
    case 'account_reinstated':
      return inner(locale, {
        en: { subject: '{siteName} — Account reinstated', paragraphs: ['Hello,', 'Your account has been <strong>reinstated</strong>. You can access the platform again.', `LINK:${v.loginUrl}|Sign in`] },
        it: { subject: '{siteName} — Account riattivato', paragraphs: ['Gentile utente,', 'Il tuo account è stato <strong>riattivato</strong>. Puoi nuovamente accedere alla piattaforma.', `LINK:${v.loginUrl}|Accedi`] },
        fr: { subject: '{siteName} — Compte réactivé', paragraphs: ['Bonjour,', 'Votre compte a été <strong>réactivé</strong>. Vous pouvez à nouveau accéder à la plateforme.', `LINK:${v.loginUrl}|Se connecter`] },
        de: { subject: '{siteName} — Konto reaktiviert', paragraphs: ['Hallo,', 'Ihr Konto wurde <strong>reaktiviert</strong>. Sie können wieder auf die Plattform zugreifen.', `LINK:${v.loginUrl}|Anmelden`] },
      });
    case 'account_deleted':
      return inner(locale, {
        en: { subject: '{siteName} — Account deleted', paragraphs: ['Hello,', 'Your account has been <strong>deleted</strong>. You will no longer be able to sign in with these credentials.'] },
        it: { subject: '{siteName} — Account cancellato', paragraphs: ['Gentile utente,', 'Il tuo account è stato <strong>cancellato</strong>. Non sarà più possibile accedere con queste credenziali.'] },
        fr: { subject: '{siteName} — Compte supprimé', paragraphs: ['Bonjour,', 'Votre compte a été <strong>supprimé</strong>. Vous ne pourrez plus vous connecter avec ces identifiants.'] },
        de: { subject: '{siteName} — Konto gelöscht', paragraphs: ['Hallo,', 'Ihr Konto wurde <strong>gelöscht</strong>. Eine Anmeldung mit diesen Zugangsdaten ist nicht mehr möglich.'] },
      });
    case 'publication_under_review':
      return inner(locale, {
        en: { subject: '{siteName} — Biography sent for review', paragraphs: ['Hello,', 'Your biography "{biographyTitle}" has been submitted for human review. We will notify you of the outcome.', `LINK:${v.dashboardUrl}|View dashboard`] },
        it: { subject: '{siteName} — Biografia inviata in revisione', paragraphs: ['Ciao,', 'La tua biografia "{biographyTitle}" è stata inviata a revisione umana. Ti avviseremo dell\'esito.', `LINK:${v.dashboardUrl}|Vai alla dashboard`] },
        fr: { subject: '{siteName} — Biographie envoyée en révision', paragraphs: ['Bonjour,', 'Votre biographie « {biographyTitle} » a été envoyée pour révision humaine. Nous vous informerons du résultat.', `LINK:${v.dashboardUrl}|Voir le tableau de bord`] },
        de: { subject: '{siteName} — Biografie zur Prüfung eingereicht', paragraphs: ['Hallo,', 'Ihre Biografie „{biographyTitle}" wurde zur manuellen Prüfung eingereicht. Wir informieren Sie über das Ergebnis.', `LINK:${v.dashboardUrl}|Dashboard anzeigen`] },
      });
    case 'publication_auto_published':
      return inner(locale, {
        en: { subject: '{siteName} — Your biography is published', paragraphs: ['Hello,', 'Your biography "{biographyTitle}" passed automated review and is now published.', `LINK:${v.dashboardUrl}|View dashboard`] },
        it: { subject: '{siteName} — La tua biografia è pubblicata', paragraphs: ['Ciao,', 'La tua biografia "{biographyTitle}" ha superato la revisione automatica ed è ora pubblicata.', `LINK:${v.dashboardUrl}|Vai alla dashboard`] },
        fr: { subject: '{siteName} — Votre biographie est publiée', paragraphs: ['Bonjour,', 'Votre biographie « {biographyTitle} » a passé la révision automatique et est maintenant publiée.', `LINK:${v.dashboardUrl}|Voir le tableau de bord`] },
        de: { subject: '{siteName} — Ihre Biografie ist veröffentlicht', paragraphs: ['Hallo,', 'Ihre Biografie „{biographyTitle}" hat die automatische Prüfung bestanden und ist jetzt veröffentlicht.', `LINK:${v.dashboardUrl}|Dashboard anzeigen`] },
      });
    case 'publication_published':
      return inner(locale, {
        en: { subject: '{siteName} — Your biography is published', paragraphs: ['Hello,', 'Your biography "{biographyTitle}" has been reviewed and published.', `LINK:${v.dashboardUrl}|View dashboard`] },
        it: { subject: '{siteName} — La tua biografia è pubblicata', paragraphs: ['Ciao,', 'La tua biografia "{biographyTitle}" è stata revisionata e pubblicata.', `LINK:${v.dashboardUrl}|Vai alla dashboard`] },
        fr: { subject: '{siteName} — Votre biographie est publiée', paragraphs: ['Bonjour,', 'Votre biographie « {biographyTitle} » a été examinée et publiée.', `LINK:${v.dashboardUrl}|Voir le tableau de bord`] },
        de: { subject: '{siteName} — Ihre Biografie ist veröffentlicht', paragraphs: ['Hallo,', 'Ihre Biografie „{biographyTitle}" wurde geprüft und veröffentlicht.', `LINK:${v.dashboardUrl}|Dashboard anzeigen`] },
      });
    case 'publication_published_warning':
      return inner(locale, {
        en: { subject: '{siteName} — Biography published with notice', paragraphs: ['Hello,', 'Your biography "{biographyTitle}" has been published. Please review our content guidelines for future reference.', `LINK:${v.dashboardUrl}|View dashboard`] },
        it: { subject: '{siteName} — Biografia pubblicata con avviso', paragraphs: ['Ciao,', 'La tua biografia "{biographyTitle}" è stata pubblicata. Ti invitiamo a rivedere le nostre linee guida.', `LINK:${v.dashboardUrl}|Vai alla dashboard`] },
        fr: { subject: '{siteName} — Biographie publiée avec avertissement', paragraphs: ['Bonjour,', 'Votre biographie « {biographyTitle} » a été publiée. Veuillez consulter nos directives de contenu.', `LINK:${v.dashboardUrl}|Voir le tableau de bord`] },
        de: { subject: '{siteName} — Biografie mit Hinweis veröffentlicht', paragraphs: ['Hallo,', 'Ihre Biografie „{biographyTitle}" wurde veröffentlicht. Bitte lesen Sie unsere Inhaltsrichtlinien.', `LINK:${v.dashboardUrl}|Dashboard anzeigen`] },
      });
    case 'publication_returned':
      return inner(locale, {
        en: { subject: '{siteName} — Biography returned for edits', paragraphs: ['Hello,', 'Your biography "{biographyTitle}" needs changes before it can be published.', v.reviewerMessage ? `HTML:<strong>Reviewer note:</strong> ${esc(v.reviewerMessage)}` : '', `LINK:${v.editorUrl}|Open editor`] },
        it: { subject: '{siteName} — Biografia restituita per modifiche', paragraphs: ['Ciao,', 'La tua biografia "{biographyTitle}" richiede modifiche prima della pubblicazione.', v.reviewerMessage ? `HTML:<strong>Nota del revisore:</strong> ${esc(v.reviewerMessage)}` : '', `LINK:${v.editorUrl}|Apri editor`] },
        fr: { subject: '{siteName} — Biographie renvoyée pour modifications', paragraphs: ['Bonjour,', 'Votre biographie « {biographyTitle} » nécessite des modifications avant publication.', v.reviewerMessage ? `HTML:<strong>Note du réviseur :</strong> ${esc(v.reviewerMessage)}` : '', `LINK:${v.editorUrl}|Ouvrir l'éditeur`] },
        de: { subject: '{siteName} — Biografie zur Überarbeitung zurückgegeben', paragraphs: ['Hallo,', 'Ihre Biografie „{biographyTitle}" benötigt Änderungen vor der Veröffentlichung.', v.reviewerMessage ? `HTML:<strong>Hinweis des Prüfers:</strong> ${esc(v.reviewerMessage)}` : '', `LINK:${v.editorUrl}|Editor öffnen`] },
      });
    case 'publication_author_check':
      return inner(locale, {
        en: { subject: '{siteName} — A few points to check before publication', paragraphs: ['Hello,', 'Your biography "{biographyTitle}" is almost ready. The automatic check has a few minor doubts, so it has not been published yet.', 'Open it to see them. You can change those points and send it again, or ask a person to review it as it is.', `LINK:${v.editorUrl}|Open the biography`] },
        it: { subject: '{siteName} — Alcuni punti da guardare prima della pubblicazione', paragraphs: ['Ciao,', 'La tua biografia "{biographyTitle}" è quasi pronta. Il controllo automatico ha qualche dubbio lieve, quindi non è ancora stata pubblicata.', 'Aprila per vederli. Puoi correggere quei punti e inviarla di nuovo, oppure chiedere che una persona la legga così com’è.', `LINK:${v.editorUrl}|Apri la biografia`] },
        fr: { subject: '{siteName} — Quelques points à regarder avant la publication', paragraphs: ['Bonjour,', 'Votre biographie « {biographyTitle} » est presque prête. Le contrôle automatique a quelques doutes légers : elle n’a donc pas encore été publiée.', 'Ouvrez-la pour les voir. Vous pouvez corriger ces points et l’envoyer à nouveau, ou demander qu’une personne la lise telle quelle.', `LINK:${v.editorUrl}|Ouvrir la biographie`] },
        de: { subject: '{siteName} — Einige Stellen vor der Veröffentlichung ansehen', paragraphs: ['Hallo,', 'Ihre Biografie „{biographyTitle}“ ist fast fertig. Die automatische Prüfung hat einige leichte Zweifel, deshalb wurde sie noch nicht veröffentlicht.', 'Öffnen Sie sie, um sie zu sehen. Sie können diese Stellen ändern und sie erneut senden oder darum bitten, dass eine Person sie so liest, wie sie ist.', `LINK:${v.editorUrl}|Biografie öffnen`] },
      });
    case 'completion_reminder':
      return inner(locale, {
        en: { subject: '{siteName} — Your biography: date to remember, {dueDate}', paragraphs: ['Hello,', 'Thank you for writing "{biographyTitle}". You have until {dueDate} to finish it.', 'You can publish it for everyone, share it only with people who have the link, or take six more months. We hope you will choose to publish it: every life deserves to be remembered.', 'The choice is always yours. We will not share or delete anything without you.', `LINK:${v.dashboardUrl}|Open the Home page`] },
        it: { subject: '{siteName} — La tua biografia: una data da ricordare, {dueDate}', paragraphs: ['Ciao,', 'Grazie per aver scritto "{biographyTitle}". Hai tempo fino al {dueDate} per concluderla.', 'Puoi pubblicarla per tutti, condividerla solo con chi ha il link oppure prendere altri sei mesi. Speriamo che tu scelga di pubblicarla: ogni vita merita di essere ricordata.', 'Scegli sempre tu. Senza di te non condividiamo e non cancelliamo nulla.', `LINK:${v.dashboardUrl}|Apri la Home`] },
        fr: { subject: '{siteName} — Votre biographie : une date à retenir, {dueDate}', paragraphs: ['Bonjour,', 'Merci d’avoir écrit « {biographyTitle} ». Vous avez jusqu’au {dueDate} pour la terminer.', 'Vous pouvez la publier pour tout le monde, la partager seulement avec les personnes qui ont le lien, ou prendre six mois de plus. Nous espérons que vous choisirez de la publier : chaque vie mérite qu’on s’en souvienne.', 'Le choix vous appartient toujours. Sans vous, nous ne partageons et ne supprimons rien.', `LINK:${v.dashboardUrl}|Ouvrir l’accueil`] },
        de: { subject: '{siteName} — Ihre Biografie: ein wichtiges Datum, {dueDate}', paragraphs: ['Guten Tag,', 'Danke, dass Sie „{biographyTitle}“ geschrieben haben. Sie haben bis zum {dueDate} Zeit, sie abzuschliessen.', 'Sie können sie für alle veröffentlichen, nur mit Personen teilen, die den Link haben, oder sechs weitere Monate nehmen. Wir hoffen, dass Sie sie veröffentlichen: Jedes Leben verdient es, in Erinnerung zu bleiben.', 'Die Wahl liegt immer bei Ihnen. Ohne Sie teilen und löschen wir nichts.', `LINK:${v.dashboardUrl}|Startseite öffnen`] },
      });
    case 'completion_paused':
      return inner(locale, {
        en: { subject: '{siteName} — Your biography is paused: what would you like to do?', paragraphs: ['Hello,', 'The time to finish "{biographyTitle}" is over, so it is now paused. Nothing has been lost or shared: you can still read and download it.', 'To continue, choose on the Home page: publish it for everyone, share it with people who have the link, or take six more months if you have not already done so.', 'If illness or bereavement stopped you, write to {supportEmail}: we will find the time you need.', `LINK:${v.dashboardUrl}|Choose on the Home page`] },
        it: { subject: '{siteName} — La tua biografia è in pausa: che cosa vuoi fare?', paragraphs: ['Ciao,', 'Il tempo per concludere "{biographyTitle}" è finito, quindi ora è in pausa. Nulla è andato perso e nulla è stato condiviso: puoi ancora leggerla e scaricarla.', 'Per continuare scegli nella Home: pubblicarla per tutti, condividerla con chi ha il link oppure prendere altri sei mesi, se non l’hai già fatto.', 'Se ti ha fermato una malattia o un lutto, scrivi a {supportEmail}: troveremo il tempo che ti serve.', `LINK:${v.dashboardUrl}|Scegli nella Home`] },
        fr: { subject: '{siteName} — Votre biographie est en pause : que souhaitez-vous faire ?', paragraphs: ['Bonjour,', 'Le temps pour terminer « {biographyTitle} » est écoulé : elle est donc en pause. Rien n’a été perdu ni partagé : vous pouvez toujours la lire et la télécharger.', 'Pour continuer, choisissez sur la page d’accueil : la publier pour tout le monde, la partager avec les personnes qui ont le lien, ou prendre six mois de plus si vous ne l’avez pas encore fait.', 'Si une maladie ou un deuil vous a arrêté dans votre récit, écrivez à {supportEmail} : nous trouverons le temps qu’il vous faut.', `LINK:${v.dashboardUrl}|Choisir sur la page d’accueil`] },
        de: { subject: '{siteName} — Ihre Biografie ist pausiert: Was möchten Sie tun?', paragraphs: ['Guten Tag,', 'Die Zeit, um „{biographyTitle}“ abzuschliessen, ist abgelaufen. Die Biografie ist deshalb pausiert. Nichts ging verloren und nichts wurde geteilt: Sie können sie weiterhin lesen und herunterladen.', 'Um fortzufahren, wählen Sie auf der Startseite: für alle veröffentlichen, mit Personen teilen, die den Link haben, oder sechs weitere Monate nehmen, falls Sie das noch nicht getan haben.', 'Wenn Krankheit oder Trauer Sie aufgehalten haben, schreiben Sie an {supportEmail}: Wir finden die Zeit, die Sie brauchen.', `LINK:${v.dashboardUrl}|Auf der Startseite wählen`] },
      });
    case 'publication_removed': {
      // Il ricorso c'è solo contro la decisione di una persona: chi invia lo dice con canAppeal.
      const appeal = (text: string, label: string) =>
        v.canAppeal === 'yes' ? [text, `LINK:${v.editorUrl}|${label}`] : [];
      return inner(locale, {
        en: { subject: '{siteName} — Biography removed', paragraphs: ['Hello,', 'Your biography "{biographyTitle}" has been removed and is no longer publicly visible.', ...appeal('You can appeal once, within 14 days of the decision, from the page of the biography.', 'File an appeal'), `LINK:${v.contactsUrl}|Contact support`] },
        it: { subject: '{siteName} — Biografia rimossa', paragraphs: ['Ciao,', 'La tua biografia "{biographyTitle}" è stata rimossa e non è più visibile pubblicamente.', ...appeal('Puoi fare ricorso una sola volta, entro 14 giorni dalla decisione, dalla pagina della biografia.', 'Presenta ricorso'), `LINK:${v.contactsUrl}|Contatta il supporto`] },
        fr: { subject: '{siteName} — Biographie supprimée', paragraphs: ['Bonjour,', 'Votre biographie « {biographyTitle} » a été supprimée et n\'est plus visible publiquement.', ...appeal('Vous pouvez former un recours une seule fois, dans les 14 jours suivant la décision, depuis la page de la biographie.', 'Former un recours'), `LINK:${v.contactsUrl}|Contacter le support`] },
        de: { subject: '{siteName} — Biografie entfernt', paragraphs: ['Hallo,', 'Ihre Biografie „{biographyTitle}" wurde entfernt und ist nicht mehr öffentlich sichtbar.', ...appeal('Sie können einmal Einspruch einlegen, innerhalb von 14 Tagen nach der Entscheidung, auf der Seite der Biografie.', 'Einspruch einlegen'), `LINK:${v.contactsUrl}|Support kontaktieren`] },
      });
    }
    case 'reviewer_assigned': {
      const cause = REVIEW_CAUSE_TEXT[v.reviewCause]?.[locale] ?? '';
      const language = languageName(v.contentLanguage, locale);
      const noReader = v.languageMatch === 'no';
      return inner(locale, {
        en: { subject: '{siteName} — Biography to review: {biographyTitle}', paragraphs: ['Hello,', 'A biography has been assigned to you for review: "{biographyTitle}".', cause, language ? `Language of the text: ${language}.` : '', noReader ? 'No reviewer reads this language. If you do not know it well, ask someone who does. In an emergency, the page where you read the text can translate it.' : '', `LINK:${v.reviewUrl}|Open the biography to review`] },
        it: { subject: '{siteName} — Biografia da rivedere: {biographyTitle}', paragraphs: ['Ciao,', 'Ti è stata assegnata una biografia da rivedere: "{biographyTitle}".', cause, language ? `Lingua del testo: ${language}.` : '', noReader ? 'Nessun revisore legge questa lingua. Se non la conosci bene, chiedi a chi la conosce. In caso di emergenza, la pagina di lettura può tradurre il testo.' : '', `LINK:${v.reviewUrl}|Apri la biografia da rivedere`] },
        fr: { subject: '{siteName} — Biographie à réviser : {biographyTitle}', paragraphs: ['Bonjour,', 'Une biographie vous a été assignée pour révision : « {biographyTitle} ».', cause, language ? `Langue du texte : ${language}.` : '', noReader ? 'Aucun réviseur ne lit cette langue. Si vous ne la connaissez pas bien, demandez à quelqu’un qui la connaît. En cas d’urgence, la page de lecture peut traduire le texte.' : '', `LINK:${v.reviewUrl}|Ouvrir la biographie à réviser`] },
        de: { subject: '{siteName} — Biografie zu prüfen: {biographyTitle}', paragraphs: ['Hallo,', 'Ihnen wurde eine Biografie zur Prüfung zugewiesen: „{biographyTitle}“.', cause, language ? `Sprache des Textes: ${language}.` : '', noReader ? 'Niemand im Team liest diese Sprache. Wenn Sie sie nicht gut beherrschen, fragen Sie jemanden, der sie kennt. Im Notfall kann die Leseseite den Text übersetzen.' : '', `LINK:${v.reviewUrl}|Biografie zur Prüfung öffnen`] },
      });
    }
    case 'admin_bio_force_published':
      return inner(locale, {
        en: { subject: '{siteName} — Biography published by admin', paragraphs: ['Hello,', 'Your biography "{biographyTitle}" has been published by an administrator.', `LINK:${v.dashboardUrl}|View dashboard`] },
        it: { subject: '{siteName} — Biografia pubblicata dall\'admin', paragraphs: ['Ciao,', 'La tua biografia "{biographyTitle}" è stata pubblicata da un amministratore.', `LINK:${v.dashboardUrl}|Vai alla dashboard`] },
        fr: { subject: '{siteName} — Biographie publiée par l\'admin', paragraphs: ['Bonjour,', 'Votre biographie « {biographyTitle} » a été publiée par un administrateur.', `LINK:${v.dashboardUrl}|Voir le tableau de bord`] },
        de: { subject: '{siteName} — Biografie vom Admin veröffentlicht', paragraphs: ['Hallo,', 'Ihre Biografie „{biographyTitle}" wurde von einem Administrator veröffentlicht.', `LINK:${v.dashboardUrl}|Dashboard anzeigen`] },
      });
    case 'admin_bio_set_draft':
      return inner(locale, {
        en: { subject: '{siteName} — Biography returned to draft', paragraphs: ['Hello,', 'Your biography "{biographyTitle}" has been returned to draft by an administrator.', `LINK:${v.editorUrl}|Open editor`] },
        it: { subject: '{siteName} — Biografia riportata in bozza', paragraphs: ['Ciao,', 'La tua biografia "{biographyTitle}" è stata restituita come bozza da un amministratore.', `LINK:${v.editorUrl}|Apri editor`] },
        fr: { subject: '{siteName} — Biographie remise en brouillon', paragraphs: ['Bonjour,', 'Votre biographie « {biographyTitle} » a été remise en brouillon par un administrateur.', `LINK:${v.editorUrl}|Ouvrir l'éditeur`] },
        de: { subject: '{siteName} — Biografie als Entwurf zurückgesetzt', paragraphs: ['Hallo,', 'Ihre Biografie „{biographyTitle}" wurde von einem Administrator als Entwurf zurückgesetzt.', `LINK:${v.editorUrl}|Editor öffnen`] },
      });
    case 'admin_bio_restored':
      return inner(locale, {
        en: { subject: '{siteName} — Biography restored', paragraphs: ['Hello,', 'Your biography "{biographyTitle}" has been restored. You can review and republish it.', `LINK:${v.editorUrl}|Open editor`] },
        it: { subject: '{siteName} — Biografia ripristinata', paragraphs: ['Ciao,', 'La tua biografia "{biographyTitle}" è stata ripristinata. Puoi rivederla e ripubblicarla.', `LINK:${v.editorUrl}|Apri editor`] },
        fr: { subject: '{siteName} — Biographie restaurée', paragraphs: ['Bonjour,', 'Votre biographie « {biographyTitle} » a été restaurée. Vous pouvez la réviser et la republier.', `LINK:${v.editorUrl}|Ouvrir l'éditeur`] },
        de: { subject: '{siteName} — Biografie wiederhergestellt', paragraphs: ['Hallo,', 'Ihre Biografie „{biographyTitle}" wurde wiederhergestellt. Sie können sie überprüfen und erneut veröffentlichen.', `LINK:${v.editorUrl}|Editor öffnen`] },
      });
    case 'admin_bio_frozen':
      return inner(locale, {
        en: { subject: '{siteName} — Biography frozen', paragraphs: ['Hello,', 'Your biography "{biographyTitle}" has been frozen and is now read-only.', `LINK:${v.dashboardUrl}|View dashboard`] },
        it: { subject: '{siteName} — Biografia congelata', paragraphs: ['Ciao,', 'La tua biografia "{biographyTitle}" è stata congelata ed è ora in sola lettura.', `LINK:${v.dashboardUrl}|Vai alla dashboard`] },
        fr: { subject: '{siteName} — Biographie gelée', paragraphs: ['Bonjour,', 'Votre biographie « {biographyTitle} » a été gelée et est maintenant en lecture seule.', `LINK:${v.dashboardUrl}|Voir le tableau de bord`] },
        de: { subject: '{siteName} — Biografie eingefroren', paragraphs: ['Hallo,', 'Ihre Biografie „{biographyTitle}" wurde eingefroren und ist jetzt schreibgeschützt.', `LINK:${v.dashboardUrl}|Dashboard anzeigen`] },
      });
    case 'admin_bio_unfrozen':
      return inner(locale, {
        en: { subject: '{siteName} — Biography unfrozen', paragraphs: ['Hello,', 'Your biography "{biographyTitle}" has been unfrozen. You can edit it again.', `LINK:${v.editorUrl}|Open editor`] },
        it: { subject: '{siteName} — Biografia scongelata', paragraphs: ['Ciao,', 'La tua biografia "{biographyTitle}" è stata scongelata. Puoi modificarla di nuovo.', `LINK:${v.editorUrl}|Apri editor`] },
        fr: { subject: '{siteName} — Biographie dégelée', paragraphs: ['Bonjour,', 'Votre biographie « {biographyTitle} » a été dégelée. Vous pouvez à nouveau la modifier.', `LINK:${v.editorUrl}|Ouvrir l'éditeur`] },
        de: { subject: '{siteName} — Biografie aufgetaut', paragraphs: ['Hallo,', 'Ihre Biografie „{biographyTitle}" wurde aufgetaut. Sie können sie wieder bearbeiten.', `LINK:${v.editorUrl}|Editor öffnen`] },
      });
    case 'engagement_chapter_available':
      return inner(locale, {
        en: { subject: '{siteName} — You can write your next chapter', paragraphs: ['Hello,', 'Your next chapter for "{biographyTitle}" is now available (365-day rule).', v.availableDate ? `Available since: ${v.availableDate}.` : '', `LINK:${v.editorUrl}|Write the next chapter`] },
        it: { subject: '{siteName} — Puoi scrivere il prossimo capitolo', paragraphs: ['Ciao,', 'Il prossimo capitolo di "{biographyTitle}" è ora disponibile (regola dei 365 giorni).', v.availableDate ? `Disponibile dal: ${v.availableDate}.` : '', `LINK:${v.editorUrl}|Scrivi il prossimo capitolo`] },
        fr: { subject: '{siteName} — Vous pouvez écrire le prochain chapitre', paragraphs: ['Bonjour,', 'Le prochain chapitre de « {biographyTitle} » est maintenant disponible (règle des 365 jours).', v.availableDate ? `Disponible depuis : ${v.availableDate}.` : '', `LINK:${v.editorUrl}|Écrire le prochain chapitre`] },
        de: { subject: '{siteName} — Sie können das nächste Kapitel schreiben', paragraphs: ['Hallo,', 'Das nächste Kapitel von „{biographyTitle}" ist jetzt verfügbar (365-Tage-Regel).', v.availableDate ? `Verfügbar seit: ${v.availableDate}.` : '', `LINK:${v.editorUrl}|Nächstes Kapitel schreiben`] },
      });
    case 'report_immediate_author':
      if (v.effect === 'hide') {
        return inner(locale, {
          en: { subject: '{siteName} — Your biography is being checked', paragraphs: ['Hello,', 'We received a report about "{biographyTitle}". For now the biography is not public: a person is checking it.', 'You do not need to do anything. We will write to you as soon as there is a decision. If the biography is removed, you can appeal once, within 14 days.', `LINK:${v.contactsUrl}|Contact support`] },
          it: { subject: '{siteName} — Stiamo controllando la tua biografia', paragraphs: ['Ciao,', 'Abbiamo ricevuto una segnalazione su "{biographyTitle}". Per ora la biografia non è pubblica: una persona la sta controllando.', 'Non devi fare nulla. Ti scriveremo appena c’è una decisione. Se la biografia viene rimossa, puoi fare ricorso una sola volta, entro 14 giorni.', `LINK:${v.contactsUrl}|Contatta il supporto`] },
          fr: { subject: '{siteName} — Nous examinons votre biographie', paragraphs: ['Bonjour,', 'Nous avons reçu un signalement sur « {biographyTitle} ». Pour l’instant, la biographie n’est pas publique : une personne l’examine.', 'Vous n’avez rien à faire. Nous vous écrirons dès qu’une décision sera prise. Si la biographie est retirée, vous pourrez former un recours une seule fois, dans les 14 jours.', `LINK:${v.contactsUrl}|Contacter le support`] },
          de: { subject: '{siteName} — Wir prüfen Ihre Biografie', paragraphs: ['Hallo,', 'Wir haben eine Meldung zu „{biographyTitle}“ erhalten. Vorerst ist die Biografie nicht öffentlich: Eine Person prüft sie.', 'Sie müssen nichts tun. Wir schreiben Ihnen, sobald eine Entscheidung vorliegt. Wird die Biografie entfernt, können Sie einmal Einspruch einlegen, innerhalb von 14 Tagen.', `LINK:${v.contactsUrl}|Support kontaktieren`] },
        });
      }
      return inner(locale, {
        en: { subject: '{siteName} — Biography suspended: document needed in 14 days', paragraphs: ['Hello,', 'Your biography "{biographyTitle}" is no longer public.', 'Within 14 days, send a death certificate or an equivalent document to {supportEmail} and include the title of the biography. If we do not receive it, the biography stays out of the public catalog and a reviewer will decide.', `LINK:${v.contactsUrl}|Contact support`] },
        it: { subject: '{siteName} — Scheda sospesa: documento entro 14 giorni', paragraphs: ['Ciao,', 'La tua biografia "{biographyTitle}" non è più pubblica.', 'Entro 14 giorni invia un certificato di morte o un documento equivalente a {supportEmail}, indicando il titolo della biografia. Se non arriva, la scheda resta fuori dal catalogo e decide un revisore.', `LINK:${v.contactsUrl}|Contatta il supporto`] },
        fr: { subject: '{siteName} — Fiche suspendue : document sous 14 jours', paragraphs: ['Bonjour,', 'Votre biographie « {biographyTitle} » n’est plus publique.', 'Sous 14 jours, envoyez un certificat de décès ou un document équivalent à {supportEmail}, en indiquant le titre de la biographie. Sans réponse, la fiche reste hors du catalogue et un réviseur décidera.', `LINK:${v.contactsUrl}|Contacter le support`] },
        de: { subject: '{siteName} — Biografie ausgesetzt: Dokument binnen 14 Tagen', paragraphs: ['Hallo,', 'Ihre Biografie „{biographyTitle}" ist nicht mehr öffentlich.', 'Senden Sie binnen 14 Tagen eine Sterbeurkunde oder ein gleichwertiges Dokument an {supportEmail} und geben Sie den Titel der Biografie an. Ohne Antwort bleibt die Biografie außerhalb des Katalogs und eine Prüferin oder ein Prüfer entscheidet.', `LINK:${v.contactsUrl}|Support kontaktieren`] },
      });
    case 'report_immediate_reviewer':
      if (v.effect === 'hide') {
        return inner(locale, {
          en: { subject: '{siteName} — Urgent: level 1 report to decide', paragraphs: ['Hello,', 'A level 1 report arrived about "{biographyTitle}". The biography is hidden and no longer public.', 'Please decide as soon as possible: remove it if the report is right, publish it again if it is not. Until then it stays hidden.', `LINK:${v.caseUrl}|Open the case`] },
          it: { subject: '{siteName} — Urgente: segnalazione di livello 1 da decidere', paragraphs: ['Ciao,', 'È arrivata una segnalazione di livello 1 su "{biographyTitle}". La biografia è nascosta e non è più pubblica.', 'Decidi appena puoi: rimuovila se la segnalazione è fondata, ripubblicala se non lo è. Fino ad allora resta nascosta.', `LINK:${v.caseUrl}|Apri il caso`] },
          fr: { subject: '{siteName} — Urgent : signalement de niveau 1 à trancher', paragraphs: ['Bonjour,', 'Un signalement de niveau 1 est arrivé sur « {biographyTitle} ». La biographie est masquée et n’est plus publique.', 'Merci de décider dès que possible : retirez-la si le signalement est fondé, republiez-la s’il ne l’est pas. D’ici là, elle reste masquée.', `LINK:${v.caseUrl}|Ouvrir le cas`] },
          de: { subject: '{siteName} — Dringend: Meldung der Stufe 1 zu entscheiden', paragraphs: ['Hallo,', 'Zu „{biographyTitle}“ ist eine Meldung der Stufe 1 eingegangen. Die Biografie ist verborgen und nicht mehr öffentlich.', 'Bitte entscheiden Sie so bald wie möglich: Entfernen Sie sie, wenn die Meldung zutrifft, sonst veröffentlichen Sie sie wieder. Bis dahin bleibt sie verborgen.', `LINK:${v.caseUrl}|Fall öffnen`] },
        });
      }
      if (v.effect === 'none') {
        return inner(locale, {
          en: { subject: '{siteName} — New report to examine', paragraphs: ['Hello,', 'A report arrived about "{biographyTitle}". The biography stays public until a reviewer decides.', 'The time limit for a decision is 30 days.', `LINK:${v.caseUrl}|Open the case`] },
          it: { subject: '{siteName} — Nuova segnalazione da esaminare', paragraphs: ['Ciao,', 'È arrivata una segnalazione su "{biographyTitle}". La scheda resta pubblica finché non decide un revisore.', 'Il termine per decidere è di 30 giorni.', `LINK:${v.caseUrl}|Apri il caso`] },
          fr: { subject: '{siteName} — Nouveau signalement à examiner', paragraphs: ['Bonjour,', 'Un signalement est arrivé sur « {biographyTitle} ». La fiche reste publique jusqu’à la décision d’un réviseur.', 'Le délai pour décider est de 30 jours.', `LINK:${v.caseUrl}|Ouvrir le cas`] },
          de: { subject: '{siteName} — Neue Meldung zu prüfen', paragraphs: ['Hallo,', 'Zu „{biographyTitle}“ ist eine Meldung eingegangen. Die Biografie bleibt öffentlich, bis eine Prüferin oder ein Prüfer entscheidet.', 'Die Frist für eine Entscheidung beträgt 30 Tage.', `LINK:${v.caseUrl}|Fall öffnen`] },
        });
      }
      return inner(locale, {
        en: { subject: '{siteName} — High-priority report', paragraphs: ['Hello,', 'A report about a living person or illegal content arrived. The biography was suspended and is no longer public.', 'The author has 14 days to send a death certificate or an equivalent document.', `LINK:${v.caseUrl}|Open the case`] },
        it: { subject: '{siteName} — Segnalazione ad alta priorità', paragraphs: ['Ciao,', 'È arrivata una segnalazione per persona in vita o contenuto illegale. La scheda è stata sospesa e non è più pubblica.', 'L’autore ha 14 giorni per inviare un certificato di morte o un documento equivalente.', `LINK:${v.caseUrl}|Apri il caso`] },
        fr: { subject: '{siteName} — Signalement prioritaire', paragraphs: ['Bonjour,', 'Un signalement pour personne vivante ou contenu illégal est arrivé. La fiche a été suspendue et n’est plus publique.', 'L’auteur a 14 jours pour envoyer un certificat de décès ou un document équivalent.', `LINK:${v.caseUrl}|Ouvrir le cas`] },
        de: { subject: '{siteName} — Meldung mit hoher Priorität', paragraphs: ['Hallo,', 'Eine Meldung zu einer lebenden Person oder zu illegalem Inhalt ist eingegangen. Die Biografie wurde ausgesetzt und ist nicht mehr öffentlich.', 'Die Autorin oder der Autor hat 14 Tage Zeit für eine Sterbeurkunde oder ein gleichwertiges Dokument.', `LINK:${v.caseUrl}|Fall öffnen`] },
      });
    case 'report_receipt':
      return inner(locale, {
        en: { subject: '{siteName} — We received your report', paragraphs: ['Hello,', 'We received your report about "{biographyTitle}".', 'A reviewer will decide within 30 days.'] },
        it: { subject: '{siteName} — Abbiamo ricevuto la segnalazione', paragraphs: ['Ciao,', 'Abbiamo ricevuto la segnalazione su "{biographyTitle}".', 'Un revisore decide entro 30 giorni.'] },
        fr: { subject: '{siteName} — Nous avons reçu votre signalement', paragraphs: ['Bonjour,', 'Nous avons reçu votre signalement sur « {biographyTitle} ».', 'Un réviseur décidera sous 30 jours.'] },
        de: { subject: '{siteName} — Wir haben Ihre Meldung erhalten', paragraphs: ['Hallo,', 'Wir haben Ihre Meldung zu „{biographyTitle}" erhalten.', 'Eine Prüferin oder ein Prüfer entscheidet binnen 30 Tagen.'] },
      });
    case 'backup_late': {
      const last = v.lastBackup;
      return inner(locale, {
        en: { subject: '{siteName} — Last night’s backup is missing', paragraphs: ['Hello,', 'Last night’s backup did not succeed or did not start.', last ? `The last good copy is from ${last}.` : 'There is no good copy on the server.', 'The app keeps working, but anything written since then has no copy of ours. The reason is on the server, in /var/log/bl-backup.log.', 'This message comes back every day until there is a new copy.'] },
        it: { subject: '{siteName} — Manca la copia di sicurezza di stanotte', paragraphs: ['Ciao,', 'La copia di sicurezza di stanotte non è riuscita o non è partita.', last ? `L’ultima copia riuscita è del ${last}.` : 'Sul server non c’è nessuna copia riuscita.', 'L’app continua a funzionare, ma ciò che è stato scritto da allora non ha una nostra copia. Il motivo è sul server, in /var/log/bl-backup.log.', 'Questo messaggio torna ogni giorno finché non c’è una copia nuova.'] },
        fr: { subject: '{siteName} — La sauvegarde de cette nuit manque', paragraphs: ['Bonjour,', 'La sauvegarde de cette nuit a échoué ou n’a pas démarré.', last ? `La dernière copie réussie date du ${last}.` : 'Il n’y a aucune copie réussie sur le serveur.', 'L’application continue de fonctionner, mais ce qui a été écrit depuis n’a pas de copie chez nous. La raison se trouve sur le serveur, dans /var/log/bl-backup.log.', 'Ce message revient chaque jour jusqu’à la prochaine copie.'] },
        de: { subject: '{siteName} — Die Sicherungskopie von heute Nacht fehlt', paragraphs: ['Hallo,', 'Die Sicherungskopie von heute Nacht ist fehlgeschlagen oder nicht gestartet.', last ? `Die letzte gelungene Kopie ist vom ${last}.` : 'Auf dem Server gibt es keine gelungene Kopie.', 'Die App funktioniert weiter, aber was seither geschrieben wurde, hat keine eigene Kopie. Der Grund steht auf dem Server in /var/log/bl-backup.log.', 'Diese Nachricht kommt jeden Tag wieder, bis es eine neue Kopie gibt.'] },
      });
    }
    case 'report_reviewer_reminder':
      return inner(locale, {
        en: { subject: '{siteName} — Report still waiting, day {day}', paragraphs: ['Hello,', 'The report on "{biographyTitle}" is still open.', 'This is the reminder for day {day}. The time limit for a decision is 30 days.', `LINK:${v.caseUrl}|Open the case`] },
        it: { subject: '{siteName} — Segnalazione ancora aperta, giorno {day}', paragraphs: ['Ciao,', 'La segnalazione su "{biographyTitle}" è ancora aperta.', 'Questo è il promemoria del giorno {day}. Il termine per decidere è di 30 giorni.', `LINK:${v.caseUrl}|Apri il caso`] },
        fr: { subject: '{siteName} — Signalement encore ouvert, jour {day}', paragraphs: ['Bonjour,', 'Le signalement sur « {biographyTitle} » est encore ouvert.', 'Ceci est le rappel du jour {day}. Le délai pour décider est de 30 jours.', `LINK:${v.caseUrl}|Ouvrir le cas`] },
        de: { subject: '{siteName} — Meldung noch offen, Tag {day}', paragraphs: ['Hallo,', 'Die Meldung zu „{biographyTitle}" ist noch offen.', 'Dies ist die Erinnerung am Tag {day}. Die Frist für eine Entscheidung beträgt 30 Tage.', `LINK:${v.caseUrl}|Fall öffnen`] },
      });
    case 'report_revision_requested':
      return inner(locale, {
        en: { subject: '{siteName} — Revision requested', paragraphs: ['Hello,', 'Your biography "{biographyTitle}" is no longer public.', 'You have 30 days to send a revision. It stays out of the catalog until a reviewer accepts it.', v.reviewerMessage ? `HTML:<strong>Note:</strong> ${esc(v.reviewerMessage)}` : '', `LINK:${v.editorUrl}|Open the biography`] },
        it: { subject: '{siteName} — Revisione richiesta', paragraphs: ['Ciao,', 'La tua biografia "{biographyTitle}" non è più pubblica.', 'Hai 30 giorni per rimandare il testo. Resta fuori dal catalogo finché un revisore non la accetta.', v.reviewerMessage ? `HTML:<strong>Nota:</strong> ${esc(v.reviewerMessage)}` : '', `LINK:${v.editorUrl}|Apri la biografia`] },
        fr: { subject: '{siteName} — Révision demandée', paragraphs: ['Bonjour,', 'Votre biographie « {biographyTitle} » n’est plus publique.', 'Vous avez 30 jours pour renvoyer le texte. Elle reste hors du catalogue jusqu’à l’acceptation d’un réviseur.', v.reviewerMessage ? `HTML:<strong>Note :</strong> ${esc(v.reviewerMessage)}` : '', `LINK:${v.editorUrl}|Ouvrir la biographie`] },
        de: { subject: '{siteName} — Überarbeitung angefordert', paragraphs: ['Hallo,', 'Ihre Biografie „{biographyTitle}" ist nicht mehr öffentlich.', 'Sie haben 30 Tage, um den Text erneut zu senden. Sie bleibt außerhalb des Katalogs, bis eine Prüferin oder ein Prüfer sie annimmt.', v.reviewerMessage ? `HTML:<strong>Hinweis:</strong> ${esc(v.reviewerMessage)}` : '', `LINK:${v.editorUrl}|Biografie öffnen`] },
      });
    case 'report_author_revision_reminder':
      return inner(locale, {
        en: { subject: '{siteName} — {day} of 30 days to send the revision', paragraphs: ['Hello,', 'Your biography "{biographyTitle}" is still waiting for your revision.', 'Day {day} of 30. After that it stays out of the catalog.', `LINK:${v.editorUrl}|Open the biography`] },
        it: { subject: '{siteName} — Giorno {day} di 30 per la revisione', paragraphs: ['Ciao,', 'La tua biografia "{biographyTitle}" aspetta ancora la revisione.', 'Giorno {day} di 30. Dopo resta fuori dal catalogo.', `LINK:${v.editorUrl}|Apri la biografia`] },
        fr: { subject: '{siteName} — Jour {day} sur 30 pour la révision', paragraphs: ['Bonjour,', 'Votre biographie « {biographyTitle} » attend encore votre révision.', 'Jour {day} sur 30. Ensuite elle reste hors du catalogue.', `LINK:${v.editorUrl}|Ouvrir la biographie`] },
        de: { subject: '{siteName} — Tag {day} von 30 für die Überarbeitung', paragraphs: ['Hallo,', 'Ihre Biografie „{biographyTitle}" wartet noch auf die Überarbeitung.', 'Tag {day} von 30. Danach bleibt sie außerhalb des Katalogs.', `LINK:${v.editorUrl}|Biografie öffnen`] },
      });
    case 'report_revision_overdue':
      return inner(locale, {
        en: { subject: '{siteName} — Revision deadline passed', paragraphs: ['Hello,', 'The 30 days to revise "{biographyTitle}" have passed.', 'The biography stays out of the public catalog. To know what you can do, write to {supportEmail}.', `LINK:${v.editorUrl}|Open the biography`] },
        it: { subject: '{siteName} — Tempo per la revisione scaduto', paragraphs: ['Ciao,', 'I 30 giorni per rivedere "{biographyTitle}" sono passati.', 'La scheda resta fuori dal catalogo pubblico. Per sapere che cosa puoi fare, scrivi a {supportEmail}.', `LINK:${v.editorUrl}|Apri la biografia`] },
        fr: { subject: '{siteName} — Délai de révision dépassé', paragraphs: ['Bonjour,', 'Les 30 jours pour réviser « {biographyTitle} » sont passés.', 'La fiche reste hors du catalogue public. Pour savoir ce que vous pouvez faire, écrivez à {supportEmail}.', `LINK:${v.editorUrl}|Ouvrir la biographie`] },
        de: { subject: '{siteName} — Frist für die Überarbeitung abgelaufen', paragraphs: ['Hallo,', 'Die 30 Tage zur Überarbeitung von „{biographyTitle}" sind vorbei.', 'Die Biografie bleibt außerhalb des öffentlichen Katalogs. Um zu erfahren, was Sie tun können, schreiben Sie an {supportEmail}.', `LINK:${v.editorUrl}|Biografie öffnen`] },
      });
    case 'report_appeal_opened':
      return inner(locale, {
        en: { subject: '{siteName} — An author filed an appeal', paragraphs: ['Hello,', 'The author of "{biographyTitle}" filed an appeal.', 'The biography stays in the state of the decision until you decide the appeal.', `LINK:${v.caseUrl}|Open the case`] },
        it: { subject: '{siteName} — Un autore ha presentato ricorso', paragraphs: ['Ciao,', 'L’autore di "{biographyTitle}" ha presentato ricorso.', 'La scheda resta nello stato della decisione finché non decidete il ricorso.', `LINK:${v.caseUrl}|Apri il caso`] },
        fr: { subject: '{siteName} — Un auteur a formé un recours', paragraphs: ['Bonjour,', 'L’auteur de « {biographyTitle} » a formé un recours.', 'La fiche reste dans l’état de la décision jusqu’à votre décision sur le recours.', `LINK:${v.caseUrl}|Ouvrir le cas`] },
        de: { subject: '{siteName} — Einspruch eingegangen', paragraphs: ['Hallo,', 'Die Autorin oder der Autor von „{biographyTitle}" hat Einspruch eingelegt.', 'Die Biografie bleibt im Zustand der Entscheidung, bis Sie über den Einspruch entscheiden.', `LINK:${v.caseUrl}|Fall öffnen`] },
      });
    case 'report_appeal_result':
      return inner(locale, {
        en: { subject: '{siteName} — Appeal decided', paragraphs: ['Hello,', 'The appeal on "{biographyTitle}" was {outcome}.', 'While the appeal was open, the biography stayed in the state of the earlier decision.', `LINK:${v.editorUrl}|Open the biography`] },
        it: { subject: '{siteName} — Ricorso deciso', paragraphs: ['Ciao,', 'Il ricorso su "{biographyTitle}" è stato {outcome}.', 'Finché il ricorso era aperto, la scheda è restata nello stato della decisione precedente.', `LINK:${v.editorUrl}|Apri la biografia`] },
        fr: { subject: '{siteName} — Recours tranché', paragraphs: ['Bonjour,', 'Le recours sur « {biographyTitle} » a été {outcome}.', 'Pendant le recours, la fiche est restée dans l’état de la décision précédente.', `LINK:${v.editorUrl}|Ouvrir la biographie`] },
        de: { subject: '{siteName} — Einspruch entschieden', paragraphs: ['Hallo,', 'Der Einspruch zu „{biographyTitle}" wurde {outcome}.', 'Solange der Einspruch offen war, blieb die Biografie im Zustand der früheren Entscheidung.', `LINK:${v.editorUrl}|Biografie öffnen`] },
      });
    case 'engagement_pdf_draft_reminder':
      return inner(locale, {
        en: { subject: '{siteName} — Reminder: complete your PDF draft', paragraphs: ['Hello,', 'Your biography "{biographyTitle}" is still in the PDF draft phase (round {draftIteration}/3).', 'Open the editor to export your draft PDF and continue toward publication.', `LINK:${v.editorUrl}|Continue PDF draft`] },
        it: { subject: '{siteName} — Promemoria: completa la bozza PDF', paragraphs: ['Ciao,', 'La tua biografia "{biographyTitle}" è ancora in fase bozza PDF (round {draftIteration}/3).', 'Apri l\'editor per esportare la bozza PDF e proseguire verso la pubblicazione.', `LINK:${v.editorUrl}|Continua bozza PDF`] },
        fr: { subject: '{siteName} — Rappel : terminez votre brouillon PDF', paragraphs: ['Bonjour,', 'Votre biographie « {biographyTitle} » est toujours en phase de brouillon PDF (tour {draftIteration}/3).', 'Ouvrez l\'éditeur pour exporter le brouillon PDF et poursuivre la publication.', `LINK:${v.editorUrl}|Continuer le brouillon PDF`] },
        de: { subject: '{siteName} — Erinnerung: PDF-Entwurf abschließen', paragraphs: ['Hallo,', 'Ihre Biografie „{biographyTitle}" befindet sich noch in der PDF-Entwurfsphase (Runde {draftIteration}/3).', 'Öffnen Sie den Editor, exportieren Sie den PDF-Entwurf und fahren Sie mit der Veröffentlichung fort.', `LINK:${v.editorUrl}|PDF-Entwurf fortsetzen`] },
      });
    default:
      return { subject: '{siteName}', paragraphs: ['Hello,'] };
  }
}

const ENGAGEMENT_NOTICES = {
  engagement_chapter_available: {
    en: 'You can now write the next chapter of your biography.',
    it: 'Ora puoi scrivere il prossimo capitolo della tua biografia.',
    fr: 'Vous pouvez maintenant écrire le prochain chapitre de votre biographie.',
    de: 'Sie können jetzt das nächste Kapitel Ihrer Biografie schreiben.',
  },
  engagement_pdf_draft_reminder: {
    en: 'The PDF draft of your biography is still waiting to be completed.',
    it: 'La bozza PDF della tua biografia è ancora da completare.',
    fr: 'Le brouillon PDF de votre biographie est encore à terminer.',
    de: 'Der PDF-Entwurf Ihrer Biografie ist noch nicht abgeschlossen.',
  },
} satisfies Partial<Record<EmailTemplateId, Record<EmailLocale, string>>>;

export type EngagementTemplateId = keyof typeof ENGAGEMENT_NOTICES;

/** Avviso nell'app dei promemoria. Sta qui perché lo scrive una Edge Function, che di `lib/` non vede nulla. */
export function engagementNotice(templateId: EngagementTemplateId, locale: EmailLocale): string {
  return ENGAGEMENT_NOTICES[templateId][locale];
}
