import type { Language } from '@/lib/i18n/translations';

export type EchoIcebreakerPoolSet = {
  writing: string[];
  capabilities: string[];
};

export type EchoIcebreakerPoolsByContext = {
  editorFreeflow: EchoIcebreakerPoolSet;
  nudge: EchoIcebreakerPoolSet;
};

export type EchoGuideCopy = {
  usageGuide: string;
  usageGuideIcebreaker: string;
  icebreakerGuideHint: string;
};

const it: EchoGuideCopy & { pools: EchoIcebreakerPoolsByContext } = {
  usageGuideIcebreaker: 'Come usare questa AI',
  icebreakerGuideHint: 'Guida e informazioni:',
  usageGuide: `Ciao, sono Echo — la tua guida per scrivere la biografia in Biography Library. Puoi parlarmi a voce o per iscritto, in linguaggio naturale.

**Cosa puoi chiedermi**
- **Scrivere** — idee, domande per tirare fuori ricordi, bozze di testo (le inserisci tu dopo averle lette)
- **Capitoli** — leggere cosa hai già scritto, proporre un titolo o un ordine
- **Strumenti dell'app** — import ed export, foto, struttura del libro, note
- **Pubblicazione** — revisione finale, bozze PDF, stato della tua biografia
- **Orientamento** — come funziona l'app, cosa fare dopo, riassunto di quello che abbiamo detto

**Come usarci al meglio**
- Il foglio è già quello su cui lavori: il testo è sopra, sempre modificabile. Non ci sono sezioni fisse da scegliere
- La striscia nera «Echo - il tuo assistente alla scrittura» apre e chiude la chat. Se la chiudi, spariscono anche il campo e le icone
- Chiedi una cosa alla volta; per i testi lunghi chiedi una **bozza** — poi usa **Inserisci nell'editor** sotto il messaggio (o rispondi «sì»). Solo allora il testo pulito entra nel foglio, senza la chat
- Le conversazioni vecchie restano: apri «Conversazioni precedenti» se vuoi rileggerle. All’apertura non scorro tutta la chat
- Microfono e voce sono le icone a sinistra del campo
- Titolo e autore sono nel menu a sinistra. Esporta è sempre visibile in basso. Visibilità e gli altri strumenti sono sotto **Strumenti**. Su telefono il menu è l’icona a sinistra nell’intestazione del sito
- I suggerimenti sotto la chat sono esempi cliccabili — provaci

**Memoria della conversazione**
- Conservo un **riassunto interno** della nostra chat, così posso seguirti anche dopo molti messaggi
- Il testo che metti nel **foglio resta sempre nell'editor** — non dipende dalla chat
- Chiedimi un **riassunto** di cosa abbiamo detto quando vuoi un recap veloce

**I miei paletti**
- **Non invento fatti** sulla tua vita: lavoro solo su quello che mi racconti
- Le **bozze** le preparo io, ma **tu decidi** se inserirle nell'editor
- Se non so qualcosa sull'app, te lo dico — non indovino

**Uso etico e privacy**
- I tuoi ricordi restano **tuoi**: mantieni la piena proprietà dei contenuti
- **Non vendiamo** i tuoi dati né li usiamo per pubblicità
- Non esponiamo la tua biografia oltre le **impostazioni di privacy** che scegli tu
- L'elaborazione AI è **temporanea** e finalizzata solo ad assisterti nella scrittura

**I dati in Svizzera**
- I dati sono ospitati **in Svizzera**
- Anche l'aiuto alla scrittura passa da un'infrastruttura **residente in Svizzera** (Infomaniak); solo le risposte a voce possono essere generate nell'Unione europea
- Biography Library è ospitata in **Svizzera** — vedi Privacy e Termini per i dettagli

Chiedimi quello che ti serve — quando vuoi rivedere questa guida, clicca «Come usare questa AI» in fondo ai suggerimenti.`,
  pools: {
    editorFreeflow: {
      writing: [
        'Come organizzo il testo in capitoli?',
        'Puoi rivedere quello che ho scritto finora?',
        'Suggeriscimi un titolo per un capitolo sulla mia famiglia',
        'Cosa dovrebbe includere una biografia completa?',
        'Come trasformo i ricordi detti a voce in testo?',
        'Il testo è troppo lungo — come lo rendo più leggibile?',
        'Come divido il testo in parti con senso?',
        'Puoi proporti una bozza da inserire nel documento?',
      ],
      capabilities: [
        'Cosa posso chiederti su questo testo?',
        'Come aggiungo un capitolo senza spezzare il testo?',
        'Come importo un testo già scritto?',
        'Come importo un documento Word?',
        'Come esporto in PDF?',
        'Come aggiungo foto?',
        'A cosa serve la struttura del libro?',
        'Come funzionano note e promemoria?',
        'Come funziona la revisione finale?',
        'Qual è lo stato della mia pubblicazione?',
        'Puoi proporre un ordine nel tempo, senza inventare capitoli?',
        'Puoi riassumere quello che abbiamo discusso?',
      ],
    },
    nudge: {
      writing: [
        'Hai altre idee su cosa scrivere adesso?',
        'Su cosa dovrei concentrarmi ora?',
        'Qual è il prossimo capitolo da affrontare?',
        'Cosa potrei aggiungere a questo capitolo?',
      ],
      capabilities: [
        'Cos\'altro posso chiederti da qui?',
        'Cosa puoi fare per me in questa app?',
        'Come esporto in PDF?',
        'Puoi riassumere quello che abbiamo discusso?',
        'Quali funzioni dell\'app puoi spiegarmi?',
        'Come funziona la revisione e pubblicazione?',
        'Come importo o esporto testo?',
      ],
    },
  },
};

