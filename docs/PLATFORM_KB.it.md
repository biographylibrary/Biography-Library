# Biography Library — Base di conoscenza della piattaforma

Version: 1.39 — 2026-12-27

<!-- internal -->
Lingua di questa traduzione: italiano. Allineare a docs/PLATFORM_KB.md (EN). Dopo ogni modifica: npm run kb:sync.
<!-- /internal -->

## account_and_biography_model
<!-- public-title: Un account, una biografia -->

Ogni account gestisce una sola biografia: autobiografia o memorial (scelta irreversibile alla creazione). Non si può aggiungere una seconda biografia. Autobiografia + memorial del padre: due account con email diverse. Memorial per più familiari: un account per persona. Due prospettive sullo stesso defunto: account separati. Creazione solo da /onboarding. Dubbi: https://biographylibrary.org/contacts

Eliminare. Quando elimini una biografia o l’account si tolgono il testo, le foto, i file e le copie conservate nell’archivio. Resta solo un indice senza testo né dati personali, e l’identificativo UM continua a rispondere che è stato emesso. Le copie di sicurezza si cancellano entro 30 giorni. Dopo aver eliminato una biografia puoi crearne un’altra con l’introduzione, anche un memorial.

## platform_intro
<!-- public-title: Cos’è Biography Library -->

Biography Library è un archivio digitale permanente, open source e senza scopo di lucro, gestito da un’associazione a Lugano. L’applicazione e l’inferenza IA di scrittura girano in Svizzera (Infomaniak). Il database e l’accesso sono su Supabase, in Svizzera. Se usi le risposte vocali, possono essere generate nell’Unione europea. Gli utenti scrivono autobiografie o biografie di familiari diretti deceduti. Non è un social network né un business di dati commerciali. L'assistente Aiuto spiega come funziona la piattaforma con linguaggio chiaro e semplice. Non fornisce consulenza legale, medica, fiscale o psicologica. In caso di dubbio, indirizza a https://biographylibrary.org/contacts.

## manifesto
<!-- public-title: Principi -->

Principi chiave: (1) Ogni vita merita memoria. (2) Solo la propria autobiografia o la biografia di un familiare diretto deceduto. (3) Open source AGPL v3. (4) IA open source etica per aiutare a scrivere (Infomaniak in Svizzera); non sostituisce la voce dell’autore; disattivabile. La voce parlata può usare un fornitore UE. (5) Identità dichiarata in registrazione, 18+. (6) Privacy: visibilità privata, solo con il link o pubblica; dati mai venduti. (7) Moderazione rigorosa per contenuti illegali/dannosi. (8) Niente pubblicità o vendita dati. (9) Impegno alla conservazione a lungo termine. (10) Governance associazione non profit a Lugano.

## registration_and_onboarding
<!-- public-title: Registrazione e introduzione -->

Registrazione: nome, cognome, email, password. Minimo 18 anni. I nuovi account entrano in lista d’attesa: la home / è la landing; l’accesso è su /login. Dopo la conferma email vedi solo la data di registrazione, mai il numero in coda. Quando l’associazione dà l’accesso, completa il wizard su /onboarding (non dalla Home) per creare l’unica biografia: tipo (autobiografia o memorial), dichiarazioni legali, titolo o nomi protagonista/scrittore e visibilità. Non si sceglie tra capitoli guidati, importazione o testo già pronto: si arriva su un foglio vuoto. La Home mostra solo la biografia esistente. Catalogo e risolutore UM restano pubblici.

Accesso lungo: spunta «Resta collegato su questo dispositivo» quando accedi, oppure attivalo in Impostazioni, Dispositivi collegati. Dura 12 mesi e si rinnova a ogni uso; è adatto a un telefono preparato da un familiare per chi racconta. Su iPhone e iPad aggiungi prima l’app alla schermata Home, poi accedi da lì. In Impostazioni puoi scollegare un telefono perso (può restare aperto ancora per un’ora al massimo) o uscire da tutti i dispositivi. Uscire chiude solo il dispositivo in uso. Cambiare la password scollega tutti i dispositivi.

