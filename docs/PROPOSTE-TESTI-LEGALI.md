# Proposte testi legali

**Data:** 15 ottobre 2026  
**Stato:** voci da 1 a 11 approvate da Claudio e inserite in `lib/legal/site-legal.ts` (19 ottobre 2026). Voci 12 e 13 approvate e pubblicate il 24 dicembre 2026; voci 14 e 15 inserite in `site-legal.ts` lo stesso giorno.

## Elenco voci

1. Privacy §3.5 — nuova voce «Echo conversation memory» (testi C, EN/IT/FR/DE)
2. Privacy — tabella di conservazione: riga dopo «AI suggestions» (testi D, EN/IT/FR/DE)
3. Privacy §13.1 — descrizione dell’assistente (fa meno cose, meglio)
4. Privacy §13.1 — scomparsa della traduzione automatica; le traduzioni le scrive l’autore
5. Privacy / Terms — controllo finale prima della stampa (preprint)
6. Privacy — rimozione dei metadati dalle foto
7. Privacy — registrazione del consumo IA (`ai_token_usage`)
8. Condizioni di servizio — foto al massimo 15 (non 30); peso file (5 MB nel testo vs 20 MB nel codice); nessun piano a pagamento (la terza parte è già vera)
9. Condizioni di servizio — affermazione sul controllo prima della pubblicazione (allineare alla realtà dello screening a pezzi)
10. Condizioni di servizio — «certificazione W3C Verifiable Credentials» (non presente oggi; se riappare, sostituire con identificativo UM)
11. Condizioni di servizio — limiti IA: «mensili» nei Terms vs 40 al giorno e 200 a settimana nel codice

12. Cookie §3.1 bis — accesso lungo, due cookie facoltativi
13. Cookie §3.2 e Privacy §3.3 — copia della voce sul dispositivo
14. Privacy e Condizioni di servizio — Supabase è in Svizzera
15. Privacy §19 e Condizioni di servizio §16 — avviso per le modifiche sostanziali, senza i 30 giorni

**Trovate in più (segnalate, senza proposta di correzione in questa bozza):** retention «AI suggestions» solo fino a delete biografia vs purge Echo alla pubblicazione; Privacy §18 IT «non trasferiamo fuori dalla Svizzera» in tensione con altri paragrafi sul beta/UE.

---

## 1. Privacy §3.5 — Echo conversation memory (testo C)

**Dove sta oggi:** Privacy Policy, sezione «3.5 AI-Generated Data» / «3.5 Dati generati dall'IA» (`lib/legal/site-legal.ts`, blocco indice ~43–46 per lingua). Dopo «Prompts and requests submitted to the AI assistant» / «Prompt e richieste inviate all'assistente IA» non c’è alcuna voce sulla memoria di conversazione.

**Frase attuale (EN, voce prompt):** «Prompts and requests submitted to the AI assistant»

**Cosa manca vs codice:** Echo persiste chat (`agent_messages`), riassunto (`agent_threads.rolling_summary`) e note strutturate (`agent_memory_facts`); purge alla pubblicazione e se si disattivano le funzioni IA (`lib/agents/purge-agent-memory.ts`, `lib/server/ai-features-preference.ts`). Non è nelle esportazioni.

**Testo proposto (copiato senza cambi — tutte e quattro le lingue):**

**EN:** Echo conversation memory: while you work on a biography, the AI assistant keeps the chat history, a running summary and short notes (for example people you mention, your preferences, decisions taken and topics still open). This memory may contain personal data of third parties mentioned in the conversation. It is used solely to let you resume your work and to suggest questions; it is never part of the biography and never visible to readers. It is erased when the biography is published and deleted if you turn off AI features or delete the biography or your account. It is not included in data exports but is provided on request at support@biographylibrary.org.

**IT:** Memoria delle conversazioni con Echo: mentre lavori a una biografia, l'assistente AI conserva la cronologia della chat, un riassunto aggiornato e brevi note (per esempio le persone che nomini, le tue preferenze, le decisioni prese e gli argomenti ancora aperti). Questa memoria può contenere dati personali di terze persone menzionate nella conversazione. È usata esclusivamente per permetterti di riprendere il lavoro e per suggerirti domande; non fa mai parte della biografia e non è mai visibile ai lettori. Viene cancellata alla pubblicazione della biografia ed eliminata se disattivi le funzioni di AI o elimini la biografia o il tuo account. Non è inclusa nelle esportazioni dei dati, ma viene fornita su richiesta a support@biographylibrary.org.

**FR:** Mémoire des conversations avec Echo : pendant que vous travaillez sur une biographie, l'assistant IA conserve l'historique de la discussion, un résumé mis à jour et de courtes notes (par exemple les personnes que vous mentionnez, vos préférences, les décisions prises et les sujets encore ouverts). Cette mémoire peut contenir des données personnelles de tiers mentionnés dans la conversation. Elle sert uniquement à vous permettre de reprendre votre travail et à vous suggérer des questions ; elle ne fait jamais partie de la biographie et n'est jamais visible par les lecteurs. Elle est effacée à la publication de la biographie et supprimée si vous désactivez les fonctions d'IA ou supprimez la biographie ou votre compte. Elle n'est pas incluse dans les exports de données, mais vous est fournie sur demande à support@biographylibrary.org.