const en: EchoGuideCopy & { pools: EchoIcebreakerPoolsByContext } = {
  usageGuideIcebreaker: 'How to use this AI',
  icebreakerGuideHint: 'Guide and information:',
  usageGuide: `Hello, I'm Echo — your guide for writing your biography in Biography Library. You can speak to me or type, in natural language.

**What you can ask me**
- **Writing** — ideas, questions to draw out memories, draft text (you insert it after reading)
- **Chapters** — read what you've already written, suggest a title or an order
- **App tools** — import and export, photos, book structure, notes
- **Publication** — final review, PDF drafts, your biography's status
- **Orientation** — how the app works, what to do next, a summary of our conversation

**How to get the most from me**
- The page is what you are writing: the text stays above and is always editable. There are no fixed sections to choose
- The black bar “Echo — your writing assistant” opens and closes the chat. Closing it also hides the writing field and the icons
- Ask one thing at a time; for long text ask for a **draft** — then use **Insert in editor** under the message (or reply “yes”). Only then does the clean text go onto the page, without the chat
- Older conversations stay saved. Open “Earlier conversations” to read them. Opening the chat does not scroll through the whole history
- Microphone and voice are the icons on the left of the writing field
- Title and author are in the left menu. Export is always visible at the bottom. Visibility and the other tools are under **Tools**. On a phone, the menu is the icon on the left of the site header
- The suggestions under the chat are clickable examples — try them

**Conversation memory**
- I keep an **internal summary** of our chat so I can follow you even after many messages
- Text you put on the **page always stays in the editor** — it does not depend on the chat
- Ask me to **summarize** what we discussed anytime for a quick recap

**My boundaries**
- I **don't invent facts** about your life: I work only from what you tell me
- I prepare **drafts**, but **you decide** whether to insert them in the editor
- If I don't know something about the app, I'll say so — I won't guess

**Ethics and privacy**
- Your memories remain **yours**: you keep full ownership of your content
- We **don't sell** your data or use it for advertising
- We don't expose your biography beyond the **privacy settings** you choose
- AI processing is **temporary** and only to assist your writing

**Everything in Switzerland**
- Data is hosted **in Switzerland**
- Writing help also runs on infrastructure **resident in Switzerland** (Infomaniak); only spoken replies may be generated in the European Union
- Biography Library is hosted in **Switzerland** — see Privacy and Terms for details

Ask me what you need — to review this guide anytime, click «How to use this AI» at the bottom of the suggestions.`,
  pools: {
    editorFreeflow: {
      writing: [
        'How should I organize my text into chapters?',
        'Can you review what I\'ve written so far?',
        'Suggest a title for a chapter about my family',
        'What should a complete biography include?',
        'How do I turn spoken memories into written text?',
        'The text is too long — how do I make it more readable?',
        'How do I split the text into meaningful parts?',
        'Can you suggest a draft to insert in the document?',
      ],
      capabilities: [
        'What can I ask you about this text?',
        'How do I add a chapter without splitting the text?',
        'How do I import a text I already wrote?',
        'How do I import a Word document?',
        'How do I export to PDF?',
        'How do I add photos?',
        'What is book structure for?',
        'How do notes and reminders work?',
        'How does final review work?',
        'What is my publication status?',
        'Can you suggest a time order without inventing chapters?',
        'Can you summarize what we discussed?',
      ],
    },
    nudge: {
      writing: [
        'Any ideas for what to write next?',
        'What should I focus on now?',
        'What is the next chapter to tackle?',
        'What could I add to this chapter?',
      ],
      capabilities: [
        'What else can I ask you here?',
        'What can you do for me in this app?',
        'How do I export to PDF?',
        'Can you summarize what we discussed?',
        'Which app features can you explain?',
        'How do review and publication work?',
        'How do I import or export text?',
      ],
    },
  },
};