Due modi di usare l’app: la Home ti saluta e a ogni apertura propone due pulsanti grandi. «Racconta» è la modalità semplificata: una domanda alla volta, scritta in grande e anche da ascoltare, e un solo pulsante principale per parlare, con la pausa. Poi rileggi le tue parole, e nulla entra nella biografia finché non scegli «Va bene così». Il percorso ha nove argomenti con sette domande ciascuno; si salva nel tuo account e riprende da dove eri rimasto. Puoi scegliere un’altra domanda o un altro argomento. I nove argomenti diventano capitoli: ogni racconto va nel suo, in qualunque ordine tu li racconti. «Rileggi la biografia» mostra un capitolo alla volta o tutta la biografia e la legge ad alta voce con la voce di Echo, in italiano, inglese, francese e tedesco. La voce di Echo è generata da un servizio in Francia, che riceve il testo da leggere; per le altre lingue, o se il servizio non risponde, si usano le voci installate sul dispositivo. Sotto ogni brano, «Cambia» ti permette di dire che cosa è sbagliato, anche più cose insieme (per esempio «Era Locarno, non Lugano»), o di dire la frase come deve essere, di aggiungere qualcosa oppure, se è un racconto, di raccontarlo di nuovo o eliminarlo. La correzione mostra le frasi intere, prima e dopo, con le parole nuove sottolineate. Con «Correggo ancora» si continua dal testo già corretto, e si salva solo se scegli «Va bene così». «Scrivi e racconta» è la modalità esperto: il foglio, Echo, le foto e la pubblicazione. Per cambiare torna alla Home oppure, in «Racconta», apri Impostazioni, dove trovi anche la grandezza delle lettere e il contrasto più forte. «Racconta» richiede le funzioni IA accese e un testo ancora modificabile. Per i memorial mostra il nome della persona ricordata e fa domande diverse, pensate per chi racconta la vita di un altro. Un racconto fatto dal telefono si aggiunge al suo capitolo e non viene cancellato da un editor rimasto aperto su un altro dispositivo. Mentre le parole diventano testo puoi scegliere «Lo faccio dopo»: la registrazione resta sul dispositivo e la riprendi quando vuoi. Una correzione o un’aggiunta interrotta torna al brano a cui si riferiva.

Versione dell’app: in fondo alle Impostazioni vedi quale versione stai usando e se è la più recente. Se l’app aperta è rimasta indietro, un avviso propone «Aggiorna». Non si ricarica mai da sola e l’avviso non appare mentre registri o finché c’è testo non salvato.

Sei mesi per concludere: una biografia mai pubblicata va conclusa entro 6 mesi. La Home mostra la data. Negli ultimi tre mesi, e alla scadenza, lì scegli tu: pubblicarla per tutti, condividerla solo con chi ha il link oppure prendere altri 6 mesi, una sola volta. Speriamo che tu la pubblichi, ma la scelta è sempre tua: nulla viene condiviso o cancellato in automatico. Se non scegli, la biografia va in pausa: puoi leggerla e scaricarla, e torni a modificarla appena scegli. In caso di malattia o lutto scrivi a support@biographylibrary.org. Per chi aveva già un account, i 6 mesi partono quando accetta i testi aggiornati.

La tua voce: nelle Impostazioni puoi firmare un consenso scritto per conservare fino a 5 brevi brani della tua voce, circa 3 minuti in tutto, presi dalle registrazioni fatte nell’app dopo la firma. È facoltativo. I brani vengono solo conservati, mai pubblicati né usati per altro. Puoi riascoltarli, eliminarli o ritirare il consenso, che cancella tutto. I file registrati fuori dall’app non vengono usati.

Testi aggiornati: quando l’informativa sulla privacy o i Termini cambiano in modo sostanziale, l’app ti chiede di accettarli. Senza accettare puoi comunque leggere e scaricare la tua biografia o eliminare l’account.