**DE:** Gesprächsgedächtnis von Echo: Während Sie an einer Biografie arbeiten, speichert der KI-Assistent den Chatverlauf, eine laufend aktualisierte Zusammenfassung und kurze Notizen (zum Beispiel zu erwähnten Personen, Ihren Vorlieben, getroffenen Entscheidungen und offenen Themen). Dieses Gedächtnis kann Personendaten von Dritten enthalten, die im Gespräch erwähnt werden. Es dient ausschliesslich dazu, dass Sie Ihre Arbeit fortsetzen können, und um Fragen vorzuschlagen; es ist nie Teil der Biografie und für Leserinnen und Leser nie sichtbar. Es wird bei der Veröffentlichung der Biografie gelöscht, ebenso wenn Sie die KI-Funktionen deaktivieren oder die Biografie oder Ihr Konto löschen. Es ist nicht in Datenexporten enthalten, wird Ihnen aber auf Anfrage an support@biographylibrary.org bereitgestellt.

---

## 2. Privacy — tabella di conservazione (testo D)

**Dove sta oggi:** Privacy Policy, tabella di conservazione, riga «AI suggestions» / «Suggerimenti dell'IA» (`lib/legal/site-legal.ts`, indici ~187–188).

**Frase attuale (EN):** «AI suggestions» → «Until the associated biography is deleted»

**Cosa è incompleto vs codice:** alla pubblicazione Echo viene già azzerato (`purgeAgentMemoryForBiography`); spegnendo le funzioni IA o cancellando biografia/account pure. Vedi `lib/agents/purge-agent-memory.ts`, `lib/server/ai-features-preference.ts`.

**Testo proposto (copiato senza cambi):**

| Lingua | Tipo | Periodo |
|--------|------|---------|
| EN | Echo conversation memory | Until the biography is published; deleted earlier if AI features are turned off or the biography or account is deleted |
| IT | Memoria delle conversazioni con Echo | Fino alla pubblicazione della biografia; eliminata prima se si disattivano le funzioni di AI o si elimina la biografia o l'account |
| FR | Mémoire des conversations avec Echo | Jusqu'à la publication de la biographie ; supprimée plus tôt en cas de désactivation des fonctions d'IA ou de suppression de la biographie ou du compte |
| DE | Gesprächsgedächtnis von Echo | Bis zur Veröffentlichung der Biografie; früher gelöscht, wenn die KI-Funktionen deaktiviert oder die Biografie bzw. das Konto gelöscht werden |

Posizione: nuova riga **dopo** «AI suggestions».

---

## 3. Privacy §13.1 — descrizione dell’assistente

**Dove sta oggi:** Privacy Policy §13.1 (`lib/legal/site-legal.ts`, indici ~153–158).

**Frasi attuali (EN):** elenco che include grammatica, suggerimenti di frasi, sostituzione di passaggi, «Translates the biography (you always review the result)», «Stimulates memories with guided questions».

**Cosa è falso o datato vs codice:** Echo oggi aiuta a scrivere sulla stessa pagina (bozze da accettare), fa domande, non traduce. Strumenti in barra: grammatica, aiuto, riassunto, revisione. Prova: `lib/agents/prompts/echo.ts`, `docs/PLATFORM_KB.md` (`ai_tools`, `conversation_mode`), editor senza Echo sulle edizioni (`lib/edition-ai.ts`).

**Testo proposto EN:** The optional writing assistant (Echo) and the formatting-bar tools help you with grammar checks, short summaries, clarity feedback, and questions that help you continue writing. Echo can propose wording that enters the page only if you accept it. The assistant can be wrong; you remain responsible for reviewing every suggestion before it becomes part of your biography. They do not publish for you.

**Testo proposto IT:** L’assistente di scrittura opzionale (Echo) e gli strumenti nella barra di formattazione aiutano con il controllo grammaticale, brevi riassunti, indicazioni di chiarezza e domande che ti aiutano a continuare. Echo può proporre un testo che entra nella pagina solo se lo accetti. L’assistente può sbagliare; la revisione di ogni suggerimento resta tua prima che entri nella biografia. Non pubblicano al posto tuo.

---

## 4. Scomparsa della traduzione automatica

**Dove sta oggi:** Privacy §13.1, voce «Translates the biography…» / «Traduce la biografia…» (`site-legal.ts`, indice ~157).

**Frase attuale (EN):** «Translates the biography (you always review the result)»

**Cosa è falso vs codice:** non esiste traduzione automatica; le traduzioni le scrive l’autore (o persona di fiducia) in una seconda edizione. Prova: `docs/PLATFORM_KB.md` sezione `translations` (e le traduzioni in `docs/PLATFORM_KB.{it,fr,de}.md`).

**Testo proposto EN:** Remove the “Translates the biography…” bullet. If a sentence is needed: Translations are written by the author (or someone the author trusts). Biography Library does not machine-translate biographies.

**Testo proposto IT:** Togliere la voce «Traduce la biografia…». Se serve una frase: Le traduzioni le scrive l’autore (o chi di fiducia). Biography Library non traduce le biografie in automatico.