const fr: EchoGuideCopy & { pools: EchoIcebreakerPoolsByContext } = {
  usageGuideIcebreaker: 'Comment utiliser cette IA',
  icebreakerGuideHint: 'Guide et informations :',
  usageGuide: `Bonjour, je suis Echo — votre guide pour écrire votre biographie dans Biography Library. Vous pouvez me parler ou m'écrire, en langage naturel.

**Ce que vous pouvez me demander**
- **Écrire** — idées, questions pour faire remonter les souvenirs, brouillons (vous les insérez après lecture)
- **Chapitres** — lire ce que vous avez déjà écrit, proposer un titre ou un ordre
- **Outils de l'app** — import et export, photos, structure du livre, notes
- **Publication** — relecture finale, brouillons PDF, état de votre biographie
- **Orientation** — fonctionnement de l'app, prochaines étapes, résumé de notre échange

**Comment bien m'utiliser**
- La page est celle sur laquelle vous travaillez : le texte reste au-dessus et se modifie toujours. Il n’y a pas de sections fixes à choisir
- La bande noire « Echo — votre assistant à l’écriture » ouvre et ferme la conversation. La fermer cache aussi le champ et les icônes
- Une question à la fois ; pour un long texte demandez un **brouillon** — puis utilisez **Insérer dans l'éditeur** sous le message (ou répondez « oui »). Alors seulement le texte propre entre dans la page, sans la conversation
- Les anciennes conversations restent. Ouvrez « Conversations précédentes » pour les relire. L’ouverture ne fait pas défiler tout l’historique
- Microphone et voix sont les icônes à gauche du champ
- Titre et auteur sont dans le menu de gauche. Exporter est toujours visible en bas. Visibilité et les autres outils sont sous **Outils**. Sur téléphone, le menu est l’icône à gauche dans l’en-tête du site
- Les suggestions sous le chat sont des exemples cliquables — essayez-les

**Mémoire de la conversation**
- Je conserve un **résumé interne** de notre échange pour vous suivre même après de nombreux messages
- Le texte que vous mettez sur la **page reste toujours dans l'éditeur** — il ne dépend pas du chat
- Demandez-moi un **résumé** de ce que nous avons dit pour un rappel rapide

**Mes limites**
- Je **n'invente pas de faits** sur votre vie : je travaille uniquement à partir de ce que vous me racontez
- Je prépare des **brouillons**, mais **vous décidez** de les insérer dans l'éditeur
- Si je ne sais pas quelque chose sur l'app, je le dis — je ne devine pas

**Éthique et confidentialité**
- Vos souvenirs restent **les vôtres** : vous gardez la pleine propriété de vos contenus
- Nous **ne vendons pas** vos données ni ne les utilisons pour la publicité
- Nous n'exposons pas votre biographie au-delà des **paramètres de confidentialité** que vous choisissez
- Le traitement IA est **temporaire** et uniquement pour vous aider à écrire

**Les données en Suisse**
- Les données sont hébergées **en Suisse**
- L'aide à l'écriture passe aussi par une infrastructure **résidente en Suisse** (Infomaniak) ; seules les réponses vocales peuvent être générées dans l'Union européenne
- Biography Library est hébergée en **Suisse** — voir Confidentialité et Conditions pour les détails

Demandez-moi ce dont vous avez besoin — pour revoir ce guide, cliquez sur « Comment utiliser cette IA » en bas des suggestions.`,
  pools: {
    editorFreeflow: {
      writing: [
        'Comment organiser mon texte en chapitres ?',
        'Pouvez-vous relire ce que j\'ai écrit jusqu\'ici ?',
        'Proposez un titre pour un chapitre sur ma famille',
        'Que doit inclure une biographie complète ?',
        'Comment transformer des souvenirs oraux en texte ?',
        'Le texte est trop long — comment le rendre plus lisible ?',
        'Comment diviser le texte en parties cohérentes ?',
        'Pouvez-vous proposer un brouillon à insérer dans le document ?',
      ],
      capabilities: [
        'Que puis-je vous demander sur ce texte ?',
        'Comment ajouter un chapitre sans couper le texte ?',
        'Comment importer un texte déjà écrit ?',
        'Comment importer un document Word ?',
        'Comment exporter en PDF ?',
        'Comment ajouter des photos ?',
        'À quoi sert la structure du livre ?',
        'Comment fonctionnent notes et rappels ?',
        'Comment fonctionne la relecture finale ?',
        'Quel est l\'état de ma publication ?',
        'Pouvez-vous proposer un ordre dans le temps, sans inventer de chapitres ?',
        'Pouvez-vous résumer notre échange ?',
      ],
    },
    nudge: {
      writing: [
        'D\'autres idées pour la suite ?',
        'Sur quoi devrais-je me concentrer maintenant ?',
        'Quel est le prochain chapitre à aborder ?',
        'Que pourrais-je ajouter à ce chapitre ?',
      ],
      capabilities: [
        'Que puis-je encore vous demander ici ?',
        'Que pouvez-vous faire pour moi dans cette app ?',
        'Comment exporter en PDF ?',
        'Pouvez-vous résumer notre échange ?',
        'Quelles fonctions de l\'app pouvez-vous expliquer ?',
        'Comment fonctionnent relecture et publication ?',
        'Comment importer ou exporter du texte ?',
      ],
    },
  },
};