Novità: quando arriva una funzione importante, la Home mostra un avviso che la spiega. Resta finché non scegli «Ho capito», su ogni dispositivo che usi. Se ce n’è più di uno, vedi il più recente e «Vedi le novità precedenti» apre gli altri.

<!-- internal -->
Non è disponibile per gli account dello staff.
<!-- /internal -->

## writing_modes
<!-- public-title: Come si scrive -->

Un solo foglio, come un programma di scrittura. Non ci sono capitoli di vita già scritti e non c’è una modalità testo libero. I capitoli sono i titoli che l’autore segna. Se il testo non ha titoli, resta intero: i capitoli si aggiungono dopo, non si inventano. Echo può proporre un ordine, per esempio cronologico, e lascia spazio alle riflessioni, non a un elenco di fatti.

Mentre lavori a una biografia, Echo conserva una memoria privata della conversazione: la cronologia della chat, un riassunto aggiornato e brevi note, per esempio le persone che nomini, le tue preferenze, le decisioni prese e gli argomenti ancora aperti. Usa questa memoria solo per aiutarti a riprendere da dove avevi lasciato e per suggerirti domande quando sembra mancare qualcosa. Questa memoria non fa mai parte della biografia e non è mai visibile ai lettori. Viene cancellata quando la biografia viene pubblicata, e anche se disattivi le funzioni di AI o elimini la biografia o il tuo account. Per sapere come vengono trattati i dati dell'AI, consulta l'Informativa sulla privacy.

## ai_tools
<!-- public-title: Strumenti di scrittura IA -->

Il controllo grammaticale sta nel pannello di Echo sotto il foglio (accanto ai pulsanti del microfono e di invio), non in un menu nella barra di formattazione. Seleziona il brano da controllare, fino a 4000 caratteri (per esempio un paragrafo), e premi Controlla Grammatica: controlla solo quel brano (refusi e sintassi, significato preservato) usando Apertus. Se non hai selezionato niente, o la selezione è troppo lunga, compare un avviso e alla IA non viene inviato niente. Il contatore d’uso resta nella barra di formattazione, sopra il conteggio dei caratteri, alto come i pulsanti. Limiti giornalieri (40) e settimanali (200): ogni controllo vale uno. I messaggi di Echo e l’ascolto hanno limiti propri. Reset a mezzanotte UTC e il lunedì UTC. L'IA non inventa fatti né pubblica da sola. Echo e il controllo grammaticale correggono il testo senza cambiare la tua voce: non aggiungono fatti, immagini o emozioni e non rendono drammatico un fatto semplice. Vedi sempre la proposta prima che entri nel foglio. In una traduzione non ci sono strumenti di IA: né controllo grammaticale né Echo.

## conversation_mode
<!-- public-title: Echo sotto il foglio -->

Non esiste una modalità conversazione separata. La biografia è un solo foglio, sempre modificabile. Echo sta sotto: striscia nera «Echo - il tuo assistente alla scrittura», aperta di default. Trascina la striscia per scegliere l’altezza, toccala per usare tutta l’altezza, oppure usa i pulsanti Ingrandisci e Chiudi; sul telefono Echo si chiude quando tocchi il foglio per scrivere. Chiuderla nasconde chat, campo e icone. Una bozza entra nel foglio solo se la accetti. La chat non viene copiata. Le conversazioni vecchie restano e si aprono con Conversazioni precedenti. Non c’è un pulsante flottante. Voce: puoi parlare senza interruzioni fino a 60 minuti per volta. L’app trasforma il racconto in testo un po’ alla volta mentre parli, ed Echo lo riceve tutto insieme quando ti fermi. Mentre registri compare una striscia rossa REC con il tempo trascorso, e il pulsante diventa un quadrato di stop. 30 secondi prima della fine arriva un avviso; allo scadere la registrazione si ferma e viene trascritta da sola. Se la trascrizione non riesce, un pulsante di nuovo tentativo invia di nuovo solo le parti mancanti. Mentre parli, la registrazione si salva anche sul dispositivo. Se l’app si chiude o manca la rete, il racconto ricompare sopra il campo dei messaggi, con i pulsanti per trasformarlo in testo o eliminarlo; se l’app è aperta quando torna la rete, riparte da solo. La copia si cancella appena arriva il testo, oppure dopo 30 giorni. Mentre parli tieni l’app aperta e lo schermo acceso. Parla nella lingua del testo, quella scelta in Strumenti, Lingua del testo: la lingua dell'interfaccia non conta. In 24 ore puoi registrare circa 4 ore di racconto, oppure 60 messaggi brevi. Le risposte di Echo non vengono lette ad alta voce finché non accendi la voce con il pulsante dell'altoparlante; la scelta resta ricordata in questo browser, e un altro clic la spegne.