---

## 5. Controllo finale prima della stampa

**Dove sta oggi:** assente nei testi legali.

**Cosa manca vs codice:** esiste `POST /api/publication/preprint-check` («Final check before print»), non bloccante rispetto all’approvazione del PDF finale (`app/api/publication/approve-final-pdf/route.ts`).

**Testo proposto EN:** Before you approve the final PDF, you can run an optional final check that reviews the print-ready text. It does not replace the automated screening at publication and does not by itself publish the biography.

**Testo proposto IT:** Prima di approvare il PDF finale puoi avviare un controllo finale facoltativo sul testo pronto per la stampa. Non sostituisce lo screening automatico alla pubblicazione e non pubblica da solo la biografia.

---

## 6. Rimozione dei metadati dalle foto

**Dove sta oggi:** assente nei testi legali (il fatto è già nel manuale/KB).

**Cosa manca vs codice:** in upload il server ridimensiona, comprime e toglie posizione e altri dati nascosti (`lib/server/photo-processing.ts` e test correlati).

**Testo proposto EN:** When you upload photos, the server resizes and compresses them and removes location and other hidden metadata before storage.

**Testo proposto IT:** Quando carichi le foto, il server le ridimensiona e le comprime e toglie la posizione e gli altri metadati nascosti prima di salvarle.

---

## 7. Registrazione del consumo IA (`ai_token_usage`)

**Dove sta oggi:** assente nei testi legali.

**Cosa manca vs codice:** ogni chiamata AI registrata in `ai_token_usage` (migrazione `20260930115800_ai_token_usage.sql`, `lib/ai/usage-recorder.ts`). Non contiene il testo delle conversazioni; resta dopo il purge della memoria Echo.

**Testo proposto EN:** We record technical usage of AI features (model, purpose, token counts, timestamps) in `ai_token_usage` to enforce limits and operate the service. These records do not store the wording of your chat or biography text.

**Testo proposto IT:** Registriamo l’uso tecnico delle funzioni IA (modello, scopo, conteggio token, orari) in `ai_token_usage` per applicare i limiti e far funzionare il servizio. Queste registrazioni non conservano il testo della chat né della biografia.

---

## 8. Condizioni di servizio — foto 15, peso file, niente piani a pagamento

**Dove sta oggi:** Terms §4 Immagini (`site-legal.ts`, blocco EN ~4500, IT ~3906).

**Frase attuale (EN):** «Each biography may include up to 30 images. Each file is at most 5 megabytes. Video is not accepted. There is no paid plan: the archive stays free.»

**Cosa è falso vs codice:** galleria max **15** (`lib/biography-media-constants.ts`); upload fino a **20 MB** (`lib/server/photo-processing.ts`) mentre il testo legale dice ancora **5 megabyte**. «There is no paid plan» è **vero** rispetto al codice attuale.

**Testo proposto EN:** Each biography may include up to 15 gallery photos, plus a cover. Each upload is at most 20 megabytes before processing. Video is not accepted. There is no paid plan: the archive stays free.

**Testo proposto IT:** Ogni biografia può includere fino a 15 foto in galleria, più una copertina. Ogni file caricato non supera i 20 megabyte prima dell’elaborazione. Non si caricano video. Non esiste un piano a pagamento: l’archivio resta gratuito.

**Nota per l'approvazione:** il testo legale attuale indica ancora 5 MB per file (EN: «the previous legal text said 5 megabytes»; IT: «il testo legale precedente diceva 5 megabyte»).

---

## 9. Condizioni di servizio — controllo prima della pubblicazione

**Dove sta oggi:** Terms e Privacy dicono già che c’è una scansione automatica (EN Terms: «Every biography undergoes automated scanning before publication.» Privacy IT: «Prima della pubblicazione, ogni biografia viene sottoposta a una scansione automatizzata…»). La frase «non verifichiamo i contenuti prima della pubblicazione» **non compare** nel testo attuale di `site-legal.ts`.

**Cosa allineare vs codice:** lo screening automatico esamina tutto il testo pubblico a pezzi (chunk) sull’intera biografia prima della pubblicazione (`lib/server/review-submit-pipeline.ts`, `lib/server/screening-public-text.ts`). Non è una revisione umana obbligatoria di ogni riga; è un controllo automatico sull’intero testo destinato al pubblico.

**Testo proposto EN:** Before publication, every biography’s public text is examined by an automated check that processes the whole public text in segments. This is not a human line-by-line review of every biography.

**Testo proposto IT:** Prima della pubblicazione, tutto il testo pubblico di ogni biografia è esaminato da un controllo automatico che lo elabora a segmenti. Non è una revisione umana riga per riga di ogni biografia.

---

## 10. Condizioni di servizio — W3C Verifiable Credentials → UM

**Dove sta oggi:** in `lib/legal/site-legal.ts` **non compare** «W3C Verifiable Credentials». Compare invece l’identificativo UM (Terms, sezioni su UM / Specifica UM).

**Cosa è falso se riapparisse:** il prodotto emette identificativi UM (`docs/UM-IDENTIFIER-SPEC.md`), non credenziali W3C VC.