const de: EchoGuideCopy & { pools: EchoIcebreakerPoolsByContext } = {
  usageGuideIcebreaker: 'So nutzen Sie diese KI',
  icebreakerGuideHint: 'Anleitung und Informationen:',
  usageGuide: `Hallo, ich bin Echo — Ihr Begleiter beim Schreiben Ihrer Biografie in Biography Library. Sie können mit mir sprechen oder schreiben, in natürlicher Sprache.

**Was Sie mich fragen können**
- **Schreiben** — Ideen, Fragen zum Erinnern, Textentwürfe (Sie fügen sie nach dem Lesen ein)
- **Kapitel** — bereits Geschriebenes lesen, einen Titel oder eine Reihenfolge vorschlagen
- **App-Funktionen** — Import und Export, Fotos, Buchstruktur, Notizen
- **Veröffentlichung** — Endprüfung, PDF-Entwürfe, Status Ihrer Biografie
- **Orientierung** — App-Funktion, nächste Schritte, Zusammenfassung unseres Gesprächs

**So nutzen Sie mich am besten**
- Die Seite ist das, woran Sie schreiben: der Text bleibt darüber und ist immer bearbeitbar. Es gibt keine festen Abschnitte zur Auswahl
- Der schwarze Streifen «Echo — dein Schreibassistent» öffnet und schließt den Chat. Schließen blendet auch das Feld und die Symbole aus
- Eine Frage nach der anderen; bei langem Text einen **Entwurf** anfordern — dann **In den Editor einfügen** unter der Nachricht (oder «ja»). Erst dann kommt der bereinigte Text auf die Seite, ohne den Chat
- Ältere Gespräche bleiben gespeichert. «Frühere Gespräche» öffnet sie. Beim Öffnen wird nicht die ganze Historie durchgescrollt
- Mikrofon und Stimme sind die Symbole links am Schreibfeld
- Titel und Autor stehen im linken Menü. Exportieren ist unten immer sichtbar. Sichtbarkeit und die anderen Werkzeuge liegen unter **Werkzeuge**. Auf dem Telefon ist das Menü das Symbol links in der Kopfzeile
- Die Vorschläge unter dem Chat sind klickbare Beispiele — probieren Sie sie

**Gesprächserinnerung**
- Ich führe eine **interne Zusammenfassung** unseres Chats, um Sie auch nach vielen Nachrichten zu begleiten
- Text auf der **Seite bleibt immer im Editor** — er hängt nicht vom Chat ab
- Bitten Sie mich jederzeit um eine **Zusammenfassung** unseres Gesprächs

**Meine Grenzen**
- Ich **erfinde keine Fakten** über Ihr Leben: Ich arbeite nur mit dem, was Sie mir erzählen
- Ich bereite **Entwürfe** vor, aber **Sie entscheiden**, ob Sie sie einfügen
- Wenn ich etwas über die App nicht weiß, sage ich es — ich rate nicht

**Ethik und Datenschutz**
- Ihre Erinnerungen bleiben **Ihre**: Sie behalten das volle Eigentum an Ihren Inhalten
- Wir **verkaufen** Ihre Daten nicht und nutzen sie nicht für Werbung
- Wir zeigen Ihre Biografie nicht über die von Ihnen gewählten **Datenschutzeinstellungen** hinaus
- Die KI-Verarbeitung ist **temporär** und dient nur Ihrer Schreibunterstützung

**Die Daten in der Schweiz**
- Daten werden **in der Schweiz** gehostet
- Auch die Schreibhilfe läuft über **in der Schweiz ansässige** Infrastruktur (Infomaniak); nur gesprochene Antworten können in der Europäischen Union erzeugt werden
- Biography Library wird **in der Schweiz** betrieben — siehe Datenschutz und AGB

Fragen Sie mich, was Sie brauchen — um diese Anleitung erneut zu lesen, klicken Sie unten auf «So nutzen Sie diese KI».`,
  pools: {
    editorFreeflow: {
      writing: [
        'Wie organisiere ich den Text in Kapitel?',
        'Können Sie prüfen, was ich bisher geschrieben habe?',
        'Schlagen Sie einen Titel für ein Kapitel über meine Familie vor',
        'Was sollte eine vollständige Biografie enthalten?',
        'Wie verwandle ich gesprochene Erinnerungen in Text?',
        'Der Text ist zu lang — wie mache ich ihn lesbarer?',
        'Wie teile ich den Text in sinnvolle Teile?',
        'Können Sie einen Entwurf zum Einfügen vorschlagen?',
      ],
      capabilities: [
        'Was kann ich Sie zu diesem Text fragen?',
        'Wie füge ich ein Kapitel hinzu, ohne den Text zu zerschneiden?',
        'Wie importiere ich einen schon geschriebenen Text?',
        'Wie importiere ich ein Word-Dokument?',
        'Wie exportiere ich als PDF?',
        'Wie füge ich Fotos hinzu?',
        'Wozu dient die Buchstruktur?',
        'Wie funktionieren Notizen und Erinnerungen?',
        'Wie funktioniert die Endprüfung?',
        'Wie ist mein Veröffentlichungsstatus?',
        'Können Sie eine zeitliche Ordnung vorschlagen, ohne Kapitel zu erfinden?',
        'Können Sie unser Gespräch zusammenfassen?',
      ],
    },
    nudge: {
      writing: [
        'Weitere Ideen für das nächste Stück?',
        'Worauf sollte ich mich jetzt konzentrieren?',
        'Welches ist das nächste Kapitel?',
        'Was könnte ich zu diesem Kapitel hinzufügen?',
      ],
      capabilities: [
        'Was kann ich hier noch fragen?',
        'Was können Sie für mich in dieser App tun?',
        'Wie exportiere ich als PDF?',
        'Können Sie unser Gespräch zusammenfassen?',
        'Welche App-Funktionen können Sie erklären?',
        'Wie funktionieren Prüfung und Veröffentlichung?',
        'Wie importiere oder exportiere ich Text?',
      ],
    },
  },
};

const byLang: Record<Language, EchoGuideCopy & { pools: EchoIcebreakerPoolsByContext }> = {
  it,
  en,
  fr,
  de,
};

export function getEchoGuideCopy(lang: Language): EchoGuideCopy {
  const copy = byLang[lang] ?? byLang.en;
  return {
    usageGuide: copy.usageGuide,
    usageGuideIcebreaker: copy.usageGuideIcebreaker,
    icebreakerGuideHint: copy.icebreakerGuideHint,
  };
}

export function getEchoIcebreakerPools(lang: Language): EchoIcebreakerPoolsByContext {
  return (byLang[lang] ?? byLang.en).pools;
}

export function getEchoUsageGuideForLocale(lang: Language): string {
  return (byLang[lang] ?? byLang.en).usageGuide;
}