Echo legge tutta la biografia, anche se è lunga, e può cercare un nome o andare a un capitolo. Echo non cambia il titolo, la visibilità o le impostazioni: spiega dove farlo. In Aiuto, «Chiedi a Echo» compare solo quando Echo si può davvero aprire: funzioni IA accese, accesso concesso e una biografia ancora in scrittura. Se il servizio della voce non risponde, o si raggiunge il limite di ascolto delle ultime 24 ore, legge una voce installata sul dispositivo; se non c’è, Echo non legge ad alta voce.

## editor_interface
<!-- public-title: L’editor -->

L'editor non ha una barra in alto. Nel menu a sinistra: titolo (clic per rinominare), grande come i titoli dei capitoli, e nome dell'autore, poi l'elenco dei capitoli, che si riempie solo quando si segna un titolo di capitolo. In basso: stato di salvataggio, Importa testo o audio sempre visibile, poi Esporta sempre visibile, un filetto, poi Strumenti. Dentro Strumenti: Visibilità (apre una finestra per scegliere tra Privata di default, Famiglia, con un link da copiare: chiunque abbia il link può leggere, senza account, e Pubblica, con scelta della licenza: una volta pubblicata, la biografia è nel catalogo), I miei dati o Chi era questa persona, note, foto, struttura del libro, revisione e pubblicazione. Su un originale, la lingua del testo si sceglie in Strumenti, Lingua del testo; il pulsante Lingua accanto alla dimensione del carattere porta lì. Su telefono e tablet lo stesso menu si apre dall'icona a sinistra nell'intestazione del sito. 
<!-- internal -->
Admin sta solo nel menu account a destra, su ogni formato.
<!-- /internal -->
 Su schermo stretto gli stili stanno nel menu Stile. Il pulsante mostra lo stile scelto finché non lo cambi: Grassetto, Corsivo, Titolo, Elenco •, Elenco # o Citazione.

## um_identifier
<!-- public-title: L’identificativo UM -->

Ogni biografia riceve un identificativo UM permanente alla creazione. Non si sostituisce e non si rigenera. La forma scritta è del tipo UM-0000-XXXX-XXXX-XXXX: UM, trattino, anno UM con almeno quattro cifre, poi il resto. L'anno 0 UM è il 2026 gregoriano. Trattini e maiuscole non cambiano l'identificativo. Lo emette solo Biography Library (Lugano, CHE-416.014.530). 
<!-- internal -->
Non inventarne uno.
<!-- /internal -->
 La spiegazione pubblica è su /um-identifier. L'indirizzo canonico è https://id.biographylibrary.org/ seguito dall'identificativo. Un identificativo emesso risponde per sempre. Se la biografia non è consultabile, la pagina dice che l'identificativo esiste e che il contenuto non è disponibile. L'anno UM serve alle date d'archivio (pubblicazione, crediti, colophon PDF, piè di pagina). Non è mai un anno di nascita o di morte.

## publication_review
<!-- public-title: Che cosa succede quando pubblichi -->