**Testo proposto EN:** Each biography receives one permanent UM identifier issued by Biography Library. See the UM Identifier Specification.

**Testo proposto IT:** Ogni biografia riceve un identificativo UM permanente emesso da Biography Library. Vedi la Specifica dell’identificativo UM.

**Nota per l'approvazione:** non si deve dichiarare la conformità a W3C Verifiable Credentials (EN: «Do not claim W3C Verifiable Credentials.»; IT: «Non affermare certificazioni W3C Verifiable Credentials.»).

---

## 11. Condizioni di servizio — limiti IA (mensili vs giorno/settimana)

**Dove sta oggi:** Terms, sezioni sui limiti d’uso dell’assistente (`site-legal.ts`).

**Frase attuale (EN, sintesi):** limiti descritti come giornalieri e **mensili**.

**Cosa è falso vs codice:** grammatica e strumenti correlati usano **40 al giorno** e **200 a settimana** UTC (`lib/ai/grammar-limits.ts`, default `AI_DAILY_LIMIT=40`, `AI_WEEKLY_LIMIT=200` in `.env.example`). Non esiste un tetto mensile nel codice.

**Testo proposto EN:** Fair-use limits for optional AI writing tools are 40 requests per UTC day and 200 per UTC week (Monday–Sunday), unless staff settings say otherwise. There is no separate monthly cap in the product.

**Testo proposto IT:** I limiti di uso equo degli strumenti IA di scrittura opzionali sono 40 richieste al giorno UTC e 200 a settimana UTC (lunedì–domenica), salvo impostazioni dello staff. Nel prodotto non c’è un tetto mensile separato.

---

## 12. Cookie §3.1 e nuova §3.1 bis: accesso lungo

**Stato:** approvata il 24 dicembre 2026. Va pubblicata insieme all'app: la §7 promette che ogni nuovo cookie tecnico è descritto prima di essere usato.

**Dove sta oggi:** Informativa sui cookie, §3.1 «Sessione di accesso». Cita solo il cookie `sb-…-auth-token`.

**Cosa manca vs codice:** due cookie facoltativi, attivi solo con «Resta collegato su questo dispositivo» (`lib/trusted-device-constants.ts`, tabella `trusted_devices`).

**Testo proposto IT:** Accesso lungo (facoltativo). Se scegli «Resta collegato su questo dispositivo», usiamo due cookie tecnici: bl_device, che contiene un codice casuale e serve a riaprire la sessione senza password, e bl_device_on, che segnala soltanto che l'accesso lungo è attivo. Durano 12 mesi e si rinnovano a ogni uso. Sui nostri sistemi conserviamo un'impronta del codice, il tipo di dispositivo e le date di collegamento e di ultimo uso. Puoi scollegare ogni dispositivo dalle Impostazioni; si scollegano tutti anche se cambi la password. Senza la tua scelta questi cookie non vengono creati.

**Testo proposto EN:** Long sign-in (optional). If you choose “Stay signed in on this device”, we use two technical cookies: bl_device, which holds a random code used to reopen your session without a password, and bl_device_on, which only signals that long sign-in is active. They last 12 months and are renewed each time they are used. On our systems we keep a fingerprint of the code, the type of device, and the dates of connection and last use. You can disconnect any device in Settings; changing your password also disconnects them all. Unless you choose this option, these cookies are not created.

**Testo proposto FR:** Connexion prolongée (facultative). Si vous choisissez de rester connecté sur cet appareil, nous utilisons deux cookies techniques : bl_device, qui contient un code aléatoire permettant de rouvrir la session sans mot de passe, et bl_device_on, qui signale seulement que la connexion prolongée est active. Ils durent 12 mois et se renouvellent à chaque utilisation. Dans nos systèmes, nous conservons une empreinte du code, le type d'appareil et les dates de connexion et de dernière utilisation. Vous pouvez déconnecter chaque appareil dans les Paramètres ; changer de mot de passe les déconnecte tous. Sans votre choix, ces cookies ne sont pas créés.

**Testo proposto DE:** Lange Anmeldung (freiwillig). Wenn Sie auf diesem Gerät angemeldet bleiben möchten, verwenden wir zwei technische Cookies: bl_device enthält einen zufälligen Code, mit dem die Sitzung ohne Passwort wieder geöffnet wird; bl_device_on zeigt nur an, dass die lange Anmeldung aktiv ist. Sie gelten 12 Monate und werden bei jeder Nutzung erneuert. In unseren Systemen speichern wir einen Fingerabdruck des Codes, den Gerätetyp sowie das Datum der Verbindung und der letzten Nutzung. Sie können jedes Gerät in den Einstellungen trennen; eine Passwortänderung trennt alle. Ohne Ihre Wahl werden diese Cookies nicht angelegt.

---

## 13. Cookie §3.2 e Privacy §3.3: copia della voce sul dispositivo

**Stato:** approvata il 24 dicembre 2026. Da pubblicare insieme all'app.

**Dove sta oggi:** Cookie §3.2 elenca le preferenze salvate nel browser, ma non la voce. Privacy §3.3 dice solo «Registrazioni vocali».

