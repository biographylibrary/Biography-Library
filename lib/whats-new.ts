import type { Language } from '@/lib/i18n/translations';

/**
 * Novità importanti, mostrate nella Home a chi aveva già un account. L'informativa e i
 * Termini promettono un avviso a ogni modifica sostanziale: si aggiunge qui, in cima,
 * nella stessa richiesta di modifica che la introduce.
 */
export interface News {
  /** Momento della pubblicazione (UTC). Chi si iscrive dopo non vede l'avviso. */
  at: string;
  text: Record<Language, { title: string; body: string[] }>;
}

export const NEWS: readonly News[] = [
  {
    at: '2026-12-27T00:00:00Z',
    text: {
      it: {
        title: 'Decide sempre una persona',
        body: [
          'Nessuna segnalazione può più rimuovere da sola una biografia. Se è molto grave, la nascondiamo finché una persona non l’ha controllata.',
          'Se rimuoviamo la tua biografia, puoi sempre fare ricorso: una volta, entro 14 giorni.',
          'Abbiamo corretto l’informativa e i Termini: non citano più «Solo Famiglia», una visibilità che non esiste. Con «Famiglia» può leggere chiunque abbia il link.',
        ],
      },
      en: {
        title: 'A person always decides',
        body: [
          'A report can no longer remove a biography on its own. If it is very serious, we hide the biography until a person has checked it.',
          'If we remove your biography, you can always appeal: once, within 14 days.',
          'We corrected the privacy policy and the Terms: they no longer mention “Family Only”, a visibility that does not exist. With “Family”, anyone who has the link can read.',
        ],
      },
      fr: {
        title: 'Une personne décide toujours',
        body: [
          'Un signalement ne peut plus retirer à lui seul une biographie. S’il est très grave, nous la masquons jusqu’à ce qu’une personne l’ait examinée.',
          'Si nous retirons votre biographie, vous pouvez toujours faire recours : une fois, dans les 14 jours.',
          'Nous avons corrigé la politique de confidentialité et les Conditions : elles ne citent plus « Famille uniquement », une visibilité qui n’existe pas. Avec « Famille », toute personne qui a le lien peut lire.',
        ],
      },
      de: {
        title: 'Immer entscheidet eine Person',
        body: [
          'Eine Meldung kann eine Biografie nicht mehr von selbst entfernen. Ist sie sehr schwerwiegend, verbergen wir die Biografie, bis eine Person sie geprüft hat.',
          'Wenn wir Ihre Biografie entfernen, können Sie immer Einspruch erheben: einmal, innerhalb von 14 Tagen.',
          'Wir haben die Datenschutzerklärung und die Nutzungsbedingungen berichtigt: «Nur Familie», eine Sichtbarkeit, die es nicht gibt, steht nicht mehr darin. Mit «Familie» kann jede Person mit dem Link lesen.',
        ],
      },
    },
  },
  {
    at: '2026-12-26T22:53:00Z',
    text: {
      it: {
        title: 'Quando elimini, eliminiamo tutto',
        body: [
          'Se elimini una biografia o l’account, ora togliamo anche le copie conservate nell’archivio. Resta solo un indice senza testo.',
          'Se qualcuno segnala la tua biografia pubblicata, ricevi un avviso. Non ti diciamo chi l’ha segnalata.',
          'In «Racconta», mentre le parole diventano testo, puoi scegliere «Lo faccio dopo» e riprendere quando vuoi.',
        ],
      },
      en: {
        title: 'When you delete, everything goes',
        body: [
          'If you delete a biography or your account, we now also remove the copies kept in the archive. Only an index without text remains.',
          'If someone reports your published biography, you receive a notice. We do not tell you who reported it.',
          'In “Tell”, while your words are being turned into text, you can choose “I’ll do it later” and pick it up again when you like.',
        ],
      },
      fr: {
        title: 'Quand vous supprimez, tout disparaît',
        body: [
          'Si vous supprimez une biographie ou votre compte, nous retirons désormais aussi les copies conservées dans l’archive. Il ne reste qu’un index sans texte.',
          'Si quelqu’un signale votre biographie publiée, vous recevez un avis. Nous ne vous disons pas qui l’a signalée.',
          'Dans « Raconter », pendant que vos mots deviennent du texte, vous pouvez choisir « Je le ferai plus tard » et reprendre quand vous voulez.',
        ],
      },
      de: {
        title: 'Wenn Sie löschen, löschen wir alles',
        body: [
          'Wenn Sie eine Biografie oder Ihr Konto löschen, entfernen wir jetzt auch die im Archiv aufbewahrten Kopien. Es bleibt nur ein Verzeichnis ohne Text.',
          'Wenn jemand Ihre veröffentlichte Biografie meldet, erhalten Sie einen Hinweis. Von wem die Meldung stammt, sagen wir Ihnen nicht.',
          'In «Erzählen» können Sie, während aus Ihren Worten Text wird, «Das mache ich später» wählen und weitermachen, wann Sie möchten.',
        ],
      },
    },
  },
  {
    at: '2026-12-25T20:16:00Z',
    text: {
      it: {
        title: 'Il tuo libro e i tuoi file sono più curati',
        body: [
          'Il retro del libro in PDF riporta ora la licenza che hai scelto. I file Word e PDF contengono anche dedica, prefazione ed epilogo.',
          'PDF, testo e Word di una biografia pubblicata si aprono solo a chi può leggerla.',
          'Dalla revisione del PDF puoi tornare a scrivere, e puoi eliminare una traduzione anche dopo averla pubblicata.',
        ],
      },
      en: {
        title: 'Your book and your files are more carefully made',
        body: [
          'The back cover of the PDF book now shows the licence you chose. The Word and PDF files also include the dedication, preface and epilogue.',
          'The PDF, text and Word files of a published biography open only for people who can read it.',
          'You can go back to writing from the PDF review, and delete a translation even after publishing it.',
        ],
      },
      fr: {
        title: 'Votre livre et vos fichiers sont plus soignés',
        body: [
          'La quatrième de couverture du livre en PDF indique désormais la licence que vous avez choisie. Les fichiers Word et PDF contiennent aussi la dédicace, la préface et l’épilogue.',
          'Les fichiers PDF, texte et Word d’une biographie publiée ne s’ouvrent que pour les personnes qui peuvent la lire.',
          'Depuis la révision du PDF, vous pouvez revenir à l’écriture, et vous pouvez supprimer une traduction même après sa publication.',
        ],
      },
      de: {
        title: 'Ihr Buch und Ihre Dateien sind sorgfältiger gestaltet',
        body: [
          'Die Rückseite des PDF-Buches nennt jetzt die von Ihnen gewählte Lizenz. Word- und PDF-Dateien enthalten auch Widmung, Vorwort und Nachwort.',
          'PDF-, Text- und Word-Dateien einer veröffentlichten Biografie öffnen sich nur für Personen, die sie lesen dürfen.',
          'Aus der PDF-Prüfung können Sie zum Schreiben zurückkehren, und eine Übersetzung lässt sich auch nach der Veröffentlichung löschen.',
        ],
      },
    },
  },
  {
    at: '2026-12-25T17:30:00Z',
    text: {
      it: {
        title: 'Sei mesi per concludere la tua biografia, e la scelta resta tua',
        body: [
          'Una biografia mai pubblicata va conclusa entro 6 mesi. La data è nella Home. Alla scadenza scegli tu: pubblicarla, condividerla con chi ha il link o prendere altri 6 mesi. Non condividiamo e non cancelliamo nulla al posto tuo.',
          'Nelle Impostazioni, sotto «La tua voce», puoi autorizzarci a conservare alcuni brevi brani della tua voce. È facoltativo.',
          'Abbiamo aggiornato l’informativa sulla privacy e i Termini di servizio.',
        ],
      },
      en: {
        title: 'Six months to finish your biography, and the choice stays yours',
        body: [
          'A biography that has never been published should be finished within 6 months. The date is on the Home page. When the time is up, you choose: publish it, share it with people who have the link, or take 6 more months. We never share or delete anything for you.',
          'In Settings, under “Your voice”, you can authorise us to keep a few short clips of your voice. It is optional.',
          'We have updated the privacy notice and the Terms of Service.',
        ],
      },
      fr: {
        title: 'Six mois pour terminer votre biographie, et le choix reste le vôtre',
        body: [
          'Une biographie jamais publiée doit être terminée dans les 6 mois. La date se trouve sur la page d’accueil. À l’échéance, vous choisissez : la publier, la partager avec les personnes qui ont le lien ou prendre 6 mois de plus. Nous ne partageons et ne supprimons rien à votre place.',
          'Dans les Paramètres, sous « Votre voix », vous pouvez nous autoriser à conserver quelques courts extraits de votre voix. C’est facultatif.',
          'Nous avons mis à jour la politique de confidentialité et les Conditions d’utilisation.',
        ],
      },
      de: {
        title: 'Sechs Monate für Ihre Biografie, und die Wahl bleibt bei Ihnen',
        body: [
          'Eine nie veröffentlichte Biografie soll innerhalb von 6 Monaten abgeschlossen werden. Das Datum steht auf der Startseite. Bei Ablauf wählen Sie: veröffentlichen, mit Personen teilen, die den Link haben, oder 6 weitere Monate nehmen. Wir teilen oder löschen nichts an Ihrer Stelle.',
          'In den Einstellungen unter «Ihre Stimme» können Sie uns erlauben, einige kurze Ausschnitte Ihrer Stimme aufzubewahren. Das ist freiwillig.',
          'Wir haben die Datenschutzerklärung und die Nutzungsbedingungen aktualisiert.',
        ],
      },
    },
  },
  {
    at: '2026-12-25T02:18:00Z',
    text: {
      it: {
        title: 'Pubblicare è più chiaro, e controlliamo anche le foto',
        body: [
          'Se il controllo automatico ha solo un dubbio lieve, ora ti mostra la frase o la foto. Puoi correggere, oppure chiedere che una persona legga la biografia così com’è.',
          'Prima della pubblicazione controlliamo in automatico anche le foto, in Svizzera. Se c’è un problema più serio, decide sempre una persona.',
          'Abbiamo aggiornato l’informativa sulla privacy e i Termini di servizio.',
        ],
      },
      en: {
        title: 'Publishing is clearer, and we now check photos too',
        body: [
          'If the automatic check has only a minor doubt, it now shows you the sentence or the photo. You can change it, or ask a person to read the biography as it is.',
          'Before publication we also check photos automatically, in Switzerland. If there is a more serious problem, a person always decides.',
          'We have updated the privacy notice and the Terms of Service.',
        ],
      },
      fr: {
        title: 'Publier est plus clair, et nous contrôlons aussi les photos',
        body: [
          'Si le contrôle automatique n’a qu’un doute léger, il vous montre désormais la phrase ou la photo. Vous pouvez corriger, ou demander qu’une personne lise la biographie telle quelle.',
          'Avant la publication, nous contrôlons aussi les photos automatiquement, en Suisse. En cas de problème plus sérieux, une personne décide toujours.',
          'Nous avons mis à jour la politique de confidentialité et les Conditions d’utilisation.',
        ],
      },
      de: {
        title: 'Veröffentlichen ist klarer, und wir prüfen auch Fotos',
        body: [
          'Hat die automatische Prüfung nur einen leichten Zweifel, zeigt sie Ihnen jetzt den Satz oder das Foto. Sie können es ändern oder darum bitten, dass eine Person die Biografie so liest, wie sie ist.',
          'Vor der Veröffentlichung prüfen wir auch Fotos automatisch, in der Schweiz. Bei einem ernsteren Problem entscheidet immer eine Person.',
          'Wir haben die Datenschutzerklärung und die Nutzungsbedingungen aktualisiert.',
        ],
      },
    },
  },
  {
    at: '2026-12-25T01:00:00Z',
    text: {
      it: {
        title: 'Hai già una registrazione? Ora può diventare testo',
        body: [
          'Puoi usare messaggi vocali e registrazioni fatte fuori dall’app, fino a 2 ore. Rileggi il testo prima di tenerlo.',
          'In «Racconta», sotto la domanda, tocca «Uso una registrazione che ho già». In «Scrivi e racconta», apri «Importa testo o audio».',
          'Il nostro server, in Svizzera, converte il file e poi lo cancella. Abbiamo aggiornato l’informativa sulla privacy.',
        ],
      },
      en: {
        title: 'Already have a recording? It can now become text',
        body: [
          'You can use voice messages and recordings made outside the app, up to 2 hours long. You read the text before keeping it.',
          'In “Tell”, under the question, tap “Use a recording I already have”. In “Write and tell”, open “Import text or audio”.',
          'Our server in Switzerland converts the file and then deletes it. We have updated the privacy notice.',
        ],
      },
      fr: {
        title: 'Vous avez déjà un enregistrement ? Il peut devenir un texte',
        body: [
          'Vous pouvez utiliser des messages vocaux et des enregistrements faits hors de l’app, jusqu’à 2 heures. Vous relisez le texte avant de le garder.',
          'Dans « Raconter », sous la question, touchez « Utiliser un enregistrement que j’ai déjà ». Dans « Écrire et raconter », ouvrez « Importer texte ou audio ».',
          'Notre serveur, en Suisse, convertit le fichier puis le supprime. Nous avons mis à jour la politique de confidentialité.',
        ],
      },
      de: {
        title: 'Sie haben schon eine Aufnahme? Daraus kann jetzt Text werden',
        body: [
          'Sie können Sprachnachrichten und Aufnahmen verwenden, die ausserhalb der App entstanden sind, bis zu 2 Stunden. Sie lesen den Text, bevor Sie ihn behalten.',
          'Tippen Sie in «Erzählen» unter der Frage auf «Eine vorhandene Aufnahme verwenden». Öffnen Sie in «Schreiben und erzählen» «Text oder Audio importieren».',
          'Unser Server in der Schweiz wandelt die Datei um und löscht sie danach. Wir haben die Datenschutzerklärung aktualisiert.',
        ],
      },
    },
  },
  {
    at: '2026-12-24T22:45:00Z',
    text: {
      it: {
        title: 'Echo ora legge ad alta voce, e correggere a voce è più facile',
        body: [
          'In «Racconta», Echo legge con la sua voce le domande e la tua biografia, quando tocchi il pulsante per ascoltare.',
          'Per creare la voce, il testo che scegli di ascoltare passa da un servizio in Francia. Se non ascolti, non viene inviato. Abbiamo aggiornato l’informativa sulla privacy.',
          'Quando correggi a voce puoi chiedere più cose insieme, vedere la frase intera e continuare con «Correggo ancora».',
        ],
      },
      en: {
        title: 'Echo now reads aloud, and correcting by voice is easier',
        body: [
          'In “Tell”, Echo reads the questions and your biography in its own voice when you tap the button to listen.',
          'To create the voice, the text you choose to hear goes through a service in France. If you do not listen, it is not sent. We have updated the privacy notice.',
          'When you correct by voice you can ask for several things at once, see the whole sentence and continue with “Correct something else”.',
        ],
      },
      fr: {
        title: 'Echo lit désormais à voix haute, et corriger à la voix est plus facile',
        body: [
          'Dans « Raconter », Echo lit avec sa voix les questions et votre biographie, quand vous touchez le bouton pour écouter.',
          'Pour créer la voix, le texte que vous choisissez d’écouter passe par un service en France. Si vous n’écoutez pas, il n’est pas envoyé. Nous avons mis à jour la politique de confidentialité.',
          'Quand vous corrigez à la voix, vous pouvez demander plusieurs choses à la fois, voir la phrase entière et continuer avec « Corriger encore ».',
        ],
      },
      de: {
        title: 'Echo liest jetzt vor, und das Korrigieren mit der Stimme ist einfacher',
        body: [
          'In «Erzählen» liest Echo die Fragen und Ihre Biografie mit seiner Stimme vor, wenn Sie auf die Taste zum Anhören tippen.',
          'Um die Stimme zu erzeugen, geht der Text, den Sie anhören möchten, an einen Dienst in Frankreich. Wenn Sie nichts anhören, wird nichts gesendet. Wir haben die Datenschutzerklärung aktualisiert.',
          'Beim Korrigieren mit der Stimme können Sie mehrere Dinge auf einmal sagen, den ganzen Satz sehen und mit «Noch etwas korrigieren» weitermachen.',
        ],
      },
    },
  },
  {
    at: '2026-12-24T20:00:00Z',
    text: {
      it: {
        title: 'Ora puoi raccontare a voce, una domanda alla volta',
        body: [
          '«Racconta» ti fa una domanda alla volta, scritta in grande. Rispondi a voce, rileggi e decidi tu se tenere il racconto.',
          'I racconti si ordinano in capitoli, e puoi correggerli a voce.',
          '«Scrivi e racconta» resta la modalità completa. Per allargare la finestra di Echo, tocca la barra nera.',
          '«Racconta» appare qui finché la biografia si può modificare. Per i memorial ha domande dedicate a chi racconta la vita di un’altra persona.',
        ],
      },
      en: {
        title: 'You can now tell your story aloud, one question at a time',
        body: [
          '“Tell” asks you one question at a time, in large letters. Answer aloud, read it back and decide whether to keep the story.',
          'Your stories are arranged into chapters, and you can correct them by voice.',
          '“Write and tell” is still the complete mode. To make the Echo window larger, tap the black bar.',
          '“Tell” appears here for as long as the biography can be edited. Memorials have their own questions, for those telling another person’s life.',
        ],
      },
      fr: {
        title: 'Vous pouvez désormais raconter à voix haute, une question à la fois',
        body: [
          '« Raconter » vous pose une question à la fois, écrite en grand. Répondez à voix haute, relisez et décidez si vous gardez le récit.',
          'Les récits se rangent en chapitres, et vous pouvez les corriger à la voix.',
          '« Écrire et raconter » reste le mode complet. Pour agrandir la fenêtre d’Echo, touchez la barre noire.',
          '« Raconter » apparaît ici tant que la biographie peut être modifiée. Pour les mémoriaux, les questions s’adressent à ceux qui racontent la vie d’une autre personne.',
        ],
      },
      de: {
        title: 'Jetzt können Sie mit der Stimme erzählen, eine Frage nach der anderen',
        body: [
          '«Erzählen» stellt Ihnen eine Frage nach der anderen, gross geschrieben. Antworten Sie mit der Stimme, lesen Sie nach und entscheiden Sie, ob Sie die Geschichte behalten.',
          'Die Geschichten werden in Kapitel geordnet, und Sie können sie mit der Stimme korrigieren.',
          '«Schreiben und erzählen» bleibt der vollständige Modus. Um das Fenster von Echo zu vergrössern, tippen Sie auf den schwarzen Balken.',
          '«Erzählen» erscheint hier, solange die Biografie bearbeitet werden kann. Für Gedenkbücher gibt es eigene Fragen für alle, die vom Leben eines anderen Menschen erzählen.',
        ],
      },
    },
  },
];

const seenKey = (userId: string) => `bl_news_seen_${userId}`;

/** Le novità uscite dopo l'iscrizione e non ancora chiuse su questo dispositivo, dalla più recente. */
export function unseenNews(
  userId: string,
  registeredAt: string,
  news: readonly News[] = NEWS
): News[] {
  let seen = 0;
  try {
    seen = Date.parse(localStorage.getItem(seenKey(userId)) ?? '') || 0;
  } catch {
    /* memoria bloccata: l'avviso ricompare, meglio che non vederlo mai */
  }
  const since = Math.max(Date.parse(registeredAt) || 0, seen);
  return news.filter((item) => Date.parse(item.at) > since);
}

export function markNewsSeen(userId: string, news: readonly News[]): void {
  const latest = Math.max(...news.map((item) => Date.parse(item.at)));
  try {
    localStorage.setItem(seenKey(userId), new Date(latest).toISOString());
  } catch {
    /* come sopra */
  }
}