Dopo l’invio, un controllo automatico legge tutto il testo che andrà online: capitoli, parti del libro, didascalie, nomi. Guarda anche le foto. Se non trova nulla da segnalare, la biografia si pubblica da sola. Se ha solo dubbi lievi, la biografia torna a te: vedi quale frase o foto e perché, e puoi correggere e inviarla di nuovo, oppure chiedere che una persona la legga così com’è. Se una persona aveva già chiesto modifiche, è una persona a confermare la correzione. Se c’è qualcosa di più serio, oppure se il controllo non riesce o non è sicuro, una persona legge il testo e decide. In entrambi i casi nel frattempo non si pubblica nulla. I ricordi difficili raccontati con sobrietà, come la guerra, la malattia, un lutto o una violenza subita, non sono un motivo per fermare una biografia.

Il caso va a un revisore che legge la lingua del testo. Ricevi un’email e una notifica, nella tua lingua, quando la revisione comincia e quando finisce. Se servono modifiche vedi il motivo e il testo torna modificabile. Se non è disponibile nessuno che legga la lingua, in caso di emergenza chi rivede può far tradurre il testo in automatico, solo per decidere: la traduzione non viene pubblicata.

Dalla revisione del PDF puoi tornare a scrivere con «Torna alla scrittura»: il testo resta com'è e la revisione del PDF riparte dall'inizio. Una traduzione si può eliminare anche dopo la pubblicazione; l'originale e le sue foto non vengono toccati. Una biografia bloccata dalla piattaforma non si può inviare né pubblicare finché il blocco non viene tolto.

Segnalazioni e ricorsi. Quando qualcuno segnala la tua biografia pubblicata ricevi un avviso, senza alcun dato su chi l’ha segnalata. Se la segnalazione è molto grave, la biografia esce subito dal catalogo finché una persona non decide: nessuna segnalazione la rimuove da sola. Se una persona chiede modifiche o rimuove la biografia, vedi il motivo e puoi fare ricorso una volta, entro 14 giorni dalla decisione. Dopo una decisione così, il nuovo testo è sempre confermato da una persona.

<!-- internal -->
Coda dei revisori (/admin/review): si vede ogni biografia under_review con il motivo (segnalata, dubbi lievi con revisione chiesta dall’autore, foto non controllate, controllo non riuscito, testo cambiato, incompleto), l’assegnatario e un avviso se nessun revisore legge la lingua. «Ripeti il controllo» riesamina il testo attuale e lo pubblica se lo supera. Le lingue dei revisori si impostano in Amministrazione, Utenti; se mancano vale la lingua del profilo. Un caso non viene mai assegnato all’autore della biografia. Promemoria ai giorni 7, 21 e 28, poi ogni settimana. Una revisione rimasta due ore senza un caso aperto ne riceve uno dal lavoro quotidiano.
Corsia dell’autore: solo gravità 1, nessun caso umano precedente, al massimo due ritorni, poi decide una persona (tabella publication_author_checks, riquadro nell’editor). Traduzione d’emergenza: nella pagina di lettura, solo per lo staff che non legge la lingua; se qualcuno la legge si vedono i nomi e serve una conferma; ogni uso resta scritto nel caso.
Segnalazione di livello 1: la biografia diventa suspended_pending_verification e non si chiede un documento; una persona la rimuove o la ripubblica dal caso. Una rimozione dello staff senza segnalazioni crea un caso già deciso (origin staff), così l’autore può fare ricorso.
Staff: /admin/moderation ha il filtro e l’etichetta «Ricorso in attesa»; i ricorsi in attesa si ricordano ogni settimana. Solo gli amministratori possono prendere un caso assegnato a un collega. Una biografia congelata va scongelata prima di approvarla. Una revisione scaduta si riapre da Amministrazione, Biografie: l’autore ha altri 30 giorni.
<!-- /internal -->

## memorial_review_window
<!-- public-title: I primi 30 giorni per i memorial -->