**Cosa manca vs codice:** la registrazione si salva sul dispositivo mentre si parla (`lib/echo/recording-store.ts`). La funzione di trascrizione non salva l'audio nel nostro archivio.

**Da verificare prima di approvare:** per quanto tempo Infomaniak conserva l'audio e il testo ricevuti. Il codice non lo dice, quindi il testo proposto non fa promesse al riguardo.

**Testo proposto IT:** Registrazioni vocali. Mentre parli, la registrazione si salva sul tuo dispositivo, così non la perdi se l'app si chiude o manca la rete. Per trasformarla in testo la inviamo a Infomaniak, in Svizzera. Non salviamo l'audio nel nostro archivio. La copia sul dispositivo si cancella appena arriva il testo, oppure dopo 30 giorni, alla successiva apertura della biografia; puoi eliminarla prima. Chi usa lo stesso dispositivo e lo stesso browser potrebbe accedervi.

**Testo proposto EN:** Voice recordings. While you speak, the recording is saved on your device so that you do not lose it if the app closes or the connection drops. To turn it into text we send it to Infomaniak, in Switzerland. We do not store the audio in our archive. The copy on your device is deleted as soon as the text arrives, or after 30 days, the next time the biography is opened; you can delete it earlier. Someone using the same device and browser could access it.

**Testo proposto FR:** Enregistrements vocaux. Pendant que vous parlez, l'enregistrement est conservé sur votre appareil, afin de ne pas le perdre si l'app se ferme ou si la connexion manque. Pour le transformer en texte, nous l'envoyons à Infomaniak, en Suisse. Nous ne conservons pas l'audio dans nos archives. La copie sur l'appareil est supprimée dès que le texte arrive, ou après 30 jours, à la prochaine ouverture de la biographie ; vous pouvez la supprimer avant. Une personne utilisant le même appareil et le même navigateur pourrait y accéder.

**Testo proposto DE:** Sprachaufnahmen. Während Sie sprechen, wird die Aufnahme auf Ihrem Gerät gespeichert, damit sie nicht verloren geht, wenn sich die App schliesst oder die Verbindung fehlt. Zur Umwandlung in Text senden wir sie an Infomaniak in der Schweiz. Wir speichern den Ton nicht in unserem Archiv. Die Kopie auf dem Gerät wird gelöscht, sobald der Text da ist, oder nach 30 Tagen beim nächsten Öffnen der Biografie; Sie können sie früher löschen. Wer dasselbe Gerät und denselben Browser benutzt, könnte darauf zugreifen.

---

## 14. Privacy e Condizioni di servizio: Supabase è in Svizzera, non più nell'Unione europea

**Stato:** approvata il 24 dicembre 2026, scrivendo «Svizzera» e non «Zurigo». Correzione indipendente dall'audio.

**Dove sta oggi:** tabella dei fornitori («Supabase Inc. – Unione Europea (temporaneo, fase beta)»), paragrafo «Residenza dei dati», riepilogo beta. Anche la guida pubblica dice ancora «Irlanda» (`docs/PLATFORM_KB*.md`).

**Cosa è falso vs realtà:** il progetto di produzione è nella regione `eu-central-2`, cioè Zurigo (verificato il 24 dicembre 2026). Restano fuori dalla Svizzera le email (Resend) e la voce parlata di Echo (Francia).

**Testo proposto IT (residenza dei dati):** Residenza dei dati – Il sito è ospitato in Svizzera, su Infomaniak. Database, accesso e foto stanno in Svizzera, su Supabase. Durante la beta le email passano da Resend e, se usi la voce, la risposta parlata è generata nell'Unione europea (Francia). La scrittura dell'assistente resta in Svizzera. Questi passaggi fuori dalla Svizzera sono temporanei e finiscono con la pubblicazione al pubblico della versione 1 finale, quando tutto sarà in Svizzera.

**Nota per l'approvazione:** Supabase Inc. è una società statunitense. I dati stanno in Svizzera, ma conviene che chi vi segue sul piano legale valuti se dirlo in modo esplicito. Il §18 italiano negava ogni trasferimento fuori dalla Svizzera, al contrario delle altre lingue: ora dice la stessa cosa.

---

## 15. Privacy §19 e Condizioni di servizio §16: avviso per le modifiche sostanziali

**Stato:** richiesta il 24 dicembre 2026. Il preavviso di 30 giorni per ogni versione rallentava lo sviluppo.

**Testo IT:** Ti invieremo un avviso a ogni modifica sostanziale delle caratteristiche dell'app o del modo in cui trattiamo i tuoi dati. Accettazione esplicita richiesta per modifiche sostanziali a questa Informativa.

**Condizioni di servizio, §16:** stessa formula, riferita ai Termini (approvata il 24 dicembre 2026).

---

## 16. Privacy e Cookie, «Registrazioni vocali»: file audio importati

**Stato:** approvata il 25 dicembre 2026. Va online insieme all'importazione dei file audio.

**Frase aggiunta IT:** Se scegli un file audio già registrato, lo riceve prima il nostro server, in Svizzera, che lo converte e lo cancella appena ha finito o, se interrompi, entro poche ore.