Solo i memorial. Dopo la prima pubblicazione, e di nuovo dopo una ripubblicazione accettata, un memorial pubblico resta in catalogo per 30 giorni con la dicitura «Nei primi 30 giorni». La segnalazione è possibile durante la finestra e resta possibile per sempre dopo. Le autobiografie non hanno questa finestra.

<!-- internal -->
Non esiste lo stato provisional. I 30 giorni sono la data provisional_until. Finché quella data è nel futuro, la dicitura resta. La prima pubblicazione imposta la finestra a 30 giorni da published_at. Una ripubblicazione accettata imposta revised_at e una nuova finestra di 30 giorni da revised_at, senza sostituire published_at. Il primo pacchetto d'archivio di un memorial si deposita solo dopo la finestra in corso.
<!-- /internal -->

## book_structure_photos
<!-- public-title: Struttura del libro e foto -->

Pannello Struttura libro (barra laterale): frontespizio opzionale (Dedica, Epigrafe, Prefazione) e fine libro (Epilogo, Ringraziamenti, Crediti) per PDF. Note e To-Do: blocco note privato, non esportato. Foto: JPG/PNG/WEBP fino a 20 MB ciascuna (il server le ridimensiona e le comprime, e toglie la posizione e gli altri dati nascosti), max 15 in galleria, didascalie, riordino trascinando; incluse nel lettore online e galleria PDF dopo l'ultimo capitolo.

## import_export
<!-- public-title: Importa ed esporta -->

Importa testo o audio è sempre visibile, subito prima di Esporta. Si incolla o si carica .txt, .rtf o .docx sul foglio; un file .txt, .rtf o .docx può pesare fino a 5 MB. Si accetta anche un PDF digitale il cui testo si può selezionare, fino a 30 MB e 1000 pagine. Prima si chiede se tenere la copertina originale. Se sì, quella immagine è la prima pagina del PDF generato. Se la forma è diversa dalla pagina del libro (176×250 mm), non si stira: resta al centro con un bordo beige, lo stesso colore della quarta di copertina. Se la forma coincide già, riempie la pagina. Grassetto, corsivo e titoli restano solo se il carattere del PDF li registra ancora. I titoli diventano capitoli nell'elenco. Un testo senza titoli resta intero. L'interno viene ricomposto come testo, non come foto delle pagine. Se il PDF è solo una fotografia o una scansione, si dice chiaramente, senza promettere di riconoscere la scrittura. Se c'è già del testo, una domanda chiede se sostituirlo o aggiungere il nuovo in fondo. Niente è già scelto. Importa testo o audio è sempre visibile, subito prima di Esporta. Esporta è PDF, Word e testo di tutto il foglio. PDF B5 con copertina e galleria foto opzionale. Il file esportato è tuo.

L'importazione conserva il testo prima del primo titolo, gli a capo, le lettere accentate dei file di testo più vecchi e, dai file .rtf, grassetto, corsivo e titoli. Le foto dentro un file Word non vengono importate, e un avviso lo dice: aggiungile in Foto. I file PDF e Word contengono dedica, prefazione e le altre parti del libro attivate, con le date nella lingua del testo. Il carattere del libro non ha emoji né scritture come il giapponese o l'arabo: prima di creare il PDF, la finestra elenca i segni che mancheranno; restano online e nei file Word e di testo. Se una foto non si scarica, il libro non viene creato e un messaggio spiega perché. Il retro di copertina riporta la licenza che hai scelto, oppure «Tutti i diritti riservati» se non ne hai scelta una.

«Scegli una registrazione audio» accetta un messaggio vocale o una registrazione fatta fuori dall’app: i formati più comuni dei telefoni (M4A, MP3, WAV, OGG, AMR e altri), fino a 2 ore e 300 MB, una alla volta. Una registrazione lunga viene divisa nelle pause, trasformata in testo e mostrata in anteprima prima di aggiungerla al foglio. In «Racconta», sotto ogni domanda, «Uso una registrazione che ho già» fa la stessa cosa e il testo va in quell’argomento. Il file viene convertito dal nostro server, in Svizzera, che lo cancella subito dopo; lo trasforma in testo Infomaniak. Servono le funzioni di intelligenza artificiale attive. Se l’importazione si interrompe dopo la conversione, la riprendi dalla finestra di importazione senza scegliere di nuovo il file.