**EN:** If you choose an audio file you already have, our server in Switzerland receives it first, converts it and deletes it as soon as it has finished or, if you stop, within a few hours.

**FR:** Si vous choisissez un fichier audio déjà enregistré, notre serveur, en Suisse, le reçoit d'abord, le convertit et le supprime dès qu'il a terminé ou, si vous interrompez, en quelques heures.

**DE:** Wenn Sie eine bereits vorhandene Audiodatei wählen, empfängt sie zuerst unser Server in der Schweiz, wandelt sie um und löscht sie, sobald er fertig ist, oder, wenn Sie abbrechen, innerhalb weniger Stunden.

---

## 17. Privacy e Condizioni di servizio §11: controllo delle foto, dubbi lievi e traduzione d'emergenza

**Stato:** approvata il 25 dicembre 2026. Va online insieme alle tre corsie di pubblicazione.

**Privacy, foto (frasi aggiunte dopo «prima di salvarle»)**

**IT:** Quando chiedi la pubblicazione, una copia ridotta di ogni foto passa dallo stesso controllo automatico del testo, svolto da un modello di Infomaniak in Svizzera. Il controllo cerca contenuti non pubblicabili e dati privati leggibili, come un documento; non serve a riconoscere le persone. La copia ridotta non viene conservata nel nostro archivio.

**EN:** When you ask to publish, a smaller copy of each photo goes through the same automatic check as the text, carried out by an Infomaniak model in Switzerland. The check looks for content that cannot be published and for readable private data, such as an identity document; it is not used to recognise people. The smaller copy is not kept in our archive.

**FR:** Lorsque vous demandez la publication, une copie réduite de chaque photo passe par le même contrôle automatique que le texte, effectué par un modèle d'Infomaniak en Suisse. Le contrôle recherche les contenus non publiables et les données privées lisibles, comme un document d'identité ; il ne sert pas à reconnaître les personnes. La copie réduite n'est pas conservée dans nos archives.

**DE:** Wenn Sie die Veröffentlichung beantragen, durchläuft eine verkleinerte Kopie jedes Fotos dieselbe automatische Prüfung wie der Text, durchgeführt von einem Modell von Infomaniak in der Schweiz. Die Prüfung sucht nach nicht veröffentlichbaren Inhalten und lesbaren privaten Daten, etwa einem Ausweis; sie dient nicht dazu, Personen zu erkennen. Die verkleinerte Kopie wird nicht in unserem Archiv gespeichert.

**Privacy, controllo prima della pubblicazione (frasi aggiunte in fondo)**

**IT:** Se serve una revisione e nessun revisore che legga la lingua del testo è disponibile, chi rivede può farlo tradurre in automatico da un modello di Infomaniak in Svizzera, solo per decidere. La traduzione non viene pubblicata né conservata; resta traccia che è stata usata.

**EN:** If a review is needed and no reviewer who reads the language of the text is available, the reviewer can have it translated automatically by an Infomaniak model in Switzerland, only in order to decide. The translation is neither published nor kept; a record remains that it was used.

**FR:** Si une révision est nécessaire et qu'aucun réviseur lisant la langue du texte n'est disponible, la personne chargée de la révision peut le faire traduire automatiquement par un modèle d'Infomaniak en Suisse, uniquement pour décider. La traduction n'est ni publiée ni conservée ; il reste une trace de son utilisation.

**DE:** Ist eine Prüfung nötig und niemand verfügbar, der die Sprache des Textes liest, kann die prüfende Person ihn von einem Modell von Infomaniak in der Schweiz automatisch übersetzen lassen, nur um zu entscheiden. Die Übersetzung wird weder veröffentlicht noch gespeichert; ihre Verwendung wird vermerkt.

**Privacy, traduzioni (sostituisce «non traduce le biografie in automatico»)**

**IT:** Biography Library non pubblica traduzioni automatiche delle biografie.

**EN:** Biography Library does not publish machine translations of biographies.

**FR:** Biography Library ne publie pas de traductions automatiques des biographies.

**DE:** Biography Library veröffentlicht keine maschinellen Übersetzungen von Biografien.

**Condizioni di servizio, §11 (sostituisce la descrizione del solo testo)**

**IT:** tutto il testo pubblico e le foto di ogni biografia sono esaminati da un controllo automatico. Se trova solo dubbi lievi, li mostra all'autore, che può correggere o chiedere una revisione; negli altri casi decide una persona.

**EN:** every biography’s whole public text and its photos are examined by an automated check. If it finds only minor doubts, it shows them to the author, who can make changes or ask for a review; in all other cases a person decides.

**FR:** l’ensemble du texte public et les photos de chaque biographie sont examinés par un contrôle automatisé. S’il ne trouve que des doutes légers, il les montre à l’auteur, qui peut corriger ou demander une révision ; dans les autres cas, une personne décide.

**DE:** werden der gesamte öffentliche Text und die Fotos jeder Biografie automatisch geprüft. Findet die Prüfung nur leichte Zweifel, zeigt sie diese der Autorin oder dem Autor, die ändern oder um eine Prüfung durch eine Person bitten können; in allen anderen Fällen entscheidet eine Person.

---