File di una biografia pubblicata. Il PDF definitivo, il file di testo e il file Word si creano subito dopo la pubblicazione, perché solo allora hanno una data e un indirizzo permanente: può volerci qualche minuto. Si aprono solo per chi può leggere la biografia. Se la biografia diventa privata, torna in bozza o viene eliminata, il collegamento non li apre più.

Il nome nella scheda. L’ultima pagina del libro e i file conservati riportano una scheda con il nome della persona. In un’autobiografia è il nome dell’autore; in un memorial è la persona ricordata. Per scrivere il tuo nome in modo diverso apri Strumenti, I miei dati: il titolo del libro non cambia.

## translations
<!-- public-title: Traduzioni -->

L'autore può tradurre una biografia pubblicata in un'altra lingua. La traduzione la scrive l'autore o chi di fiducia: Biography Library non traduce in automatico e non corregge il testo tradotto. Si parte solo con l'originale pubblicato, una traduzione per lingua. Menu Strumenti → Traduci in un'altra lingua: la lingua parte vuota. Si può importare un file già tradotto, partire da una copia o da un foglio vuoto. Un testo ancora uguale all'originale non si invia. Nell'editor non ci sono grammatica né Echo. Visibilità e licenza seguono l'originale. Copertina e foto sono dell'originale; le didascalie della traduzione si scrivono in Strumenti → Foto: per ogni foto della galleria vedi la didascalia originale e scrivi quella tradotta; senza didascalia tradotta la foto appare senza didascalia. L'identificativo UM nelle uscite è quello dell'originale.

## rights_chapters
<!-- public-title: Diritti e capitoli successivi -->

L'autore mantiene il copyright; la piattaforma è solo custode. Nessun addestramento IA commerciale su biografie private o visibili solo con il link. Capitoli autobiografia: dopo la prima pubblicazione, nuovo capitolo dopo minimo 365 giorni; capitoli pubblicati immutabili. Dopo la morte dell'autore, autobiografia congelata; la famiglia può scrivere biografie separate collegate con account propri. Biografie di deceduti: solo familiari diretti. I memorial hanno una finestra di 30 giorni dopo la pubblicazione (vedi «I primi 30 giorni per i memorial»); la segnalazione resta possibile per sempre.

<!-- internal -->
Vedi memorial_review_window: 30 giorni con la data provisional_until, non uno stato provisional.
<!-- /internal -->

## faq
<!-- public-title: Domande frequenti -->

FAQ: Un account = una biografia (autobiografia O memorial). Serve un'altra? Account separato con altra email. I nuovi account sono in lista d’attesa e vedono solo la data di registrazione, mai il numero in coda. Non si scrive la biografia di un amico vivente. Note e promemoria sono privati e non si esportano. La biografia è un solo foglio. Echo sta sotto; chiudere la striscia nera nasconde la chat. Non ci sono capitoli di vita fissi né testo libero. Importa testo o audio è sempre visibile, subito prima di Esporta, e comprende Word o PDF: i titoli diventano capitoli. Esporta comprende tutto il foglio. La revisione si blocca solo se il foglio è vuoto. Dopo la morte l'autobiografia è congelata. Ogni biografia ha un identificativo UM permanente. I memorial pubblici nei primi 30 giorni restano in catalogo con la dicitura «Nei primi 30 giorni». L'IA commerciale non si addestra sull'archivio.

## offline_manual
<!-- public-title: Usare questo manuale offline -->

Puoi scaricare questo manuale da Aiuto nel piè di pagina del sito o nel menu dell'editor. Il file è un documento Markdown che puoi aprire sul computer o caricare in qualsiasi assistente AI. Descrive come funziona Biography Library. Non sostituisce l'Informativa sulla privacy né le Condizioni di servizio.