## 18. Privacy e Condizioni di servizio: regola dei 6 mesi, brani di voce, sostenitori, copie di sicurezza

**Stato:** approvata il 25 dicembre 2026. Versione 2.0 di entrambi i documenti, con accettazione esplicita nell'app (`LEGAL_ACCEPTANCE_VERSION`).

**Privacy §11 e Condizioni §13 (paragrafo aggiunto dopo quello sull'Account)**

**IT:** Regola dei 6 mesi. L'account può restare inattivo, ma una biografia mai pubblicata va conclusa entro 6 mesi: dalla sua creazione oppure, per chi aveva già un account, dall'accettazione di questa regola. Ti avvisiamo tre mesi prima, un mese prima e alla scadenza. Allora scegli tu se pubblicarla per tutti, condividerla solo con chi ha il link o prendere altri 6 mesi, una sola volta. Se non scegli, la biografia va in pausa: puoi ancora leggerla e scaricarla, ma per modificarla devi prima scegliere. Non la condividiamo e non la cancelliamo mai al posto tuo. In caso di malattia, lutto o altre difficoltà scrivici: possiamo concedere altro tempo.

**EN:** The 6-month rule. The account can stay unused, but a biography that has never been published should be finished within 6 months: from its creation or, for people who already had an account, from their acceptance of this rule. We notify you three months before, one month before and when the time is up. You then choose whether to publish it for everyone, share it only with people who have the link, or take 6 more months, once. If you do not choose, the biography is paused: you can still read and download it, but you need to choose before editing it. We never share or delete it for you. In case of illness, bereavement or other difficulties, write to us: we can give you more time.

**FR:** Règle des 6 mois. Le compte peut rester inutilisé, mais une biographie jamais publiée doit être terminée dans les 6 mois : à partir de sa création ou, pour les personnes qui avaient déjà un compte, de l'acceptation de cette règle. Nous vous prévenons trois mois avant, un mois avant et à l'échéance. Vous choisissez alors de la publier pour tout le monde, de la partager seulement avec les personnes qui ont le lien, ou de prendre 6 mois de plus, une seule fois. Sans choix de votre part, la biographie est mise en pause : vous pouvez toujours la lire et la télécharger, mais vous devez choisir avant de la modifier. Nous ne la partageons et ne la supprimons jamais à votre place. En cas de maladie, de deuil ou d'autres difficultés, écrivez-nous : nous pouvons accorder plus de temps.

**DE:** 6-Monate-Regel. Das Konto darf ungenutzt bleiben, aber eine nie veröffentlichte Biografie soll innerhalb von 6 Monaten abgeschlossen werden: ab ihrer Erstellung oder, für Personen mit bestehendem Konto, ab der Zustimmung zu dieser Regel. Wir benachrichtigen Sie drei Monate vorher, einen Monat vorher und bei Ablauf. Dann wählen Sie, ob Sie sie für alle veröffentlichen, nur mit Personen teilen, die den Link haben, oder einmalig 6 weitere Monate nehmen. Ohne Ihre Wahl wird die Biografie pausiert: Sie können sie weiterhin lesen und herunterladen, müssen aber wählen, bevor Sie sie bearbeiten. Wir teilen oder löschen sie nie an Ihrer Stelle. Bei Krankheit, Trauer oder anderen Schwierigkeiten schreiben Sie uns: Wir können mehr Zeit gewähren.

**Privacy, brani di voce (voce aggiunta dopo «Registrazioni vocali», che ora rimanda a questi brani; la stessa eccezione entra nella Cookie Policy, versione 1.8)**

**IT:** Brani di voce (facoltativi). Se firmi il consenso nelle Impostazioni, il nostro server in Svizzera ritaglia e conserva fino a 5 brevi brani della tua voce, circa 3 minuti in tutto, dalle registrazioni che fai nell'app da quel momento. Li conserviamo soltanto: non li pubblichiamo, non li usiamo per altro e non riproduciamo la tua voce. Un uso diverso richiederebbe un nuovo consenso. Conserviamo anche il nome con cui hai firmato, la data e il testo che hai accettato. Puoi riascoltare ed eliminare i brani, o ritirare il consenso, quando vuoi: li cancelliamo subito, e dalle copie di sicurezza entro 30 giorni.

**EN:** Voice clips (optional). If you sign the consent in Settings, our server in Switzerland cuts and keeps up to 5 short clips of your voice, about 3 minutes in all, from the recordings you make in the app from then on. We only keep them: we do not publish them, use them for anything else or reproduce your voice. A different use would need a new consent. We also keep the name you signed with, the date and the text you accepted. You can listen to the clips, delete them or withdraw your consent whenever you like: we delete them straight away, and from backup copies within 30 days.

**FR:** Extraits de voix (facultatifs). Si vous signez le consentement dans les Paramètres, notre serveur en Suisse découpe et conserve jusqu'à 5 courts extraits de votre voix, environ 3 minutes en tout, dans les enregistrements que vous faites dans l'application à partir de ce moment. Nous les conservons seulement : nous ne les publions pas, ne les utilisons pas à d'autres fins et ne reproduisons pas votre voix. Un autre usage demanderait un nouveau consentement. Nous conservons aussi le nom avec lequel vous avez signé, la date et le texte accepté. Vous pouvez réécouter et supprimer les extraits, ou retirer votre consentement, quand vous le souhaitez : nous les effaçons immédiatement, et des copies de sauvegarde dans les 30 jours.

**DE:** Stimmausschnitte (freiwillig). Wenn Sie die Einwilligung in den Einstellungen unterschreiben, schneidet unser Server in der Schweiz bis zu 5 kurze Ausschnitte Ihrer Stimme, insgesamt etwa 3 Minuten, aus den Aufnahmen, die Sie ab dann in der App machen, und bewahrt sie auf. Wir bewahren sie nur auf: Wir veröffentlichen sie nicht, verwenden sie nicht anderweitig und bilden Ihre Stimme nicht nach. Eine andere Verwendung würde eine neue Einwilligung erfordern. Wir bewahren auch den Namen Ihrer Unterschrift, das Datum und den akzeptierten Text auf. Sie können die Ausschnitte jederzeit anhören, löschen oder die Einwilligung widerrufen: Wir löschen sie sofort und aus den Sicherungskopien innerhalb von 30 Tagen.

**Privacy §7.4 (paragrafo aggiunto dopo quello sugli sponsor)**

**IT:** Soci e donatori. Quote e donazioni si versano fuori dall'app: con TWINT, sulle pagine di RaiseNow, oppure con un bonifico. RaiseNow, TWINT e le banche trattano i dati del pagamento secondo le loro informative. L'associazione riceve i dati del versamento e, da chi si associa, nome, indirizzo ed email. Li usa per confermare l'adesione, tenere l'elenco dei soci e la contabilità, e li conserva per la durata dell'adesione e per il tempo richiesto dalla legge. Nell'app segniamo soltanto che la persona sostiene l'associazione e da quando, senza importi: serve a non mostrarle più l'invito a donare, e lo vede solo l'amministrazione.

**EN:** Members and donors. Fees and donations are paid outside the app: with TWINT, on RaiseNow's pages, or by bank transfer. RaiseNow, TWINT and the banks process payment data under their own privacy notices. The association receives the payment details and, from people who join, their name, address and email. It uses them to confirm membership and to keep the list of members and the accounts, and keeps them for as long as the membership lasts and for the time required by law. In the app we only note that the person supports the association and since when, without amounts: this is so that we stop showing the invitation to donate, and only administrators can see it.

**FR:** Membres et donateurs. Les cotisations et les dons se versent en dehors de l'application : avec TWINT, sur les pages de RaiseNow, ou par virement. RaiseNow, TWINT et les banques traitent les données de paiement selon leurs propres politiques. L'association reçoit les données du versement et, des personnes qui adhèrent, leur nom, leur adresse et leur e-mail. Elle les utilise pour confirmer l'adhésion, tenir la liste des membres et la comptabilité, et les conserve pendant la durée de l'adhésion et le temps exigé par la loi. Dans l'application, nous notons seulement que la personne soutient l'association et depuis quand, sans montant : cela sert à ne plus lui montrer l'invitation à donner, et seule l'administration le voit.

**DE:** Mitglieder und Spendende. Beiträge und Spenden werden ausserhalb der App bezahlt: mit TWINT auf den Seiten von RaiseNow oder per Überweisung. RaiseNow, TWINT und die Banken bearbeiten die Zahlungsdaten nach ihren eigenen Datenschutzerklärungen. Der Verein erhält die Angaben zur Zahlung und von Personen, die Mitglied werden, Name, Adresse und E-Mail. Er verwendet sie, um die Mitgliedschaft zu bestätigen und die Mitgliederliste sowie die Buchhaltung zu führen, und bewahrt sie für die Dauer der Mitgliedschaft und die gesetzlich verlangte Zeit auf. In der App vermerken wir nur, dass eine Person den Verein unterstützt und seit wann, ohne Beträge: So zeigen wir ihr die Einladung zum Spenden nicht mehr, und nur die Administration sieht es.

**Privacy §8, sicurezza tecnica.** Tolta l'autenticazione a più fattori, che non esiste. «Backup crittografati giornalieri» diventa «copie di sicurezza giornaliere crittografate, conservate in Svizzera per 30 giorni»: è vero solo dopo aver installato `scripts/run-backup-cron.sh` sul server.

**Privacy §16, conservazione.** Aggiunte due righe: brani di voce con il consenso, data e versione dei testi accettati.

---

## Altre frasi che contraddicono il codice (solo segnalazione)

1. Tabella retention «AI suggestions» solo «fino all’eliminazione della biografia» vs purge memoria Echo **alla pubblicazione**. Risolta il 19 ottobre 2026: tolta la riga «Suggerimenti dell'IA» e la voce collegata in §3.5, perché il campo che la motivava (revision_history) non ha più scrittori nell'applicazione; la riga «Echo conversation memory» è già nella tabella. Il punto 2 (paragrafo 18) resta aperto, legato al passaggio di Supabase a Zurigo.
2. Privacy §18 IT («Non trasferiamo dati personali al di fuori della Svizzera») in tensione con altri paragrafi sullo stesso documento relativi a fornitori/UE in fase beta.
