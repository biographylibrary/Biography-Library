export type LegalBlockKind = 'title' | 'version' | 'heading' | 'paragraph' | 'item';

export type LegalBlock = { kind: LegalBlockKind; text: string };

export type LegalDocId = 'privacy' | 'terms' | 'cookies';

export const siteLegal: Record<LegalDocId, Record<'it' | 'en' | 'fr' | 'de', LegalBlock[]>> = {
  "privacy": {
    "it": [
      {
        "kind": "title",
        "text": "Informativa sulla privacy"
      },
      {
        "kind": "version",
        "text": "Versione 2.1 – 27 dicembre 2026"
      },
      {
        "kind": "heading",
        "text": "1. Chi Siamo"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library è un'associazione svizzera senza scopo di lucro con sede legale a Lugano, Ticino, Svizzera, costituita ai sensi degli articoli 60 e seguenti del Codice civile svizzero."
      },
      {
        "kind": "paragraph",
        "text": "Missione: preservare la memoria umana attraverso un archivio permanente, verificato e universale di biografie personali."
      },
      {
        "kind": "paragraph",
        "text": "Contatti:"
      },
      {
        "kind": "item",
        "text": "Sito web: biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Email: support@biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Indirizzo: Lugano, Ticino, Svizzera"
      },
      {
        "kind": "heading",
        "text": "2. Principi Fondamentali"
      },
      {
        "kind": "paragraph",
        "text": "Questa Informativa sulla Privacy si fonda sui Principi Non Negoziabili del nostro Manifesto:"
      },
      {
        "kind": "item",
        "text": "Proprietà dei Dati – Tu sei il proprietario della tua storia; noi ne siamo solo i custodi"
      },
      {
        "kind": "item",
        "text": "Privacy by Design – Massima protezione integrata in ogni livello della piattaforma"
      },
      {
        "kind": "item",
        "text": "IA Etica e Locale – La scrittura avviene in Svizzera, su Infomaniak. Durante la beta la voce può essere generata temporaneamente nell’Unione europea"
      },
      {
        "kind": "item",
        "text": "Hosting Svizzero – Il sito, il database, l’accesso e le foto sono in Svizzera. Durante la beta, le email possono passare temporaneamente fuori. Alla pubblicazione al pubblico della versione 1 finale, tutto sarà in Svizzera"
      },
      {
        "kind": "item",
        "text": "Piena Trasparenza – Nessuna vendita o condivisione commerciale dei tuoi dati, mai"
      },
      {
        "kind": "item",
        "text": "Controllo dell'Utente – Tu decidi chi può accedere alla tua biografia"
      },
      {
        "kind": "item",
        "text": "Minimizzazione dei Dati – Raccogliamo solo i dati minimi strettamente necessari"
      },
      {
        "kind": "heading",
        "text": "3. Quali Dati Raccogliamo"
      },
      {
        "kind": "heading",
        "text": "3.1 Dati di Registrazione"
      },
      {
        "kind": "item",
        "text": "Nome e cognome"
      },
      {
        "kind": "item",
        "text": "Indirizzo email"
      },
      {
        "kind": "item",
        "text": "Password (memorizzata in forma crittografata — mai leggibile da noi)"
      },
      {
        "kind": "paragraph",
        "text": "COSA NON RACCOGLIAMO MAI AL MOMENTO DELLA REGISTRAZIONE:"
      },
      {
        "kind": "item",
        "text": "❌ Documenti d'identità (passaporto, carta d'identità nazionale)"
      },
      {
        "kind": "item",
        "text": "❌ Certificati di nascita, matrimonio o morte"
      },
      {
        "kind": "item",
        "text": "❌ Dati biometrici"
      },
      {
        "kind": "heading",
        "text": "3.2 Verifica dell'identità – Solo su segnalazione"
      },
      {
        "kind": "paragraph",
        "text": "Al momento della registrazione ci basiamo esclusivamente sull'autocertificazione. Solo in caso di segnalazione o ragionevole dubbio potremmo richiedere ulteriore documentazione."
      },
      {
        "kind": "paragraph",
        "text": "Conservazione dei documenti di verifica:"
      },
      {
        "kind": "item",
        "text": "Conservati in archivi offline solo per il tempo necessario (massimo 90 giorni)"
      },
      {
        "kind": "item",
        "text": "Eliminati automaticamente al termine della verifica"
      },
      {
        "kind": "item",
        "text": "Mai condivisi con terze parti commerciali"
      },
      {
        "kind": "heading",
        "text": "3.3 Contenuto biografico"
      },
      {
        "kind": "item",
        "text": "Testo della biografia (nessun limite di caratteri)"
      },
      {
        "kind": "item",
        "text": "Immagini e fotografie"
      },
      {
        "kind": "item",
        "text": "Registrazioni vocali. Mentre parli, la registrazione si salva sul tuo dispositivo, così non la perdi se l'app si chiude o manca la rete. Per trasformarla in testo la inviamo a Infomaniak, in Svizzera. Se scegli un file audio già registrato, lo riceve prima il nostro server, in Svizzera, che lo converte e lo cancella appena ha finito o, se interrompi, entro poche ore. Non salviamo l'audio nel nostro archivio, tranne i brani che ci autorizzi per iscritto a conservare. La copia sul dispositivo si cancella appena arriva il testo, oppure dopo 30 giorni, alla successiva apertura della biografia; puoi eliminarla prima. Chi usa lo stesso dispositivo e lo stesso browser potrebbe accedervi."
      },
      {
        "kind": "item",
        "text": "Brani di voce (facoltativi). Se firmi il consenso nelle Impostazioni, il nostro server in Svizzera ritaglia e conserva fino a 5 brevi brani della tua voce, circa 3 minuti in tutto, dalle registrazioni che fai nell'app da quel momento. Li conserviamo soltanto: non li pubblichiamo, non li usiamo per altro e non riproduciamo la tua voce. Un uso diverso richiederebbe un nuovo consenso. Conserviamo anche il nome con cui hai firmato, la data e il testo che hai accettato. Puoi riascoltare ed eliminare i brani, o ritirare il consenso, quando vuoi: li cancelliamo subito, e dalle copie di sicurezza entro 30 giorni."
      },
      {
        "kind": "item",
        "text": "Metadati (date di creazione, modifiche, lingue, numero di capitolo)"
      },
      {
        "kind": "paragraph",
        "text": "Quando carichi le foto, il server le ridimensiona e le comprime e toglie la posizione e gli altri metadati nascosti prima di salvarle. Quando chiedi la pubblicazione, una copia ridotta di ogni foto passa dallo stesso controllo automatico del testo, svolto da un modello di Infomaniak in Svizzera. Il controllo cerca contenuti non pubblicabili e dati privati leggibili, come un documento; non serve a riconoscere le persone. La copia ridotta non viene conservata nel nostro archivio."
      },
      {
        "kind": "heading",
        "text": "3.4 Dati tecnici e di navigazione"
      },
      {
        "kind": "item",
        "text": "Indirizzo IP (conservato per 12 mesi)"
      },
      {
        "kind": "item",
        "text": "Cookie tecnici necessari"
      },
      {
        "kind": "item",
        "text": "Log di accesso (conservati per 12 mesi)"
      },
      {
        "kind": "item",
        "text": "Preferenze di lingua e impostazioni utente"
      },
      {
        "kind": "heading",
        "text": "3.5 Dati generati dall'IA"
      },
      {
        "kind": "item",
        "text": "Prompt e richieste inviate all'assistente IA"
      },
      {
        "kind": "item",
        "text": "Memoria delle conversazioni con Echo: mentre lavori a una biografia, l'assistente AI conserva la cronologia della chat, un riassunto aggiornato e brevi note (per esempio le persone che nomini, le tue preferenze, le decisioni prese e gli argomenti ancora aperti). Questa memoria può contenere dati personali di terze persone menzionate nella conversazione. È usata esclusivamente per permetterti di riprendere il lavoro e per suggerirti domande; non fa mai parte della biografia e non è mai visibile ai lettori. Viene cancellata alla pubblicazione della biografia ed eliminata se disattivi le funzioni di AI o elimini la biografia o il tuo account. Non è inclusa nelle esportazioni dei dati, ma viene fornita su richiesta a support@biographylibrary.org."
      },
      {
        "kind": "paragraph",
        "text": "Elaborazione della scrittura: in Svizzera, tramite i sistemi IA di Infomaniak, basati su modelli open source. Durante la beta, la voce parlata può essere generata temporaneamente nell’Unione europea."
      },
      {
        "kind": "paragraph",
        "text": "Registriamo l’uso tecnico delle funzioni IA (modello, scopo, conteggio token, orari) in `ai_token_usage` per applicare i limiti e far funzionare il servizio. Queste registrazioni non conservano il testo della chat né della biografia."
      },
      {
        "kind": "heading",
        "text": "4. Quali biografie puoi creare"
      },
      {
        "kind": "heading",
        "text": "4.1 Autobiografie — Il documento biografico vivente"
      },
      {
        "kind": "paragraph",
        "text": "Scrivi la storia della tua vita su un foglio unico. I capitoli sono i titoli che segni nel testo. Dopo la prima pubblicazione, un nuovo capitolo si può aggiungere dopo almeno 365 giorni. Un capitolo pubblicato non si riscrive, salvo la modifica chiesta da un revisore a tutela di una persona citata."
      },
      {
        "kind": "paragraph",
        "text": "Dopo la tua morte, la tua autobiografia viene congelata all'ultimo capitolo che hai pubblicato. Nessuno può aggiungere nulla alla tua voce originale. I membri della tua famiglia possono onorare la tua memoria scrivendo una biografia separata, collegata alla tua autobiografia sulla tua pagina personale."
      },
      {
        "kind": "heading",
        "text": "4.2 Biografie di persone decedute"
      },
      {
        "kind": "paragraph",
        "text": "Queste possono essere scritte esclusivamente da un familiare diretto del defunto. Più membri della famiglia possono scrivere biografie separate della stessa persona — ogni documento riflette la prospettiva del suo autore. Le biografie di persone decedute sono soggette al periodo temporaneo di 30 giorni (vedi Sezione 9)."
      },
      {
        "kind": "paragraph",
        "text": "COSA NON PUOI FARE:"
      },
      {
        "kind": "item",
        "text": "❌ Creare biografie di persone in vita diverse da te stesso"
      },
      {
        "kind": "item",
        "text": "❌ Creare biografie di minori di 18 anni (anche se deceduti)"
      },
      {
        "kind": "item",
        "text": "❌ Creare biografie di persone decedute senza un legame familiare diretto"
      },
      {
        "kind": "item",
        "text": "❌ Pubblicare biografie senza essere in grado di dimostrare la morte della persona se richiesto"
      },
      {
        "kind": "heading",
        "text": "5. Come utilizziamo i tuoi dati"
      },
      {
        "kind": "heading",
        "text": "5.1 Finalità del trattamento"
      },
      {
        "kind": "item",
        "text": "Fornitura del servizio"
      },
      {
        "kind": "item",
        "text": "Gestione del sistema dei capitoli biografici"
      },
      {
        "kind": "item",
        "text": "Assistenza IA"
      },
      {
        "kind": "item",
        "text": "Gestione dell'account"
      },
      {
        "kind": "item",
        "text": "Sicurezza e prevenzione degli abusi"
      },
      {
        "kind": "item",
        "text": "Moderazione dei contenuti automatizzata e umana"
      },
      {
        "kind": "item",
        "text": "Conformità legale"
      },
      {
        "kind": "heading",
        "text": "5.2 Cosa non facciamo mai"
      },
      {
        "kind": "item",
        "text": "❌ Non vendiamo i tuoi dati"
      },
      {
        "kind": "item",
        "text": "❌ Non utilizziamo i tuoi dati per pubblicità o profilazione commerciale"
      },
      {
        "kind": "item",
        "text": "❌ Non addestriamo modelli IA commerciali o proprietari sui tuoi contenuti"
      },
      {
        "kind": "item",
        "text": "❌ Non condividiamo i dati con i governi (salvo ove richiesto dalla legge svizzera)"
      },
      {
        "kind": "item",
        "text": "❌ Non modifichiamo retroattivamente questa Informativa per ridurre le tue tutele"
      },
      {
        "kind": "item",
        "text": "❌ Non raccogliamo documenti d'identità senza una concreta necessità operativa"
      },
      {
        "kind": "item",
        "text": "❌ Non mostriamo pubblicità o loghi di sponsor sulle singole biografie"
      },
      {
        "kind": "heading",
        "text": "6. Base giuridica per il trattamento"
      },
      {
        "kind": "item",
        "text": "Contratto – Per fornire il servizio che hai richiesto"
      },
      {
        "kind": "item",
        "text": "Consenso – Per le funzionalità IA (revocabile in qualsiasi momento)"
      },
      {
        "kind": "item",
        "text": "Obbligo legale – Per rispettare la legge svizzera (nFADP) e il GDPR per gli utenti dell'UE"
      },
      {
        "kind": "item",
        "text": "Interesse legittimo – Per prevenire le frodi e garantire la sicurezza della piattaforma"
      },
      {
        "kind": "heading",
        "text": "7. Con chi condividiamo i tuoi dati"
      },
      {
        "kind": "heading",
        "text": "7.1 Fornitori di servizi"
      },
      {
        "kind": "paragraph",
        "text": "Fornitore"
      },
      {
        "kind": "paragraph",
        "text": "Sede"
      },
      {
        "kind": "paragraph",
        "text": "Ruolo"
      },
      {
        "kind": "paragraph",
        "text": "Garanzie"
      },
      {
        "kind": "paragraph",
        "text": "Infomaniak SA"
      },
      {
        "kind": "paragraph",
        "text": "Svizzera"
      },
      {
        "kind": "paragraph",
        "text": "Hosting, infrastruttura e AI"
      },
      {
        "kind": "paragraph",
        "text": "DPA conforme a nLPD/GDPR, dati in CH"
      },
      {
        "kind": "paragraph",
        "text": "Supabase Inc."
      },
      {
        "kind": "paragraph",
        "text": "Svizzera"
      },
      {
        "kind": "paragraph",
        "text": "Database, autenticazione, archiviazione delle foto"
      },
      {
        "kind": "paragraph",
        "text": "Conforme al GDPR; dati in Svizzera"
      },
      {
        "kind": "paragraph",
        "text": "Resend"
      },
      {
        "kind": "paragraph",
        "text": "Unione Europea (temporaneo, fase beta)"
      },
      {
        "kind": "paragraph",
        "text": "Invio delle email transazionali"
      },
      {
        "kind": "paragraph",
        "text": "Conforme al GDPR; trasferimento temporaneo, termina con la versione 1 finale in Svizzera"
      },
      {
        "kind": "paragraph",
        "text": "⚠️ La voce di Echo, che legge le risposte, le domande e i brani della biografia quando scegli di ascoltarli, è generata nell’Unione europea (Francia); puoi non usarla. La scrittura dell’assistente resta in Svizzera, su Infomaniak. I trasferimenti verso l’Unione europea elencati sopra sono temporanei: finiscono con la pubblicazione al pubblico della versione 1 finale, quando tutto sarà in Svizzera."
      },
      {
        "kind": "paragraph",
        "text": "L’app è in linea, in versione beta. I dati dell’account e delle biografie restano sull’infrastruttura usata per il servizio."
      },
      {
        "kind": "heading",
        "text": "7.2 Accesso familiare"
      },
      {
        "kind": "paragraph",
        "text": "I membri della famiglia possono accedere ai tuoi contenuti esclusivamente in base alle autorizzazioni che hai impostato."
      },
      {
        "kind": "heading",
        "text": "7.3 Autorità pubbliche"
      },
      {
        "kind": "paragraph",
        "text": "Condividiamo i tuoi dati con le autorità governative solo se richiesto da una valida ordinanza di un tribunale svizzero, se necessario per prevenire un reato grave o se obbligatorio ai sensi della nLPD o del Codice penale svizzero."
      },
      {
        "kind": "heading",
        "text": "7.4 Sponsor"
      },
      {
        "kind": "paragraph",
        "text": "I dati degli utenti non vengono mai condivisi con gli sponsor. Gli sponsor non possono accedere ai dati personali, non possono influenzare la moderazione dei contenuti e i loro loghi non compaiono mai sulle biografie individuali — ma solo sul sito web istituzionale, sull'app e sui materiali promozionali."
      },
      {
        "kind": "paragraph",
        "text": "Soci e donatori. Quote e donazioni si versano fuori dall'app: con TWINT, sulle pagine di RaiseNow, oppure con un bonifico. RaiseNow, TWINT e le banche trattano i dati del pagamento secondo le loro informative. L'associazione riceve i dati del versamento e, da chi si associa, nome, indirizzo ed email. Li usa per confermare l'adesione, tenere l'elenco dei soci e la contabilità, e li conserva per la durata dell'adesione e per il tempo richiesto dalla legge. Nell'app segniamo soltanto che la persona sostiene l'associazione e da quando, senza importi: serve a non mostrarle più l'invito a donare, e lo vede solo l'amministrazione."
      },
      {
        "kind": "heading",
        "text": "8. Dove sono conservati i tuoi dati"
      },
      {
        "kind": "paragraph",
        "text": "Residenza dei dati – Il sito è ospitato in Svizzera, su Infomaniak. Database, accesso e foto stanno in Svizzera, su Supabase. Durante la beta le email passano da Resend e la voce di Echo, che legge le risposte, le domande e i brani della biografia quando scegli di ascoltarli, è generata nell’Unione europea (Francia). La scrittura dell’assistente resta in Svizzera. Questi passaggi fuori dalla Svizzera sono temporanei e finiscono con la pubblicazione al pubblico della versione 1 finale, quando tutto sarà in Svizzera."
      },
      {
        "kind": "paragraph",
        "text": "Sicurezza tecnica: crittografia in transito (TLS 1.3+), crittografia a riposo, copie di sicurezza giornaliere crittografate, conservate in Svizzera per 30 giorni, log di controllo, codice open source verificabile (AGPL v3)."
      },
      {
        "kind": "heading",
        "text": "9. Periodo temporaneo per le biografie di persone decedute"
      },
      {
        "kind": "paragraph",
        "text": "Quando un familiare pubblica la biografia di una persona deceduta, questa resta pubblica nel catalogo, con la dicitura “Nei primi 30 giorni”. Non è uno stato separato. Durante questo periodo:"
      },
      {
        "kind": "item",
        "text": "La biografia resta pubblicata e consultabile"
      },
      {
        "kind": "item",
        "text": "Chiunque sia menzionato — o i suoi familiari diretti — può presentare una segnalazione e richiedere di non comparire"
      },
      {
        "kind": "item",
        "text": "L'autore può scegliere di avvisare direttamente le persone citate, ma non è tenuto a farlo"
      },
      {
        "kind": "item",
        "text": "Il “Segnala” pulsante è accessibile all'intera community"
      },
      {
        "kind": "paragraph",
        "text": "Alla fine dei 30 giorni:"
      },
      {
        "kind": "item",
        "text": "La dicitura sparisce e la biografia resta pubblicata"
      },
      {
        "kind": "item",
        "text": "Una segnalazione si può fare anche dopo i 30 giorni. Se la biografia viene ripubblicata dopo una revisione richiesta, i 30 giorni ricominciano"
      },
      {
        "kind": "paragraph",
        "text": "Prima della pubblicazione, ogni biografia viene sottoposta a una scansione automatizzata per rilevare contenuti che violano i livelli di moderazione definiti nei Termini di Servizio. Se serve una revisione e nessun revisore che legga la lingua del testo è disponibile, chi rivede può farlo tradurre in automatico da un modello di Infomaniak in Svizzera, solo per decidere. La traduzione non viene pubblicata né conservata; resta traccia che è stata usata."
      },
      {
        "kind": "heading",
        "text": "10. Controllo degli Accessi"
      },
      {
        "kind": "paragraph",
        "text": "Livello di Privacy"
      },
      {
        "kind": "paragraph",
        "text": "Chi Può Accedere"
      },
      {
        "kind": "paragraph",
        "text": "Privato"
      },
      {
        "kind": "paragraph",
        "text": "Solo tu"
      },
      {
        "kind": "paragraph",
        "text": "Semi-privato"
      },
      {
        "kind": "paragraph",
        "text": "Chiunque abbia il link diretto (non indicizzato dai motori di ricerca). Nell’app si chiama «Famiglia»."
      },
      {
        "kind": "paragraph",
        "text": "Pubblico"
      },
      {
        "kind": "paragraph",
        "text": "Tutti (indicizzato; licenza a scelta dell'autore: Creative Commons BY-NC-SA 4.0 o BY-SA 4.0)"
      },
      {
        "kind": "heading",
        "text": "11. Account e Biografia — Distinzione Permanente"
      },
      {
        "kind": "paragraph",
        "text": "L'Account è il tuo strumento operativo personale. Rimane inattivo per tutto il tempo in cui non viene utilizzato — senza conseguenze e senza alcun meccanismo automatico di eliminazione o archiviazione. L'account rimane disponibile per l'autore a tempo indeterminato."
      },
      {
        "kind": "paragraph",
        "text": "Regola dei 6 mesi. L'account può restare inattivo, ma una biografia mai pubblicata va conclusa entro 6 mesi: dalla sua creazione oppure, per chi aveva già un account, dall'accettazione di questa regola. Ti avvisiamo tre mesi prima, un mese prima e alla scadenza. Allora scegli tu se pubblicarla per tutti, condividerla solo con chi ha il link o prendere altri 6 mesi, una sola volta. Se non scegli, la biografia va in pausa: puoi ancora leggerla e scaricarla, ma per modificarla devi prima scegliere. Non la condividiamo e non la cancelliamo mai al posto tuo. In caso di malattia, lutto o altre difficoltà scrivici: possiamo concedere altro tempo."
      },
      {
        "kind": "paragraph",
        "text": "La Biografia è il contenuto d'archivio permanente. Sopravvive all'account, sopravvive all'autore e appartiene alla memoria collettiva dell'umanità."
      },
      {
        "kind": "paragraph",
        "text": "Dopo la morte dell'autore: la biografia viene congelata all'ultimo capitolo pubblicato. I familiari diretti possono richiedere la gestione dell'account fornendo la documentazione appropriata. Biography Library non eliminerà mai unilateralmente una biografia. L'eliminazione può avvenire solo su richiesta esplicita dell'autore, dei familiari aventi diritto o in caso di una violazione confermata delle regole di moderazione."
      },
      {
        "kind": "heading",
        "text": "12. I tuoi diritti"
      },
      {
        "kind": "heading",
        "text": "12.1 Diritto di accesso"
      },
      {
        "kind": "paragraph",
        "text": "Puoi richiedere una copia di tutti i dati personali in nostro possesso che ti riguardano."
      },
      {
        "kind": "heading",
        "text": "12.2 Diritto di rettifica"
      },
      {
        "kind": "paragraph",
        "text": "Puoi correggere le informazioni inesatte in qualsiasi momento."
      },
      {
        "kind": "heading",
        "text": "12.3 Diritto alla cancellazione"
      },
      {
        "kind": "paragraph",
        "text": "Autobiografie: cancellazione completa su richiesta. Dati cancellati entro 90 giorni. Un capitolo pubblicato non si riscrive, salvo la modifica chiesta da un revisore a tutela di una persona citata. L’intera autobiografia può comunque essere cancellata."
      },
      {
        "kind": "paragraph",
        "text": "Quando una biografia o un capitolo viene cancellato, la piattaforma elimina la versione precedente da archiviazione, dal contenuto sorgente, dalla cronologia delle versioni, dai documenti esportati e dai frammenti usati per la ricerca. Le copie già scaricate da altri, prima della cancellazione, non possono essere ritirate."
      },
      {
        "kind": "paragraph",
        "text": "L’identificativo permanente UM della biografia non viene eliminato: continua a rispondere dichiarando che l’identificativo esiste ed è stato emesso, anche quando il contenuto non è più consultabile al pubblico."
      },
      {
        "kind": "paragraph",
        "text": "Biografie di persone decedute nel periodo temporaneo: cancellazione immediata su richiesta."
      },
      {
        "kind": "paragraph",
        "text": "Biografie definitive di persone decedute: hai il diritto di richiederne la cancellazione. In casi eccezionali — laddove esista un documentato interesse storico o archivistico — Biography Library può fornire una giustificazione scritta per una valutazione diversa. In caso di disaccordo, hai il diritto di presentare un reclamo all'FDPIC."
      },
      {
        "kind": "heading",
        "text": "12.4 Diritto alla portabilità dei dati"
      },
      {
        "kind": "paragraph",
        "text": "Esporta i tuoi contenuti nei formati disponibili più comuni in qualsiasi momento."
      },
      {
        "kind": "heading",
        "text": "12.5 Diritto di limitazione, opposizione e revoca del consenso"
      },
      {
        "kind": "paragraph",
        "text": "Puoi limitare il trattamento, opporti al trattamento basato su un interesse legittimo o revocare il consenso per l'IA in qualsiasi momento — senza che ciò influisca sull'archiviazione delle tue biografie."
      },
      {
        "kind": "heading",
        "text": "12.6 Diritto di proporre reclamo"
      },
      {
        "kind": "paragraph",
        "text": "Svizzera: FDPIC — Feldeggweg 1, CH-3003 Berna — www.edoeb.admin.chEU: l'autorità di controllo della protezione dei dati del tuo paese di residenza."
      },
      {
        "kind": "paragraph",
        "text": "Come esercitare i propri diritti: support@biographylibrary.org — oggetto: Richiesta GDPR/nFADP Risposta fornita il prima possibile e in ogni caso entro 30 giorni."
      },
      {
        "kind": "heading",
        "text": "13. Intelligenza Artificiale"
      },
      {
        "kind": "heading",
        "text": "13.1 Cosa fa l'IA"
      },
      {
        "kind": "paragraph",
        "text": "L’assistente di scrittura opzionale (Echo) e gli strumenti nella barra di formattazione aiutano con il controllo grammaticale, brevi riassunti, indicazioni di chiarezza e domande che ti aiutano a continuare. Echo può proporre un testo che entra nella pagina solo se lo accetti. L’assistente può sbagliare; la revisione di ogni suggerimento resta tua prima che entri nella biografia. Non pubblicano al posto tuo."
      },
      {
        "kind": "paragraph",
        "text": "Le traduzioni le scrive l’autore (o chi di fiducia). Biography Library non pubblica traduzioni automatiche delle biografie."
      },
      {
        "kind": "paragraph",
        "text": "Prima di approvare il PDF finale puoi avviare un controllo finale facoltativo sul testo pronto per la stampa. Non sostituisce lo screening automatico alla pubblicazione e non pubblica da solo la biografia."
      },
      {
        "kind": "heading",
        "text": "13.2 Cosa NON fa l'IA"
      },
      {
        "kind": "item",
        "text": "❌ Non inventa fatti o eventi"
      },
      {
        "kind": "item",
        "text": "❌ Non modifica il testo senza la tua esplicita approvazione"
      },
      {
        "kind": "item",
        "text": "❌ Non pubblica nulla automaticamente"
      },
      {
        "kind": "item",
        "text": "❌ Non utilizza i tuoi contenuti per addestrare modelli di IA commerciali o proprietari"
      },
      {
        "kind": "heading",
        "text": "13.3 Elaborazione locale e trasparenza"
      },
      {
        "kind": "paragraph",
        "text": "La scrittura dell’assistente avviene in Svizzera tramite i sistemi di IA di Infomaniak. La voce di Echo, che legge le risposte, le domande e i brani della biografia quando scegli di ascoltarli, è generata da un servizio nell’Unione europea (Francia), che per farlo riceve quel testo. Puoi non usare la voce. Questo passaggio è temporaneo e finisce con la pubblicazione al pubblico della versione 1 finale."
      },
      {
        "kind": "heading",
        "text": "13.4 Biografie pubbliche e sistemi di IA esterni"
      },
      {
        "kind": "paragraph",
        "text": "Le biografie pubblicate come pubbliche sono accessibili su internet. Biography Library dichiara esplicitamente che i contenuti dell'archivio non devono essere utilizzati per addestrare modelli di intelligenza artificiale commerciali o proprietari. I sistemi di intelligenza artificiale distribuiti con una licenza open source riconosciuta dall'OSI possono accedere all'archivio pubblico come fonte di riferimento verificata, con attribuzione obbligatoria della fonte e dell'autore. Le biografie private, semi-private e familiari sono tecnicamente inaccessibili a qualsiasi sistema esterno."
      },
      {
        "kind": "heading",
        "text": "14. Sistema di segnalazione"
      },
      {
        "kind": "paragraph",
        "text": "Ogni biografia include un pulsante “Segnala” accessibile all'intera comunità. Le segnalazioni vengono gestite il prima possibile e in ogni caso entro 30 giorni. Se la segnalazione riguarda contenuti di Livello 1, la biografia esce subito dal pubblico e una persona decide se rimuoverla: nessuna segnalazione la rimuove da sola. I dettagli completi del processo sono stabiliti nei Termini di Servizio."
      },
      {
        "kind": "heading",
        "text": "15. Cookie e tracciamento"
      },
      {
        "kind": "paragraph",
        "text": "Cookie tecnici necessari (nessun consenso richiesto): token di sessione, protezione CSRF, impostazioni sulla privacy. La lingua scelta è salvata nella memoria del browser, non in un cookie."
      },
      {
        "kind": "paragraph",
        "text": "❌ Nessun cookie di profilazione sulle singole pagine delle biografie."
      },
      {
        "kind": "paragraph",
        "text": "Qualora dovessimo implementare l'analisi del traffico, utilizzeremo esclusivamente soluzioni self-hosted in Svizzera, con preavviso agli utenti."
      },
      {
        "kind": "heading",
        "text": "16. Conservazione dei dati"
      },
      {
        "kind": "paragraph",
        "text": "Tipo di dati"
      },
      {
        "kind": "paragraph",
        "text": "Periodo di conservazione"
      },
      {
        "kind": "paragraph",
        "text": "Informazioni sull'account"
      },
      {
        "kind": "paragraph",
        "text": "Permanentemente"
      },
      {
        "kind": "paragraph",
        "text": "Contenuto biografico"
      },
      {
        "kind": "paragraph",
        "text": "Permanentemente (missione di archiviazione)"
      },
      {
        "kind": "paragraph",
        "text": "Log di accesso"
      },
      {
        "kind": "paragraph",
        "text": "12 mesi"
      },
      {
        "kind": "paragraph",
        "text": "Indirizzi IP"
      },
      {
        "kind": "paragraph",
        "text": "12 mesi"
      },
      {
        "kind": "paragraph",
        "text": "Documenti di verifica dell'identità"
      },
      {
        "kind": "paragraph",
        "text": "Massimo 90 giorni"
      },
      {
        "kind": "paragraph",
        "text": "Memoria delle conversazioni con Echo"
      },
      {
        "kind": "paragraph",
        "text": "Fino alla pubblicazione della biografia; eliminata prima se si disattivano le funzioni di AI o si elimina la biografia o l'account"
      },
      {
        "kind": "paragraph",
        "text": "Backup"
      },
      {
        "kind": "paragraph",
        "text": "30 giorni, poi eliminazione permanente"
      },
      {
        "kind": "paragraph",
        "text": "Brani di voce e relativo consenso"
      },
      {
        "kind": "paragraph",
        "text": "Fino al ritiro del consenso o all'eliminazione dell'account"
      },
      {
        "kind": "paragraph",
        "text": "Data e versione dei testi accettati"
      },
      {
        "kind": "paragraph",
        "text": "Fino all'eliminazione dell'account"
      },
      {
        "kind": "paragraph",
        "text": "Pacchetto d'archivio versionato"
      },
      {
        "kind": "paragraph",
        "text": "Conservato per ogni versione pubblicata, insieme al contenuto biografico"
      },
      {
        "kind": "heading",
        "text": "17. Protezione dei minori"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library è destinata esclusivamente a persone di età pari o superiore a 18 anni. I minori non possono creare account, scrivere biografie o essere oggetto di biografie. Unica eccezione: una menzione generale di figli minori all'interno della propria autobiografia, senza dettagli personali sensibili."
      },
      {
        "kind": "heading",
        "text": "18. Trasferimenti internazionali di dati"
      },
      {
        "kind": "paragraph",
        "text": "Database, accesso e foto stanno in Svizzera, su Supabase. Durante la beta le email passano da Resend e la voce di Echo, che legge le risposte, le domande e i brani della biografia quando scegli di ascoltarli, è generata nell’Unione europea (Francia). La scrittura dell’assistente resta in Svizzera, su Infomaniak. Questi passaggi fuori dalla Svizzera sono temporanei e finiscono con la pubblicazione al pubblico della versione 1 finale, quando tutto sarà in Svizzera."
      },
      {
        "kind": "paragraph",
        "text": "Utente"
      },
      {
        "kind": "paragraph",
        "text": "Protezione applicabile"
      },
      {
        "kind": "paragraph",
        "text": "Svizzera"
      },
      {
        "kind": "paragraph",
        "text": "nLPD"
      },
      {
        "kind": "paragraph",
        "text": "UE / SEE"
      },
      {
        "kind": "paragraph",
        "text": "GDPR (Svizzera–UE"
      },
      {
        "kind": "paragraph",
        "text": "Altri paesi"
      },
      {
        "kind": "paragraph",
        "text": "nLPD svizzera"
      },
      {
        "kind": "heading",
        "text": "19. Modifiche alla presente Informativa"
      },
      {
        "kind": "paragraph",
        "text": "Ti invieremo un avviso a ogni modifica sostanziale delle caratteristiche dell’app o del modo in cui trattiamo i tuoi dati. Accettazione esplicita richiesta per modifiche sostanziali a questa Informativa."
      },
      {
        "kind": "paragraph",
        "text": "Non retroattività: non modificheremo mai questa Informativa per ridurre le tutele già concesse agli utenti."
      },
      {
        "kind": "paragraph",
        "text": "Cronologia delle versioni: v2.1 — 27 dicembre 2026 — Nessuna segnalazione rimuove da sola una biografia: decide una persona, e contro ogni rimozione si può fare ricorso. Tolto il livello «Solo Famiglia», che nell’app non esiste. v1.2 — 29 settembre 2026 — Foto, controllo automatico, identificativo UM, licenze, corsie di segnalazione, fornitori e cookie allineati al prodotto. v1.1 — 28 settembre 2026 — Durante la beta alcuni pezzi stanno ancora fuori dalla Svizzera, in modo temporaneo, e tornano in Svizzera con la pubblicazione al pubblico della versione 1 finale. v1.0 — 25 settembre 2026 — piattaforma in linea, primi 30 giorni, cookie dell’app"
      },
      {
        "kind": "heading",
        "text": "20. Cosa succede se Biography Library chiude"
      },
      {
        "kind": "item",
        "text": "Almeno 6 mesi di preavviso a tutti gli utenti"
      },
      {
        "kind": "item",
        "text": "Esportazione dei dati nei formati disponibili più comuni"
      },
      {
        "kind": "item",
        "text": "Codice sorgente pubblico (AGPL v3) — chiunque può continuare il progetto"
      },
      {
        "kind": "item",
        "text": "Fork della community attivamente incoraggiato"
      },
      {
        "kind": "heading",
        "text": "21. Open Source e Trasparenza"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library è completamente open source sotto AGPL v3: github.com/BiographyLibrary/Biography-Library"
      },
      {
        "kind": "paragraph",
        "text": "L'identificativo permanente UM di ogni biografia pubblicata è rilasciato esclusivamente dall'Associazione Biography Library, secondo la specifica pubblica descritta alla Sezione 10 dei Termini di Servizio; nessun altro soggetto è autorizzato a emetterlo."
      },
      {
        "kind": "heading",
        "text": "22. Contatti"
      },
      {
        "kind": "item",
        "text": "Email: support@biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Oggetto consigliato: Richiesta Privacy/GDPR/nFADP oppure Segnalazione"
      },
      {
        "kind": "item",
        "text": "Tempo di risposta: il prima possibile e in ogni caso entro 30 giorni"
      },
      {
        "kind": "paragraph",
        "text": "FDPIC: Feldeggweg 1, CH-3003 Berna — www.edoeb.admin.ch"
      },
      {
        "kind": "heading",
        "text": "23. Lingua e foro competente"
      },
      {
        "kind": "paragraph",
        "text": "Disponibile in: inglese, italiano, francese, tedesco. La versione italiana è quella legalmente vincolante."
      },
      {
        "kind": "paragraph",
        "text": "Legge applicabile: nFADP · GDPR (utenti UE/SEE) · Codice civile svizzero · Codice penale svizzero"
      },
      {
        "kind": "paragraph",
        "text": "Foro competente: Tribunali di Lugano, Ticino, Svizzera. Gli utenti dell'UE mantengono il diritto di avviare procedimenti dinanzi ai tribunali del proprio paese di residenza."
      },
      {
        "kind": "heading",
        "text": "24. Accettazione"
      },
      {
        "kind": "paragraph",
        "text": "Utilizzando Biography Library, accetti questa Informativa sulla privacy. Per qualsiasi chiarimento: support@biographylibrary.org"
      },
      {
        "kind": "paragraph",
        "text": "Versione: 1.2 | 29 settembre 2026 | Licenza del documento: CC BY-SA 4.0"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library è un archivio non-profit e open-source della memoria umana."
      },
      {
        "kind": "paragraph",
        "text": "Navigazione"
      },
      {
        "kind": "paragraph",
        "text": "Note legali"
      },
      {
        "kind": "paragraph",
        "text": "© 2026 Biography Library — Associazione svizzera senza scopo di lucro · Software: AGPL v3.0 · Contenuti pubblici: CC BY-NC-SA 4.0"
      }
    ],
    "en": [
      {
        "kind": "title",
        "text": "Privacy Policy"
      },
      {
        "kind": "version",
        "text": "Version 2.1 – 27 December 2026"
      },
      {
        "kind": "heading",
        "text": "1. Who We Are"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library is a Swiss non-profit association with registered offices in Lugano, Ticino, Switzerland, established under Articles 60 et seq. of the Swiss Civil Code."
      },
      {
        "kind": "paragraph",
        "text": "Mission: to preserve human memory through a permanent, verified and universal archive of personal biographies."
      },
      {
        "kind": "paragraph",
        "text": "Contact:"
      },
      {
        "kind": "item",
        "text": "Website: biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Email: support@biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Address: Lugano, Ticino, Switzerland"
      },
      {
        "kind": "heading",
        "text": "2. Core Principles"
      },
      {
        "kind": "paragraph",
        "text": "This Privacy Policy is grounded in the Non-Negotiable Principles of our Manifesto:"
      },
      {
        "kind": "item",
        "text": "Data Ownership – You own your story; we are merely its custodians"
      },
      {
        "kind": "item",
        "text": "Privacy by Design – Maximum protection built into every layer of the platform"
      },
      {
        "kind": "item",
        "text": "Ethical and Local AI – Writing takes place in Switzerland, on Infomaniak. During the beta the voice may be generated temporarily in the European Union"
      },
      {
        "kind": "item",
        "text": "Swiss Hosting – The site, the database, sign-in and photos are in Switzerland. During the beta, email may pass outside for a time. When version 1 is published to the public, everything will be in Switzerland"
      },
      {
        "kind": "item",
        "text": "Full Transparency – No sale or commercial sharing of your data, ever"
      },
      {
        "kind": "item",
        "text": "User Control – You decide who can access your biography"
      },
      {
        "kind": "item",
        "text": "Data Minimisation – We collect only the minimum data strictly necessary"
      },
      {
        "kind": "heading",
        "text": "3. What Data We Collect"
      },
      {
        "kind": "heading",
        "text": "3.1 Registration Data"
      },
      {
        "kind": "item",
        "text": "First and last name"
      },
      {
        "kind": "item",
        "text": "Email address"
      },
      {
        "kind": "item",
        "text": "Password (stored in encrypted form — never readable by us)"
      },
      {
        "kind": "paragraph",
        "text": "WHAT WE NEVER COLLECT AT REGISTRATION:"
      },
      {
        "kind": "item",
        "text": "❌ Identity documents (passport, national ID card)"
      },
      {
        "kind": "item",
        "text": "❌ Birth, marriage or death certificates"
      },
      {
        "kind": "item",
        "text": "❌ Biometric data"
      },
      {
        "kind": "heading",
        "text": "3.2 Identity Verification – Only Upon Report"
      },
      {
        "kind": "paragraph",
        "text": "At registration we rely exclusively on self-attestation. Only in the event of a report or reasonable concern may we request additional documentation."
      },
      {
        "kind": "paragraph",
        "text": "Retention of verification documents:"
      },
      {
        "kind": "item",
        "text": "Stored in offline archives only for the time needed (maximum 90 days)"
      },
      {
        "kind": "item",
        "text": "Automatically deleted after verification is complete"
      },
      {
        "kind": "item",
        "text": "Never shared with commercial third parties"
      },
      {
        "kind": "heading",
        "text": "3.3 Biographical Content"
      },
      {
        "kind": "item",
        "text": "Biography text (no character limit)"
      },
      {
        "kind": "item",
        "text": "Images and photographs"
      },
      {
        "kind": "item",
        "text": "Voice recordings. While you speak, the recording is saved on your device so that you do not lose it if the app closes or the connection drops. To turn it into text we send it to Infomaniak, in Switzerland. If you choose an audio file you already have, our server in Switzerland receives it first, converts it and deletes it as soon as it has finished or, if you stop, within a few hours. We do not store the audio in our archive, except for the clips you authorise us in writing to keep. The copy on your device is deleted as soon as the text arrives, or after 30 days, the next time the biography is opened; you can delete it earlier. Someone using the same device and browser could access it."
      },
      {
        "kind": "item",
        "text": "Voice clips (optional). If you sign the consent in Settings, our server in Switzerland cuts and keeps up to 5 short clips of your voice, about 3 minutes in all, from the recordings you make in the app from then on. We only keep them: we do not publish them, use them for anything else or reproduce your voice. A different use would need a new consent. We also keep the name you signed with, the date and the text you accepted. You can listen to the clips, delete them or withdraw your consent whenever you like: we delete them straight away, and from backup copies within 30 days."
      },
      {
        "kind": "item",
        "text": "Metadata (creation dates, edits, languages, chapter number)"
      },
      {
        "kind": "paragraph",
        "text": "When you upload photos, the server resizes and compresses them and removes location and other hidden metadata before storage. When you ask to publish, a smaller copy of each photo goes through the same automatic check as the text, carried out by an Infomaniak model in Switzerland. The check looks for content that cannot be published and for readable private data, such as an identity document; it is not used to recognise people. The smaller copy is not kept in our archive."
      },
      {
        "kind": "heading",
        "text": "3.4 Technical and Navigation Data"
      },
      {
        "kind": "item",
        "text": "IP address (retained for 12 months)"
      },
      {
        "kind": "item",
        "text": "Necessary technical cookies"
      },
      {
        "kind": "item",
        "text": "Access logs (retained for 12 months)"
      },
      {
        "kind": "item",
        "text": "Language preferences and user settings"
      },
      {
        "kind": "heading",
        "text": "3.5 AI-Generated Data"
      },
      {
        "kind": "item",
        "text": "Prompts and requests submitted to the AI assistant"
      },
      {
        "kind": "item",
        "text": "Echo conversation memory: while you work on a biography, the AI assistant keeps the chat history, a running summary and short notes (for example people you mention, your preferences, decisions taken and topics still open). This memory may contain personal data of third parties mentioned in the conversation. It is used solely to let you resume your work and to suggest questions; it is never part of the biography and never visible to readers. It is erased when the biography is published and deleted if you turn off AI features or delete the biography or your account. It is not included in data exports but is provided on request at support@biographylibrary.org."
      },
      {
        "kind": "paragraph",
        "text": "Writing is processed in Switzerland via Infomaniak’s AI systems, based on open source models. During the beta, the spoken voice may be generated temporarily in the European Union."
      },
      {
        "kind": "paragraph",
        "text": "We record technical usage of AI features (model, purpose, token counts, timestamps) in `ai_token_usage` to enforce limits and operate the service. These records do not store the wording of your chat or biography text."
      },
      {
        "kind": "heading",
        "text": "4. What Biographies You Can Create"
      },
      {
        "kind": "heading",
        "text": "4.1 Autobiographies — The Living Biographical Document"
      },
      {
        "kind": "paragraph",
        "text": "You write the story of your life on one sheet. Chapters are the titles you mark in the text. After the first publication, a new chapter may be added after at least 365 days. A published chapter is not rewritten, except for a change requested by a reviewer to protect a person who is named."
      },
      {
        "kind": "paragraph",
        "text": "After your death, your autobiography is frozen at the last chapter you published. No one may add anything to your original voice. Your family members may honour your memory by writing a separate biography, linked to your autobiography on your personal page."
      },
      {
        "kind": "heading",
        "text": "4.2 Biographies of Deceased Persons"
      },
      {
        "kind": "paragraph",
        "text": "These may be written exclusively by a direct family member of the deceased. Multiple family members may write separate biographies of the same person — each document reflects its author’s perspective. Biographies of deceased persons are subject to the 30-day temporary period (see Section 9)."
      },
      {
        "kind": "paragraph",
        "text": "WHAT YOU CANNOT DO:"
      },
      {
        "kind": "item",
        "text": "❌ Create biographies of living persons other than yourself"
      },
      {
        "kind": "item",
        "text": "❌ Create biographies of minors under 18 (even if deceased)"
      },
      {
        "kind": "item",
        "text": "❌ Create biographies of deceased persons without a direct family connection"
      },
      {
        "kind": "item",
        "text": "❌ Publish biographies without being able to prove the person’s death if requested"
      },
      {
        "kind": "heading",
        "text": "5. How We Use Your Data"
      },
      {
        "kind": "heading",
        "text": "5.1 Purposes of Processing"
      },
      {
        "kind": "item",
        "text": "Providing the service"
      },
      {
        "kind": "item",
        "text": "Managing the biographical chapter system"
      },
      {
        "kind": "item",
        "text": "AI assistance"
      },
      {
        "kind": "item",
        "text": "Account management"
      },
      {
        "kind": "item",
        "text": "Security and abuse prevention"
      },
      {
        "kind": "item",
        "text": "Automated and human content moderation"
      },
      {
        "kind": "item",
        "text": "Legal compliance"
      },
      {
        "kind": "heading",
        "text": "5.2 What We Never Do"
      },
      {
        "kind": "item",
        "text": "❌ We do not sell your data"
      },
      {
        "kind": "item",
        "text": "❌ We do not use your data for advertising or commercial profiling"
      },
      {
        "kind": "item",
        "text": "❌ We do not train commercial or proprietary AI models on your content"
      },
      {
        "kind": "item",
        "text": "❌ We do not share data with governments (except where required by Swiss law)"
      },
      {
        "kind": "item",
        "text": "❌ We do not retroactively amend this Policy to reduce your protections"
      },
      {
        "kind": "item",
        "text": "❌ We do not collect identity documents without a concrete operational necessity"
      },
      {
        "kind": "item",
        "text": "❌ We do not display advertising or sponsor logos on individual biographies"
      },
      {
        "kind": "heading",
        "text": "6. Legal Basis for Processing"
      },
      {
        "kind": "item",
        "text": "Contract – To provide the service you have requested"
      },
      {
        "kind": "item",
        "text": "Consent – For AI features (withdrawable at any time)"
      },
      {
        "kind": "item",
        "text": "Legal Obligation – To comply with Swiss law (nFADP) and GDPR for EU users"
      },
      {
        "kind": "item",
        "text": "Legitimate Interest – To prevent fraud and ensure platform security"
      },
      {
        "kind": "heading",
        "text": "7. With Whom We Share Your Data"
      },
      {
        "kind": "heading",
        "text": "7.1 Service Providers"
      },
      {
        "kind": "paragraph",
        "text": "Provider"
      },
      {
        "kind": "paragraph",
        "text": "Location"
      },
      {
        "kind": "paragraph",
        "text": "Role"
      },
      {
        "kind": "paragraph",
        "text": "Safeguards"
      },
      {
        "kind": "paragraph",
        "text": "Infomaniak SA"
      },
      {
        "kind": "paragraph",
        "text": "Switzerland"
      },
      {
        "kind": "paragraph",
        "text": "Hosting, infrastructure and AI"
      },
      {
        "kind": "paragraph",
        "text": "DPA compliant with nFADP/GDPR, data in CH"
      },
      {
        "kind": "paragraph",
        "text": "Supabase Inc."
      },
      {
        "kind": "paragraph",
        "text": "Switzerland"
      },
      {
        "kind": "paragraph",
        "text": "Database, authentication, photo storage"
      },
      {
        "kind": "paragraph",
        "text": "GDPR compliant; data in Switzerland"
      },
      {
        "kind": "paragraph",
        "text": "Resend"
      },
      {
        "kind": "paragraph",
        "text": "European Union (temporary, beta phase)"
      },
      {
        "kind": "paragraph",
        "text": "Sending transactional emails"
      },
      {
        "kind": "paragraph",
        "text": "GDPR compliant; temporary transfer, ends with version 1 in Switzerland"
      },
      {
        "kind": "paragraph",
        "text": "⚠️ Echo’s voice, which reads the replies, the questions and the passages of the biography when you choose to hear them, is generated in the European Union (France); you may choose not to use it. The assistant’s writing stays in Switzerland, on Infomaniak. The transfers to the European Union listed above are temporary: they end when version 1 is published to the public, when everything will be in Switzerland."
      },
      {
        "kind": "paragraph",
        "text": "The app is online, in beta. Account and biography data stay on the infrastructure used for the service."
      },
      {
        "kind": "heading",
        "text": "7.2 Family Access"
      },
      {
        "kind": "paragraph",
        "text": "Family members may access your content exclusively according to the permissions you have set."
      },
      {
        "kind": "heading",
        "text": "7.3 Public Authorities"
      },
      {
        "kind": "paragraph",
        "text": "We share your data with government authorities only if required by a valid Swiss court order, necessary to prevent a serious crime, or mandatory under the nFADP or Swiss Criminal Code."
      },
      {
        "kind": "heading",
        "text": "7.4 Sponsors"
      },
      {
        "kind": "paragraph",
        "text": "User data is never shared with sponsors. Sponsors cannot access personal data, cannot influence content moderation, and their logos never appear on individual biographies — only on the institutional website, the app and promotional materials."
      },
      {
        "kind": "paragraph",
        "text": "Members and donors. Fees and donations are paid outside the app: with TWINT, on RaiseNow's pages, or by bank transfer. RaiseNow, TWINT and the banks process payment data under their own privacy notices. The association receives the payment details and, from people who join, their name, address and email. It uses them to confirm membership and to keep the list of members and the accounts, and keeps them for as long as the membership lasts and for the time required by law. In the app we only note that the person supports the association and since when, without amounts: this is so that we stop showing the invitation to donate, and only administrators can see it."
      },
      {
        "kind": "heading",
        "text": "8. Where Your Data Is Stored"
      },
      {
        "kind": "paragraph",
        "text": "Data residency – The site is hosted in Switzerland, on Infomaniak. The database, sign-in and photos are in Switzerland, on Supabase. During the beta, email goes through Resend, and Echo’s voice, which reads the replies, the questions and the passages of the biography when you choose to hear them, is generated in the European Union (France). The assistant’s writing stays in Switzerland. These steps outside Switzerland are temporary. They end when version 1 is published to the public, when everything will be in Switzerland."
      },
      {
        "kind": "paragraph",
        "text": "Technical Security: encryption in transit (TLS 1.3+), encryption at rest, daily encrypted backups kept in Switzerland for 30 days, audit logs, verifiable open source code (AGPL v3)."
      },
      {
        "kind": "heading",
        "text": "9. Temporary Period for Biographies of Deceased Persons"
      },
      {
        "kind": "paragraph",
        "text": "When a family member publishes a biography of a deceased person, it stays public in the catalogue, marked “In the first 30 days”. That mark is not a separate status. During this period:"
      },
      {
        "kind": "item",
        "text": "The biography stays published and readable"
      },
      {
        "kind": "item",
        "text": "Anyone mentioned — or their direct family members — may file a report and request not to appear"
      },
      {
        "kind": "item",
        "text": "The author may choose to notify cited persons directly but is not required to do so"
      },
      {
        "kind": "item",
        "text": "The “Report” button is accessible to the entire community"
      },
      {
        "kind": "paragraph",
        "text": "At the end of 30 days:"
      },
      {
        "kind": "item",
        "text": "The mark disappears and the biography stays published"
      },
      {
        "kind": "item",
        "text": "A report can still be filed after the 30 days. If the biography is published again after a requested revision, the 30 days start again"
      },
      {
        "kind": "paragraph",
        "text": "Before publication, every biography undergoes automated scanning to detect content that violates the moderation levels defined in the Terms of Service. If a review is needed and no reviewer who reads the language of the text is available, the reviewer can have it translated automatically by an Infomaniak model in Switzerland, only in order to decide. The translation is neither published nor kept; a record remains that it was used."
      },
      {
        "kind": "heading",
        "text": "10. Access Control"
      },
      {
        "kind": "paragraph",
        "text": "Privacy Level"
      },
      {
        "kind": "paragraph",
        "text": "Who Can Access"
      },
      {
        "kind": "paragraph",
        "text": "Private"
      },
      {
        "kind": "paragraph",
        "text": "You only"
      },
      {
        "kind": "paragraph",
        "text": "Semi-private"
      },
      {
        "kind": "paragraph",
        "text": "Anyone with the direct link (not indexed by search engines). In the app it is called “Family”."
      },
      {
        "kind": "paragraph",
        "text": "Public"
      },
      {
        "kind": "paragraph",
        "text": "Everyone (indexed; licence chosen by the author: Creative Commons BY-NC-SA 4.0 or BY-SA 4.0)"
      },
      {
        "kind": "heading",
        "text": "11. Account and Biography — Permanent Distinction"
      },
      {
        "kind": "paragraph",
        "text": "The Account is your personal operational tool. It remains dormant for as long as it is not used — with no consequences and no automatic deletion or archiving mechanism. The account remains available to the author indefinitely."
      },
      {
        "kind": "paragraph",
        "text": "The 6-month rule. The account can stay unused, but a biography that has never been published should be finished within 6 months: from its creation or, for people who already had an account, from their acceptance of this rule. We notify you three months before, one month before and when the time is up. You then choose whether to publish it for everyone, share it only with people who have the link, or take 6 more months, once. If you do not choose, the biography is paused: you can still read and download it, but you need to choose before editing it. We never share or delete it for you. In case of illness, bereavement or other difficulties, write to us: we can give you more time."
      },
      {
        "kind": "paragraph",
        "text": "The Biography is the permanent archival content. It outlives the account, outlives the author, and belongs to the collective memory of humanity."
      },
      {
        "kind": "paragraph",
        "text": "After the author’s death: the biography is frozen at the last published chapter. Direct family members may request account management by providing appropriate documentation. Biography Library will never unilaterally delete a biography. Deletion can only occur upon explicit request by the author, entitled family members, or in the event of a confirmed moderation violation."
      },
      {
        "kind": "heading",
        "text": "12. Your Rights"
      },
      {
        "kind": "heading",
        "text": "12.1 Right of Access"
      },
      {
        "kind": "paragraph",
        "text": "You may request a copy of all personal data we hold about you."
      },
      {
        "kind": "heading",
        "text": "12.2 Right of Rectification"
      },
      {
        "kind": "paragraph",
        "text": "You may correct inaccurate information at any time."
      },
      {
        "kind": "heading",
        "text": "12.3 Right to Erasure"
      },
      {
        "kind": "paragraph",
        "text": "Autobiographies: complete deletion on request. Data erased within 90 days. A published chapter is not rewritten, except for a change requested by a reviewer to protect a person who is named. The whole autobiography may still be deleted."
      },
      {
        "kind": "paragraph",
        "text": "When a biography or a chapter is deleted, the platform removes the prior version from archival storage, from the source content, from the version history, from exported documents, and from the fragments used for search. Copies already downloaded by others before deletion cannot be recalled."
      },
      {
        "kind": "paragraph",
        "text": "The biography's permanent UM identifier is not deleted: it keeps responding to state that the identifier exists and was issued, even when the content is no longer publicly viewable."
      },
      {
        "kind": "paragraph",
        "text": "Biographies of deceased persons in the temporary period: immediate deletion on request."
      },
      {
        "kind": "paragraph",
        "text": "Definitive biographies of deceased persons: you have the right to request deletion. In exceptional cases — where a documented historical or archival interest exists — Biography Library may provide written justification for a different assessment. In case of disagreement, you have the right to lodge a complaint with the FDPIC."
      },
      {
        "kind": "heading",
        "text": "12.4 Right to Data Portability"
      },
      {
        "kind": "paragraph",
        "text": "Export your content in the most common available formats at any time."
      },
      {
        "kind": "heading",
        "text": "12.5 Right to Restriction, Objection and Withdrawal of Consent"
      },
      {
        "kind": "paragraph",
        "text": "You may restrict processing, object to processing based on legitimate interest, or withdraw AI consent at any time — without affecting the storage of your biographies."
      },
      {
        "kind": "heading",
        "text": "12.6 Right to Lodge a Complaint"
      },
      {
        "kind": "paragraph",
        "text": "Switzerland: FDPIC — Feldeggweg 1, CH-3003 Bern — www.edoeb.admin.chEU: the data protection supervisory authority of your country of residence."
      },
      {
        "kind": "paragraph",
        "text": "How to exercise your rights: support@biographylibrary.org — subject line: GDPR/nFADP RequestResponse provided as soon as possible and in any case within 30 days."
      },
      {
        "kind": "heading",
        "text": "13. Artificial Intelligence"
      },
      {
        "kind": "heading",
        "text": "13.1 What AI Does"
      },
      {
        "kind": "paragraph",
        "text": "The optional writing assistant (Echo) and the formatting-bar tools help you with grammar checks, short summaries, clarity feedback, and questions that help you continue writing. Echo can propose wording that enters the page only if you accept it. The assistant can be wrong; you remain responsible for reviewing every suggestion before it becomes part of your biography. They do not publish for you."
      },
      {
        "kind": "paragraph",
        "text": "Translations are written by the author (or someone the author trusts). Biography Library does not publish machine translations of biographies."
      },
      {
        "kind": "paragraph",
        "text": "Before you approve the final PDF, you can run an optional final check that reviews the print-ready text. It does not replace the automated screening at publication and does not by itself publish the biography."
      },
      {
        "kind": "heading",
        "text": "13.2 What AI Does NOT Do"
      },
      {
        "kind": "item",
        "text": "❌ Does not invent facts or events"
      },
      {
        "kind": "item",
        "text": "❌ Does not edit text without your explicit approval"
      },
      {
        "kind": "item",
        "text": "❌ Does not auto-publish anything"
      },
      {
        "kind": "item",
        "text": "❌ Does not use your content to train commercial or proprietary AI models"
      },
      {
        "kind": "heading",
        "text": "13.3 Local Processing and Transparency"
      },
      {
        "kind": "paragraph",
        "text": "The assistant’s writing runs in Switzerland through Infomaniak’s AI systems. Echo’s voice, which reads the replies, the questions and the passages of the biography when you choose to hear them, is generated by a service in the European Union (France), which receives that text to do so. You can leave the voice off. This step is temporary and ends when version 1 is published to the public."
      },
      {
        "kind": "heading",
        "text": "13.4 Public Biographies and External AI Systems"
      },
      {
        "kind": "paragraph",
        "text": "Biographies published as public are accessible on the internet. Biography Library explicitly states that archive content must not be used to train commercial or proprietary AI models. AI systems distributed under an OSI-recognised open source licence may access the public archive as a verified reference source, with mandatory attribution of the source and author. Private, semi-private and family biographies are technically inaccessible to any external system."
      },
      {
        "kind": "heading",
        "text": "14. Reporting System"
      },
      {
        "kind": "paragraph",
        "text": "Every biography includes a “Report” button accessible to the entire community. Reports are handled as soon as possible and in any case within 30 days. If the report concerns Level 1 content, the biography leaves public view at once and a person decides whether to remove it: no report removes it on its own. Full process details are set out in the Terms of Service."
      },
      {
        "kind": "heading",
        "text": "15. Cookies and Tracking"
      },
      {
        "kind": "paragraph",
        "text": "Necessary technical cookies (no consent required): session token, CSRF protection, privacy settings. The chosen language is saved in the browser’s storage, not in a cookie."
      },
      {
        "kind": "paragraph",
        "text": "❌ No profiling cookies on individual biography pages."
      },
      {
        "kind": "paragraph",
        "text": "Should we implement traffic analytics, we will use exclusively self-hosted solutions in Switzerland, with prior notice to users."
      },
      {
        "kind": "heading",
        "text": "16. Data Retention"
      },
      {
        "kind": "paragraph",
        "text": "Data Type"
      },
      {
        "kind": "paragraph",
        "text": "Retention Period"
      },
      {
        "kind": "paragraph",
        "text": "Account information"
      },
      {
        "kind": "paragraph",
        "text": "Permanently"
      },
      {
        "kind": "paragraph",
        "text": "Biographical content"
      },
      {
        "kind": "paragraph",
        "text": "Permanently (archival mission)"
      },
      {
        "kind": "paragraph",
        "text": "Access logs"
      },
      {
        "kind": "paragraph",
        "text": "12 months"
      },
      {
        "kind": "paragraph",
        "text": "IP addresses"
      },
      {
        "kind": "paragraph",
        "text": "12 months"
      },
      {
        "kind": "paragraph",
        "text": "Identity verification documents"
      },
      {
        "kind": "paragraph",
        "text": "Maximum 90 days"
      },
      {
        "kind": "paragraph",
        "text": "Echo conversation memory"
      },
      {
        "kind": "paragraph",
        "text": "Until the biography is published; deleted earlier if AI features are turned off or the biography or account is deleted"
      },
      {
        "kind": "paragraph",
        "text": "Backups"
      },
      {
        "kind": "paragraph",
        "text": "30 days, then permanent deletion"
      },
      {
        "kind": "paragraph",
        "text": "Voice clips and the related consent"
      },
      {
        "kind": "paragraph",
        "text": "Until the consent is withdrawn or the account is deleted"
      },
      {
        "kind": "paragraph",
        "text": "Date and version of the accepted texts"
      },
      {
        "kind": "paragraph",
        "text": "Until the account is deleted"
      },
      {
        "kind": "paragraph",
        "text": "Versioned archive package"
      },
      {
        "kind": "paragraph",
        "text": "Kept for every published version, alongside the biographical content"
      },
      {
        "kind": "heading",
        "text": "17. Protection of Minors"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library is intended exclusively for persons aged 18 and over. Minors may not create accounts, write biographies or be the subject of biographies. Sole exception: a general mention of minor children within your own autobiography, without sensitive personal details."
      },
      {
        "kind": "heading",
        "text": "18. International Data Transfers"
      },
      {
        "kind": "paragraph",
        "text": "The database, sign-in and photos are in Switzerland, on Supabase. During the beta, email goes through Resend, and Echo’s voice, which reads the replies, the questions and the passages of the biography when you choose to hear them, is generated in the European Union (France). The assistant’s writing stays in Switzerland, on Infomaniak. These steps outside Switzerland are temporary. They end when version 1 is published to the public, when everything will be in Switzerland."
      },
      {
        "kind": "paragraph",
        "text": "User"
      },
      {
        "kind": "paragraph",
        "text": "Applicable Protection"
      },
      {
        "kind": "paragraph",
        "text": "Switzerland"
      },
      {
        "kind": "paragraph",
        "text": "nFADP"
      },
      {
        "kind": "paragraph",
        "text": "EU / EEA"
      },
      {
        "kind": "paragraph",
        "text": "GDPR (Switzerland–EU"
      },
      {
        "kind": "paragraph",
        "text": "Other countries"
      },
      {
        "kind": "paragraph",
        "text": "Swiss nFADP"
      },
      {
        "kind": "heading",
        "text": "19. Changes to this Policy"
      },
      {
        "kind": "paragraph",
        "text": "We will send you a notice whenever there is a material change to the app’s features or to the way we process your data. Explicit acceptance required for material changes to this Policy."
      },
      {
        "kind": "paragraph",
        "text": "Non-retroactivity: we will never amend this Policy to reduce protections already granted to users."
      },
      {
        "kind": "paragraph",
        "text": "Version history: v2.1 — 27 December 2026 — No report removes a biography on its own: a person decides, and every removal can be appealed. Removed the “Family Only” level, which does not exist in the app. v1.2 — 29 September 2026 — Photos, automatic check, UM identifier, licences, report lanes, providers and cookies aligned with the product. v1.1 — 28 September 2026 — During the beta some parts are still outside Switzerland, temporarily, and move to Switzerland when version 1 is published to the public. v1.0 — 25 September 2026 — platform online, first 30 days, app cookies"
      },
      {
        "kind": "heading",
        "text": "20. What Happens if Biography Library Closes"
      },
      {
        "kind": "item",
        "text": "At least 6 months’ advance notice to all users"
      },
      {
        "kind": "item",
        "text": "Data export in the most common available formats"
      },
      {
        "kind": "item",
        "text": "Public source code (AGPL v3) — anyone may continue the project"
      },
      {
        "kind": "item",
        "text": "Community fork actively encouraged"
      },
      {
        "kind": "heading",
        "text": "21. Open Source and Transparency"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library is fully open source under AGPL v3: github.com/BiographyLibrary/Biography-Library"
      },
      {
        "kind": "paragraph",
        "text": "The permanent UM identifier for every published biography is issued exclusively by the Biography Library Association, under the public specification described in Section 10 of the Terms of Service; no other party is authorised to issue it."
      },
      {
        "kind": "heading",
        "text": "22. Contact"
      },
      {
        "kind": "item",
        "text": "Email: support@biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Recommended subject: Privacy/GDPR/nFADP Request or Report"
      },
      {
        "kind": "item",
        "text": "Response time: as soon as possible and in any case within 30 days"
      },
      {
        "kind": "paragraph",
        "text": "FDPIC: Feldeggweg 1, CH-3003 Bern — www.edoeb.admin.ch"
      },
      {
        "kind": "heading",
        "text": "23. Language and Jurisdiction"
      },
      {
        "kind": "paragraph",
        "text": "Available in: English, Italian, French, German. The Italian version is the legally binding version."
      },
      {
        "kind": "paragraph",
        "text": "Applicable law: nFADP · GDPR (EU/EEA users) · Swiss Civil Code · Swiss Criminal Code"
      },
      {
        "kind": "paragraph",
        "text": "Jurisdiction: Courts of Lugano, Ticino, Switzerland. EU users retain the right to bring proceedings before the courts of their country of residence."
      },
      {
        "kind": "heading",
        "text": "24. Acceptance"
      },
      {
        "kind": "paragraph",
        "text": "By using Biography Library, you accept this Privacy Policy. For any clarification: support@biographylibrary.org"
      },
      {
        "kind": "paragraph",
        "text": "Version: 1.2 | 29 September 2026 | Document licence: CC BY-SA 4.0"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library is a non-profit, open-source archive of human memory."
      },
      {
        "kind": "paragraph",
        "text": "Navigation"
      },
      {
        "kind": "paragraph",
        "text": "Legal"
      },
      {
        "kind": "paragraph",
        "text": "© 2026 Biography Library — Swiss non-profit association · Software: AGPL v3.0 · Public content: CC BY-NC-SA 4.0"
      }
    ],
    "fr": [
      {
        "kind": "title",
        "text": "Politique de confidentialité"
      },
      {
        "kind": "version",
        "text": "Version 2.1 – 27 décembre 2026"
      },
      {
        "kind": "heading",
        "text": "1. Qui sommes-nous"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library est une association suisse à but non lucratif dont le siège social est situé à Lugano, au Tessin, en Suisse, établie conformément aux articles 60 et suivants du Code civil suisse."
      },
      {
        "kind": "paragraph",
        "text": "Mission : préserver la mémoire humaine à travers des archives permanentes, vérifiées et universelles de biographies personnelles."
      },
      {
        "kind": "paragraph",
        "text": "Contact :"
      },
      {
        "kind": "item",
        "text": "Site web : biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "E-mail : support@biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Adresse : Lugano, Tessin, Suisse"
      },
      {
        "kind": "heading",
        "text": "2. Principes fondamentaux"
      },
      {
        "kind": "paragraph",
        "text": "Cette politique de confidentialité est fondée sur les principes non négociables de notre Manifeste :"
      },
      {
        "kind": "item",
        "text": "Propriété des données – Vous êtes propriétaire de votre histoire ; nous n'en sommes que les gardiens"
      },
      {
        "kind": "item",
        "text": "Confidentialité dès la conception – Une protection maximale intégrée à chaque niveau de la plateforme"
      },
      {
        "kind": "item",
        "text": "IA éthique et locale – L’écriture se fait en Suisse, chez Infomaniak. Pendant la bêta, la voix peut être produite temporairement dans l’Union européenne"
      },
      {
        "kind": "item",
        "text": "Hébergement suisse – Le site, la base de données, l’accès et les photos sont en Suisse. Pendant la bêta, les e-mails peuvent passer temporairement hors de Suisse. À la publication au public de la version 1 finale, tout sera en Suisse"
      },
      {
        "kind": "item",
        "text": "Transparence totale – Aucune vente ni partage commercial de vos données, jamais"
      },
      {
        "kind": "item",
        "text": "Contrôle de l'utilisateur – Vous décidez qui peut accéder à votre biographie"
      },
      {
        "kind": "item",
        "text": "Minimisation des données – Nous ne collectons que les données minimales strictement nécessaires"
      },
      {
        "kind": "heading",
        "text": "3. Quelles données nous collectons"
      },
      {
        "kind": "heading",
        "text": "3.1 Données d'inscription"
      },
      {
        "kind": "item",
        "text": "Prénom et nom"
      },
      {
        "kind": "item",
        "text": "Adresse e-mail"
      },
      {
        "kind": "item",
        "text": "Mot de passe (stocké sous forme chiffrée — jamais lisible par nous)"
      },
      {
        "kind": "paragraph",
        "text": "CE QUE NOUS NE COLLECTONS JAMAIS LORS DE L'INSCRIPTION :"
      },
      {
        "kind": "item",
        "text": "❌ Documents d'identité (passeport, carte nationale d'identité)"
      },
      {
        "kind": "item",
        "text": "❌ Actes de naissance, de mariage ou de décès"
      },
      {
        "kind": "item",
        "text": "❌ Données biométriques"
      },
      {
        "kind": "heading",
        "text": "3.2 Vérification d'identité – Uniquement sur signalement"
      },
      {
        "kind": "paragraph",
        "text": "Lors de l'inscription, nous nous appuyons exclusivement sur l'auto-attestation. Ce n'est qu'en cas de signalement ou de préoccupation raisonnable que nous pouvons demander des documents supplémentaires."
      },
      {
        "kind": "paragraph",
        "text": "Conservation des documents de vérification :"
      },
      {
        "kind": "item",
        "text": "Stockés dans des archives hors ligne uniquement pour la durée nécessaire (maximum 90 jours)"
      },
      {
        "kind": "item",
        "text": "Supprimés automatiquement une fois la vérification terminée"
      },
      {
        "kind": "item",
        "text": "Jamais partagés avec des tiers commerciaux"
      },
      {
        "kind": "heading",
        "text": "3.3 Contenu biographique"
      },
      {
        "kind": "item",
        "text": "Texte de la biographie (aucune limite de caractères)"
      },
      {
        "kind": "item",
        "text": "Images et photographies"
      },
      {
        "kind": "item",
        "text": "Enregistrements vocaux. Pendant que vous parlez, l'enregistrement est conservé sur votre appareil, afin de ne pas le perdre si l'app se ferme ou si la connexion manque. Pour le transformer en texte, nous l'envoyons à Infomaniak, en Suisse. Si vous choisissez un fichier audio déjà enregistré, notre serveur, en Suisse, le reçoit d'abord, le convertit et le supprime dès qu'il a terminé ou, si vous interrompez, en quelques heures. Nous ne conservons pas l'audio dans nos archives, sauf les extraits que vous nous autorisez par écrit à garder. La copie sur l'appareil est supprimée dès que le texte arrive, ou après 30 jours, à la prochaine ouverture de la biographie ; vous pouvez la supprimer avant. Une personne utilisant le même appareil et le même navigateur pourrait y accéder."
      },
      {
        "kind": "item",
        "text": "Extraits de voix (facultatifs). Si vous signez le consentement dans les Paramètres, notre serveur en Suisse découpe et conserve jusqu'à 5 courts extraits de votre voix, environ 3 minutes en tout, dans les enregistrements que vous faites dans l'application à partir de ce moment. Nous les conservons seulement : nous ne les publions pas, ne les utilisons pas à d'autres fins et ne reproduisons pas votre voix. Un autre usage demanderait un nouveau consentement. Nous conservons aussi le nom avec lequel vous avez signé, la date et le texte accepté. Vous pouvez réécouter et supprimer les extraits, ou retirer votre consentement, quand vous le souhaitez : nous les effaçons immédiatement, et des copies de sauvegarde dans les 30 jours."
      },
      {
        "kind": "item",
        "text": "Métadonnées (dates de création, modifications, langues, numéro de chapitre)"
      },
      {
        "kind": "paragraph",
        "text": "Lorsque vous téléversez des photos, le serveur les redimensionne, les compresse et retire la localisation ainsi que les autres métadonnées cachées avant le stockage. Lorsque vous demandez la publication, une copie réduite de chaque photo passe par le même contrôle automatique que le texte, effectué par un modèle d'Infomaniak en Suisse. Le contrôle recherche les contenus non publiables et les données privées lisibles, comme un document d'identité ; il ne sert pas à reconnaître les personnes. La copie réduite n'est pas conservée dans nos archives."
      },
      {
        "kind": "heading",
        "text": "3.4 Données techniques et de navigation"
      },
      {
        "kind": "item",
        "text": "Adresse IP (conservée pendant 12 mois)"
      },
      {
        "kind": "item",
        "text": "Cookies techniques nécessaires"
      },
      {
        "kind": "item",
        "text": "Journaux d'accès (conservés pendant 12 mois)"
      },
      {
        "kind": "item",
        "text": "Préférences linguistiques et paramètres utilisateur"
      },
      {
        "kind": "heading",
        "text": "3.5 Données générées par l'IA"
      },
      {
        "kind": "item",
        "text": "Prompts et requêtes soumis à l'assistant IA"
      },
      {
        "kind": "item",
        "text": "Mémoire des conversations avec Echo : pendant que vous travaillez sur une biographie, l'assistant IA conserve l'historique de la discussion, un résumé mis à jour et de courtes notes (par exemple les personnes que vous mentionnez, vos préférences, les décisions prises et les sujets encore ouverts). Cette mémoire peut contenir des données personnelles de tiers mentionnés dans la conversation. Elle sert uniquement à vous permettre de reprendre votre travail et à vous suggérer des questions ; elle ne fait jamais partie de la biographie et n'est jamais visible par les lecteurs. Elle est effacée à la publication de la biographie et supprimée si vous désactivez les fonctions d'IA ou supprimez la biographie ou votre compte. Elle n'est pas incluse dans les exports de données, mais vous est fournie sur demande à support@biographylibrary.org."
      },
      {
        "kind": "paragraph",
        "text": "Écriture : en Suisse, via les systèmes d’IA d’Infomaniak, sur des modèles open source. Pendant la bêta, la voix parlée peut être produite temporairement dans l’Union européenne."
      },
      {
        "kind": "paragraph",
        "text": "Nous enregistrons l’utilisation technique des fonctions d’IA (modèle, finalité, nombre de jetons, horodatages) dans `ai_token_usage` afin d’appliquer les limites et d’assurer le fonctionnement du service. Ces enregistrements ne conservent ni le texte de votre discussion ni celui de votre biographie."
      },
      {
        "kind": "heading",
        "text": "4. Quelles biographies vous pouvez créer"
      },
      {
        "kind": "heading",
        "text": "4.1 Autobiographies — Le document biographique vivant"
      },
      {
        "kind": "paragraph",
        "text": "Vous écrivez l’histoire de votre vie sur une seule page. Les chapitres sont les titres que vous marquez dans le texte. Après la première publication, un nouveau chapitre peut être ajouté après au moins 365 jours. Un chapitre publié ne se réécrit pas, sauf la modification demandée par un relecteur pour protéger une personne citée."
      },
      {
        "kind": "paragraph",
        "text": "Après votre décès, votre autobiographie est figée au dernier chapitre que vous avez publié. Personne ne peut rien ajouter à votre voix originale. Les membres de votre famille peuvent honorer votre mémoire en écrivant une biographie distincte, liée à votre autobiographie sur votre page personnelle."
      },
      {
        "kind": "heading",
        "text": "4.2 Biographies de personnes décédées"
      },
      {
        "kind": "paragraph",
        "text": "Celles-ci peuvent être écrites exclusivement par un membre direct de la famille du défunt. Plusieurs membres de la famille peuvent écrire des biographies distinctes de la même personne — chaque document reflète le point de vue de son auteur. Les biographies de personnes décédées sont soumises à la période temporaire de 30 jours (voir Section 9)."
      },
      {
        "kind": "paragraph",
        "text": "CE QUE VOUS NE POUVEZ PAS FAIRE :"
      },
      {
        "kind": "item",
        "text": "❌ Créer des biographies de personnes vivantes autres que vous-même"
      },
      {
        "kind": "item",
        "text": "❌ Créer des biographies de mineurs de moins de 18 ans (même s'ils sont décédés)"
      },
      {
        "kind": "item",
        "text": "❌ Créer des biographies de personnes décédées sans lien de parenté direct"
      },
      {
        "kind": "item",
        "text": "❌ Publier des biographies sans pouvoir prouver le décès de la personne en cas de demande"
      },
      {
        "kind": "heading",
        "text": "5. Comment nous utilisons vos données"
      },
      {
        "kind": "heading",
        "text": "5.1 Finalités du traitement"
      },
      {
        "kind": "item",
        "text": "Fourniture du service"
      },
      {
        "kind": "item",
        "text": "Gestion du système de chapitres biographiques"
      },
      {
        "kind": "item",
        "text": "Assistance par IA"
      },
      {
        "kind": "item",
        "text": "Gestion du compte"
      },
      {
        "kind": "item",
        "text": "Sécurité et prévention des abus"
      },
      {
        "kind": "item",
        "text": "Modération de contenu automatisée et humaine"
      },
      {
        "kind": "item",
        "text": "Conformité légale"
      },
      {
        "kind": "heading",
        "text": "5.2 Ce que nous ne faisons jamais"
      },
      {
        "kind": "item",
        "text": "❌ Nous ne vendons pas vos données"
      },
      {
        "kind": "item",
        "text": "❌ Nous n'utilisons pas vos données à des fins publicitaires ou de profilage commercial"
      },
      {
        "kind": "item",
        "text": "❌ Nous n'entraînons pas de modèles d'IA commerciaux ou propriétaires sur votre contenu"
      },
      {
        "kind": "item",
        "text": "❌ Nous ne partageons pas de données avec les gouvernements (sauf si la loi suisse l'exige)"
      },
      {
        "kind": "item",
        "text": "❌ Nous ne modifions pas rétroactivement cette Politique pour réduire vos protections"
      },
      {
        "kind": "item",
        "text": "❌ Nous ne collectons pas de documents d'identité sans une nécessité opérationnelle concrète"
      },
      {
        "kind": "item",
        "text": "❌ Nous n'affichons pas de publicité ni de logos de sponsors sur les biographies individuelles"
      },
      {
        "kind": "heading",
        "text": "6. Base légale du traitement"
      },
      {
        "kind": "item",
        "text": "Contrat – Pour fournir le service que vous avez demandé"
      },
      {
        "kind": "item",
        "text": "Consentement – Pour les fonctionnalités d'IA (révocable à tout moment)"
      },
      {
        "kind": "item",
        "text": "Obligation légale – Pour se conformer à la loi suisse (nLPD) et au RGPD pour les utilisateurs de l'UE"
      },
      {
        "kind": "item",
        "text": "Intérêt légitime – Pour prévenir la fraude et assurer la sécurité de la plateforme"
      },
      {
        "kind": "heading",
        "text": "7. Avec qui nous partageons vos données"
      },
      {
        "kind": "heading",
        "text": "7.1 Prestataires de services"
      },
      {
        "kind": "paragraph",
        "text": "Prestataire"
      },
      {
        "kind": "paragraph",
        "text": "Localisation"
      },
      {
        "kind": "paragraph",
        "text": "Rôle"
      },
      {
        "kind": "paragraph",
        "text": "Garanties"
      },
      {
        "kind": "paragraph",
        "text": "Infomaniak SA"
      },
      {
        "kind": "paragraph",
        "text": "Suisse"
      },
      {
        "kind": "paragraph",
        "text": "Hébergement, infrastructure et IA"
      },
      {
        "kind": "paragraph",
        "text": "DPA conforme à nLPD/RGPD, données en CH"
      },
      {
        "kind": "paragraph",
        "text": "Supabase Inc."
      },
      {
        "kind": "paragraph",
        "text": "Suisse"
      },
      {
        "kind": "paragraph",
        "text": "Base de données, authentification, stockage des photos"
      },
      {
        "kind": "paragraph",
        "text": "Conforme au RGPD ; données en Suisse"
      },
      {
        "kind": "paragraph",
        "text": "Resend"
      },
      {
        "kind": "paragraph",
        "text": "Union européenne (temporaire, phase bêta)"
      },
      {
        "kind": "paragraph",
        "text": "Envoi des e-mails transactionnels"
      },
      {
        "kind": "paragraph",
        "text": "Conforme au RGPD ; transfert temporaire, prend fin avec la version 1 en Suisse"
      },
      {
        "kind": "paragraph",
        "text": "⚠️ La voix d’Echo, qui lit les réponses, les questions et les passages de la biographie quand vous choisissez de les écouter, est produite dans l’Union européenne (France) ; vous pouvez choisir de ne pas l’utiliser. L’écriture de l’assistant reste en Suisse, chez Infomaniak. Les transferts vers l’Union européenne listés ci-dessus sont temporaires : ils prennent fin à la publication au public de la version 1 finale, quand tout sera en Suisse."
      },
      {
        "kind": "paragraph",
        "text": "L’app est en ligne, en version bêta. Les données du compte et des biographies restent sur l’infrastructure utilisée pour le service."
      },
      {
        "kind": "heading",
        "text": "9. 7.2 Accès familial"
      },
      {
        "kind": "paragraph",
        "text": "Les membres de la famille peuvent accéder à votre contenu exclusivement selon les autorisations que vous avez définies."
      },
      {
        "kind": "heading",
        "text": "11. 7.3 Autorités publiques"
      },
      {
        "kind": "paragraph",
        "text": "Nous partageons vos données avec les autorités gouvernementales uniquement si cela est requis par une ordonnance valide d'un tribunal suisse, nécessaire pour prévenir un crime grave, ou obligatoire en vertu de la nLPD ou du Code pénal suisse."
      },
      {
        "kind": "heading",
        "text": "13. 7.4 Sponsors"
      },
      {
        "kind": "paragraph",
        "text": "Les données des utilisateurs ne sont jamais partagées avec les sponsors. Les sponsors ne peuvent pas accéder aux données personnelles, ne peuvent pas influencer la modération du contenu, et leurs logos n'apparaissent jamais sur les biographies individuelles — uniquement sur le site institutionnel, l'application et le matériel promotionnel."
      },
      {
        "kind": "paragraph",
        "text": "Membres et donateurs. Les cotisations et les dons se versent en dehors de l'application : avec TWINT, sur les pages de RaiseNow, ou par virement. RaiseNow, TWINT et les banques traitent les données de paiement selon leurs propres politiques. L'association reçoit les données du versement et, des personnes qui adhèrent, leur nom, leur adresse et leur e-mail. Elle les utilise pour confirmer l'adhésion, tenir la liste des membres et la comptabilité, et les conserve pendant la durée de l'adhésion et le temps exigé par la loi. Dans l'application, nous notons seulement que la personne soutient l'association et depuis quand, sans montant : cela sert à ne plus lui montrer l'invitation à donner, et seule l'administration le voit."
      },
      {
        "kind": "heading",
        "text": "15. 8. Où vos données sont stockées"
      },
      {
        "kind": "paragraph",
        "text": "Résidence des données – Le site est hébergé en Suisse, chez Infomaniak. La base de données, l’accès et les photos sont en Suisse, sur Supabase. Pendant la bêta, les e-mails passent par Resend et la voix d’Echo, qui lit les réponses, les questions et les passages de la biographie quand vous choisissez de les écouter, est produite dans l’Union européenne (France). L’écriture de l’assistant reste en Suisse. Ces passages hors de Suisse sont temporaires. Ils prennent fin à la publication au public de la version 1 finale, quand tout sera en Suisse."
      },
      {
        "kind": "paragraph",
        "text": "Sécurité technique : chiffrement en transit (TLS 1.3+), chiffrement au repos, sauvegardes quotidiennes chiffrées, conservées en Suisse pendant 30 jours, journaux d'audit, code open source vérifiable (AGPL v3)."
      },
      {
        "kind": "heading",
        "text": "9. Période temporaire pour les biographies de personnes décédées"
      },
      {
        "kind": "paragraph",
        "text": "Lorsqu'un membre de la famille publie la biographie d'une personne décédée, elle reste publique dans le catalogue, avec la mention « Dans les 30 premiers jours ». Ce n'est pas un statut à part. Durant cette période :"
      },
      {
        "kind": "item",
        "text": "La biographie reste publiée et consultable"
      },
      {
        "kind": "item",
        "text": "Toute personne mentionnée — ou les membres directs de sa famille — peut soumettre un signalement et demander à ne pas apparaître"
      },
      {
        "kind": "item",
        "text": "L'auteur peut choisir d'informer directement les personnes citées mais n'est pas tenu de le faire"
      },
      {
        "kind": "item",
        "text": "Le “ Signaler ” bouton est accessible à l'ensemble de la communauté"
      },
      {
        "kind": "paragraph",
        "text": "À la fin des 30 jours :"
      },
      {
        "kind": "item",
        "text": "La mention disparaît et la biographie reste publiée"
      },
      {
        "kind": "item",
        "text": "Un signalement peut encore être fait après les 30 jours. Si la biographie est publiée de nouveau après une révision demandée, les 30 jours recommencent"
      },
      {
        "kind": "paragraph",
        "text": "Avant publication, chaque biographie fait l'objet d'une analyse automatisée afin de détecter tout contenu violant les niveaux de modération définis dans les Conditions d'utilisation. Si une révision est nécessaire et qu'aucun réviseur lisant la langue du texte n'est disponible, la personne chargée de la révision peut le faire traduire automatiquement par un modèle d'Infomaniak en Suisse, uniquement pour décider. La traduction n'est ni publiée ni conservée ; il reste une trace de son utilisation."
      },
      {
        "kind": "heading",
        "text": "10. Contrôle d'accès"
      },
      {
        "kind": "paragraph",
        "text": "Niveau de confidentialité"
      },
      {
        "kind": "paragraph",
        "text": "Qui peut y accéder"
      },
      {
        "kind": "paragraph",
        "text": "Privé"
      },
      {
        "kind": "paragraph",
        "text": "Vous uniquement"
      },
      {
        "kind": "paragraph",
        "text": "Semi-privé"
      },
      {
        "kind": "paragraph",
        "text": "Toute personne disposant du lien direct (non indexé par les moteurs de recherche). Dans l’application, ce niveau s’appelle « Famille »."
      },
      {
        "kind": "paragraph",
        "text": "Public"
      },
      {
        "kind": "paragraph",
        "text": "Tout le monde (indexé ; licence au choix de l'auteur : Creative Commons BY-NC-SA 4.0 ou BY-SA 4.0)"
      },
      {
        "kind": "heading",
        "text": "11. Compte et Biographie — Distinction permanente"
      },
      {
        "kind": "paragraph",
        "text": "Le Compte est votre outil opérationnel personnel. Il reste en sommeil tant qu'il n'est pas utilisé — sans conséquence et sans mécanisme de suppression ou d'archivage automatique. Le compte reste indéfiniment à la disposition de l'auteur."
      },
      {
        "kind": "paragraph",
        "text": "Règle des 6 mois. Le compte peut rester inutilisé, mais une biographie jamais publiée doit être terminée dans les 6 mois : à partir de sa création ou, pour les personnes qui avaient déjà un compte, de l'acceptation de cette règle. Nous vous prévenons trois mois avant, un mois avant et à l'échéance. Vous choisissez alors de la publier pour tout le monde, de la partager seulement avec les personnes qui ont le lien, ou de prendre 6 mois de plus, une seule fois. Sans choix de votre part, la biographie est mise en pause : vous pouvez toujours la lire et la télécharger, mais vous devez choisir avant de la modifier. Nous ne la partageons et ne la supprimons jamais à votre place. En cas de maladie, de deuil ou d'autres difficultés, écrivez-nous : nous pouvons accorder plus de temps."
      },
      {
        "kind": "paragraph",
        "text": "La Biographie est le contenu d'archivage permanent. Elle survit au compte, survit à l'auteur et appartient à la mémoire collective de l'humanité."
      },
      {
        "kind": "paragraph",
        "text": "Après le décès de l'auteur : la biographie est figée au dernier chapitre publié. Les membres directs de la famille peuvent demander la gestion du compte en fournissant les documents appropriés. Biography Library ne supprimera jamais unilatéralement une biographie. La suppression ne peut avoir lieu que sur demande explicite de l'auteur, des membres de la famille y ayant droit, ou en cas de violation confirmée des règles de modération."
      },
      {
        "kind": "heading",
        "text": "12. Vos droits"
      },
      {
        "kind": "heading",
        "text": "12.1 Droit d'accès"
      },
      {
        "kind": "paragraph",
        "text": "Vous pouvez demander une copie de toutes les données personnelles que nous détenons à votre sujet."
      },
      {
        "kind": "heading",
        "text": "12.2 Droit de rectification"
      },
      {
        "kind": "paragraph",
        "text": "Vous pouvez corriger des informations inexactes à tout moment."
      },
      {
        "kind": "heading",
        "text": "12.3 Droit à l'effacement"
      },
      {
        "kind": "paragraph",
        "text": "Autobiographies : suppression complète sur demande. Données effacées dans un délai de 90 jours. Un chapitre publié ne se réécrit pas, sauf la modification demandée par un relecteur pour protéger une personne citée. L’autobiographie entière peut tout de même être supprimée."
      },
      {
        "kind": "paragraph",
        "text": "Lorsqu'une biographie ou un chapitre est supprimé, la plateforme efface la version précédente de l'archivage, du contenu source, de l'historique des versions, des documents exportés et des fragments utilisés pour la recherche. Les copies déjà téléchargées par d'autres avant la suppression ne peuvent pas être retirées."
      },
      {
        "kind": "paragraph",
        "text": "L'identifiant permanent UM de la biographie n'est pas supprimé : il continue de répondre en indiquant que l'identifiant existe et a été délivré, même lorsque le contenu n'est plus consultable par le public."
      },
      {
        "kind": "paragraph",
        "text": "Biographies de personnes décédées pendant la période temporaire : suppression immédiate sur demande."
      },
      {
        "kind": "paragraph",
        "text": "Biographies définitives de personnes décédées : vous avez le droit de demander la suppression. Dans des cas exceptionnels — lorsqu'il existe un intérêt historique ou archivistique documenté — Biography Library peut fournir une justification écrite pour une évaluation différente. En cas de désaccord, vous avez le droit de déposer une plainte auprès du PFPDT."
      },
      {
        "kind": "heading",
        "text": "12.4 Droit à la portabilité des données"
      },
      {
        "kind": "paragraph",
        "text": "Exportez votre contenu dans les formats disponibles les plus courants à tout moment."
      },
      {
        "kind": "heading",
        "text": "12.5 Droit à la limitation, à l'opposition et au retrait du consentement"
      },
      {
        "kind": "paragraph",
        "text": "Vous pouvez limiter le traitement, vous opposer au traitement fondé sur un intérêt légitime ou retirer votre consentement à l'IA à tout moment — sans affecter le stockage de vos biographies."
      },
      {
        "kind": "heading",
        "text": "12.6 Droit de déposer une plainte"
      },
      {
        "kind": "paragraph",
        "text": "Suisse : PFPDT — Feldeggweg 1, CH-3003 Berne — www.edoeb.admin.ch UE : l'autorité de contrôle de la protection des données de votre pays de résidence."
      },
      {
        "kind": "paragraph",
        "text": "Comment exercer vos droits : support@biographylibrary.org — objet : Demande RGPD/nLPD. Réponse fournie dès que possible et dans tous les cas sous 30 jours."
      },
      {
        "kind": "heading",
        "text": "13. Intelligence Artificielle"
      },
      {
        "kind": "heading",
        "text": "13.1 Ce que fait l'IA"
      },
      {
        "kind": "paragraph",
        "text": "L’assistant d’écriture facultatif (Echo) et les outils de la barre de mise en forme vous aident pour la vérification grammaticale, de courts résumés, des retours de clarté et des questions qui vous aident à poursuivre l’écriture. Echo peut proposer une formulation qui n’entre dans la page que si vous l’acceptez. L’assistant peut se tromper ; vous restez responsable de relire chaque suggestion avant qu’elle ne fasse partie de votre biographie. Ils ne publient pas à votre place."
      },
      {
        "kind": "paragraph",
        "text": "Les traductions sont écrites par l’auteur (ou par une personne de confiance). Biography Library ne publie pas de traductions automatiques des biographies."
      },
      {
        "kind": "paragraph",
        "text": "Avant d’approuver le PDF final, vous pouvez lancer un contrôle final facultatif qui examine le texte prêt pour l’impression. Il ne remplace pas le contrôle automatisé lors de la publication et ne publie pas la biographie à lui seul."
      },
      {
        "kind": "heading",
        "text": "13.2 Ce que l'IA ne fait PAS"
      },
      {
        "kind": "item",
        "text": "❌ N'invente pas de faits ou d'événements"
      },
      {
        "kind": "item",
        "text": "❌ Ne modifie pas le texte sans votre approbation explicite"
      },
      {
        "kind": "item",
        "text": "❌ Ne publie rien automatiquement"
      },
      {
        "kind": "item",
        "text": "❌ N'utilise pas votre contenu pour entraîner des modèles d'IA commerciaux ou propriétaires"
      },
      {
        "kind": "heading",
        "text": "13.3 Traitement local et transparence"
      },
      {
        "kind": "paragraph",
        "text": "L’écriture de l’assistant se fait en Suisse via les systèmes d’IA d’Infomaniak. La voix d’Echo, qui lit les réponses, les questions et les passages de la biographie quand vous choisissez de les écouter, est produite par un service dans l’Union européenne (France), qui reçoit ce texte à cette fin. Vous pouvez ne pas utiliser la voix. Ce passage est temporaire et prend fin à la publication au public de la version 1 finale."
      },
      {
        "kind": "heading",
        "text": "13.4 Biographies publiques et systèmes d'IA externes"
      },
      {
        "kind": "paragraph",
        "text": "Les biographies publiées en mode public sont accessibles sur Internet. Biography Library indique explicitement que le contenu des archives ne doit pas être utilisé pour entraîner des modèles d'IA commerciaux ou propriétaires. Les systèmes d'IA distribués sous une licence open source reconnue par l'OSI peuvent accéder aux archives publiques en tant que source de référence vérifiée, avec attribution obligatoire de la source et de l'auteur. Les biographies privées, semi-privées et familiales sont techniquement inaccessibles à tout système externe."
      },
      {
        "kind": "heading",
        "text": "14. Système de signalement"
      },
      {
        "kind": "paragraph",
        "text": "Chaque biographie comprend un bouton “ Signaler ” accessible à l'ensemble de la communauté. Les signalements sont traités dans les plus brefs délais et en tout cas dans un délai de 30 jours. Si le signalement concerne un contenu de niveau 1, la biographie n’est plus publique immédiatement et une personne décide de la retirer ou non : aucun signalement ne la retire à lui seul. Les détails complets du processus sont énoncés dans les Conditions d'utilisation."
      },
      {
        "kind": "heading",
        "text": "15. Cookies et suivi"
      },
      {
        "kind": "paragraph",
        "text": "Cookies techniques nécessaires (aucun consentement requis) : jeton de session, protection CSRF, paramètres de confidentialité. La langue choisie est enregistrée dans la mémoire du navigateur, pas dans un cookie."
      },
      {
        "kind": "paragraph",
        "text": "❌ Aucun cookie de profilage sur les pages de biographies individuelles."
      },
      {
        "kind": "paragraph",
        "text": "Si nous devions mettre en œuvre des analyses de trafic, nous utiliserions exclusivement des solutions auto-hébergées en Suisse, avec un préavis aux utilisateurs."
      },
      {
        "kind": "heading",
        "text": "16. Conservation des données"
      },
      {
        "kind": "paragraph",
        "text": "Type de données"
      },
      {
        "kind": "paragraph",
        "text": "Durée de conservation"
      },
      {
        "kind": "paragraph",
        "text": "Informations du compte"
      },
      {
        "kind": "paragraph",
        "text": "De façon permanente"
      },
      {
        "kind": "paragraph",
        "text": "Contenu biographique"
      },
      {
        "kind": "paragraph",
        "text": "De façon permanente (mission d'archivage)"
      },
      {
        "kind": "paragraph",
        "text": "Journaux d'accès"
      },
      {
        "kind": "paragraph",
        "text": "12 mois"
      },
      {
        "kind": "paragraph",
        "text": "Adresses IP"
      },
      {
        "kind": "paragraph",
        "text": "12 mois"
      },
      {
        "kind": "paragraph",
        "text": "Documents de vérification d'identité"
      },
      {
        "kind": "paragraph",
        "text": "Maximum 90 jours"
      },
      {
        "kind": "paragraph",
        "text": "Mémoire des conversations avec Echo"
      },
      {
        "kind": "paragraph",
        "text": "Jusqu'à la publication de la biographie ; supprimée plus tôt en cas de désactivation des fonctions d'IA ou de suppression de la biographie ou du compte"
      },
      {
        "kind": "paragraph",
        "text": "Sauvegardes"
      },
      {
        "kind": "paragraph",
        "text": "30 jours, puis suppression définitive"
      },
      {
        "kind": "paragraph",
        "text": "Extraits de voix et consentement correspondant"
      },
      {
        "kind": "paragraph",
        "text": "Jusqu'au retrait du consentement ou à la suppression du compte"
      },
      {
        "kind": "paragraph",
        "text": "Date et version des textes acceptés"
      },
      {
        "kind": "paragraph",
        "text": "Jusqu'à la suppression du compte"
      },
      {
        "kind": "paragraph",
        "text": "Pack d'archive versionné"
      },
      {
        "kind": "paragraph",
        "text": "Conservé pour chaque version publiée, avec le contenu biographique"
      },
      {
        "kind": "heading",
        "text": "17. Protection des mineurs"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library est exclusivement destiné aux personnes âgées de 18 ans et plus. Les mineurs ne peuvent pas créer de compte, écrire de biographies ou faire l'objet de biographies. Seule exception : une mention générale d'enfants mineurs dans votre propre autobiographie, sans détails personnels sensibles."
      },
      {
        "kind": "heading",
        "text": "18. Transferts internationaux de données"
      },
      {
        "kind": "paragraph",
        "text": "La base de données, l’accès et les photos sont en Suisse, sur Supabase. Pendant la bêta, les e-mails passent par Resend et la voix d’Echo, qui lit les réponses, les questions et les passages de la biographie quand vous choisissez de les écouter, est produite dans l’Union européenne (France). L’écriture de l’assistant reste en Suisse, chez Infomaniak. Ces passages hors de Suisse sont temporaires. Ils prennent fin à la publication au public de la version 1 finale, quand tout sera en Suisse."
      },
      {
        "kind": "paragraph",
        "text": "Utilisateur"
      },
      {
        "kind": "paragraph",
        "text": "Protection applicable"
      },
      {
        "kind": "paragraph",
        "text": "Suisse"
      },
      {
        "kind": "paragraph",
        "text": "nLPD"
      },
      {
        "kind": "paragraph",
        "text": "UE / EEE"
      },
      {
        "kind": "paragraph",
        "text": "RGPD (Suisse–UE"
      },
      {
        "kind": "paragraph",
        "text": "Autres pays"
      },
      {
        "kind": "paragraph",
        "text": "nLPD suisse"
      },
      {
        "kind": "heading",
        "text": "19. Modifications de cette Politique"
      },
      {
        "kind": "paragraph",
        "text": "Nous vous enverrons un avis à chaque modification substantielle des caractéristiques de l’application ou de la manière dont nous traitons vos données. Acceptation explicite requise pour les modifications substantielles de la présente Politique."
      },
      {
        "kind": "paragraph",
        "text": "Non-rétroactivité : nous ne modifierons jamais cette Politique pour réduire les protections déjà accordées aux utilisateurs."
      },
      {
        "kind": "paragraph",
        "text": "Historique des versions : v2.1 — 27 décembre 2026 — Aucun signalement ne retire à lui seul une biographie : une personne décide, et chaque retrait peut faire l’objet d’un recours. Suppression du niveau « Famille uniquement », qui n’existe pas dans l’application. v1.2 — 29 septembre 2026 — Photos, contrôle automatique, identifiant UM, licences, voies de signalement, prestataires et cookies alignés sur le produit. v1.1 — 28 septembre 2026 — Pendant la bêta, certaines parties sont encore hors de Suisse, de façon temporaire, et reviennent en Suisse à la publication au public de la version 1 finale. v1.0 — 25 septembre 2026 — plateforme en ligne, 30 premiers jours, cookies de l’app"
      },
      {
        "kind": "heading",
        "text": "20. Que se passe-t-il si Biography Library ferme"
      },
      {
        "kind": "item",
        "text": "Au moins 6 mois de préavis à tous les utilisateurs"
      },
      {
        "kind": "item",
        "text": "Exportation des données dans les formats disponibles les plus courants"
      },
      {
        "kind": "item",
        "text": "Code source public (AGPL v3) — n'importe qui peut poursuivre le projet"
      },
      {
        "kind": "item",
        "text": "Fork communautaire activement encouragé"
      },
      {
        "kind": "heading",
        "text": "21. Open Source et Transparence"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library est entièrement open source sous AGPL v3 : github.com/BiographyLibrary/Biography-Library"
      },
      {
        "kind": "paragraph",
        "text": "L'identifiant permanent UM de chaque biographie publiée est délivré exclusivement par l'Association Biography Library, selon la spécification publique décrite à la Section 10 des Conditions de service ; aucune autre entité n'est autorisée à l'émettre."
      },
      {
        "kind": "heading",
        "text": "22. Contact"
      },
      {
        "kind": "item",
        "text": "E-mail: support@biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Objet recommandé: Demande Confidentialité/RGPD/nLPD ou Signalement"
      },
      {
        "kind": "item",
        "text": "Délai de réponse: dès que possible et en tout état de cause dans un délai de 30 jours"
      },
      {
        "kind": "paragraph",
        "text": "PFPDT : Feldeggweg 1, CH-3003 Berne — www.edoeb.admin.ch"
      },
      {
        "kind": "heading",
        "text": "23. Langue et juridiction"
      },
      {
        "kind": "paragraph",
        "text": "Disponible en : anglais, italien, français, allemand. La version italienne est la version juridiquement contraignante."
      },
      {
        "kind": "paragraph",
        "text": "Droit applicable : nLPD · RGPD (utilisateurs de l'UE/EEE) · Code civil suisse · Code pénal suisse"
      },
      {
        "kind": "paragraph",
        "text": "Juridiction : Tribunaux de Lugano, Tessin, Suisse. Les utilisateurs de l'UE conservent le droit d'engager des poursuites devant les tribunaux de leur pays de résidence."
      },
      {
        "kind": "heading",
        "text": "24. Acceptation"
      },
      {
        "kind": "paragraph",
        "text": "En utilisant Biography Library, vous acceptez cette Politique de confidentialité. Pour toute clarification : support@biographylibrary.org"
      },
      {
        "kind": "paragraph",
        "text": "Version : 1.2 | 29 septembre 2026 | Licence du document : CC BY-SA 4.0"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library est une archive à but non lucratif et open source de la mémoire humaine."
      },
      {
        "kind": "paragraph",
        "text": "Navigation"
      },
      {
        "kind": "paragraph",
        "text": "Mentions légales"
      },
      {
        "kind": "paragraph",
        "text": "© 2026 Biography Library — Association suisse à but non lucratif · Logiciel : AGPL v3.0 · Contenu public : CC BY-NC-SA 4.0"
      }
    ],
    "de": [
      {
        "kind": "title",
        "text": "Datenschutzerklärung"
      },
      {
        "kind": "version",
        "text": "Version 2.1 – 27. Dezember 2026"
      },
      {
        "kind": "heading",
        "text": "1. Wer wir sind"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library ist ein Schweizer gemeinnütziger Verein mit Sitz in Lugano, Tessin, Schweiz, gegründet nach Artikel 60 ff. des Schweizerischen Zivilgesetzbuches."
      },
      {
        "kind": "paragraph",
        "text": "Mission: die Bewahrung des menschlichen Gedächtnisses durch ein dauerhaftes, verifiziertes und universelles Archiv persönlicher Biografien."
      },
      {
        "kind": "paragraph",
        "text": "Kontakt:"
      },
      {
        "kind": "item",
        "text": "Website: biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "E-Mail: support@biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Adresse: Lugano, Tessin, Schweiz"
      },
      {
        "kind": "heading",
        "text": "2. Kernprinzipien"
      },
      {
        "kind": "paragraph",
        "text": "Diese Datenschutzrichtlinie basiert auf den nicht verhandelbaren Prinzipien unseres Manifests:"
      },
      {
        "kind": "item",
        "text": "Dateneigentum – Sie besitzen Ihre Geschichte; wir sind lediglich ihre Hüter"
      },
      {
        "kind": "item",
        "text": "Privacy by Design – Maximaler Schutz, der in jede Ebene der Plattform integriert ist"
      },
      {
        "kind": "item",
        "text": "Ethische und lokale KI – Das Schreiben erfolgt in der Schweiz, bei Infomaniak. Während der Beta kann die Stimme vorübergehend in der Europäischen Union erzeugt werden"
      },
      {
        "kind": "item",
        "text": "Schweizer Hosting – Website, Datenbank, Anmeldung und Fotos liegen in der Schweiz. Während der Beta können E-Mails vorübergehend über das Ausland laufen. Mit der Veröffentlichung der finalen Version 1 für die Öffentlichkeit wird alles in der Schweiz sein"
      },
      {
        "kind": "item",
        "text": "Volle Transparenz – Kein Verkauf oder kommerzielle Weitergabe Ihrer Daten, niemals"
      },
      {
        "kind": "item",
        "text": "Benutzerkontrolle – Sie entscheiden, wer auf Ihre Biografie zugreifen kann"
      },
      {
        "kind": "item",
        "text": "Datenminimierung – Wir erfassen nur die absolut notwendigen Mindestdaten"
      },
      {
        "kind": "heading",
        "text": "3. Welche Daten wir erfassen"
      },
      {
        "kind": "heading",
        "text": "3.1 Registrierungsdaten"
      },
      {
        "kind": "item",
        "text": "Vor- und Nachname"
      },
      {
        "kind": "item",
        "text": "E-Mail-Adresse"
      },
      {
        "kind": "item",
        "text": "Passwort (verschlüsselt gespeichert — für uns niemals lesbar)"
      },
      {
        "kind": "paragraph",
        "text": "WAS WIR BEI DER REGISTRIERUNG NIEMALS ERFASSEN:"
      },
      {
        "kind": "item",
        "text": "❌ Ausweisdokumente (Reisepass, Personalausweis)"
      },
      {
        "kind": "item",
        "text": "❌ Geburts-, Heirats- oder Sterbeurkunden"
      },
      {
        "kind": "item",
        "text": "❌ Biometrische Daten"
      },
      {
        "kind": "heading",
        "text": "3.2 Identitätsprüfung – Nur bei Meldung"
      },
      {
        "kind": "paragraph",
        "text": "Bei der Registrierung verlassen wir uns ausschließlich auf Selbstauskunft. Nur im Falle einer Meldung oder bei begründetem Verdacht können wir zusätzliche Dokumente anfordern."
      },
      {
        "kind": "paragraph",
        "text": "Aufbewahrung von Verifizierungsdokumenten:"
      },
      {
        "kind": "item",
        "text": "Nur für die benötigte Zeit in Offline-Archiven gespeichert (maximal 90 Tage)"
      },
      {
        "kind": "item",
        "text": "Nach Abschluss der Verifizierung automatisch gelöscht"
      },
      {
        "kind": "item",
        "text": "Niemals an kommerzielle Dritte weitergegeben"
      },
      {
        "kind": "heading",
        "text": "3.3 Biografische Inhalte"
      },
      {
        "kind": "item",
        "text": "Biografietext (keine Zeichenbeschränkung)"
      },
      {
        "kind": "item",
        "text": "Bilder und Fotos"
      },
      {
        "kind": "item",
        "text": "Sprachaufnahmen. Während Sie sprechen, wird die Aufnahme auf Ihrem Gerät gespeichert, damit sie nicht verloren geht, wenn sich die App schliesst oder die Verbindung fehlt. Zur Umwandlung in Text senden wir sie an Infomaniak in der Schweiz. Wenn Sie eine bereits vorhandene Audiodatei wählen, empfängt sie zuerst unser Server in der Schweiz, wandelt sie um und löscht sie, sobald er fertig ist, oder, wenn Sie abbrechen, innerhalb weniger Stunden. Wir speichern den Ton nicht in unserem Archiv, ausser den Ausschnitten, deren Aufbewahrung Sie uns schriftlich erlauben. Die Kopie auf dem Gerät wird gelöscht, sobald der Text da ist, oder nach 30 Tagen beim nächsten Öffnen der Biografie; Sie können sie früher löschen. Wer dasselbe Gerät und denselben Browser benutzt, könnte darauf zugreifen."
      },
      {
        "kind": "item",
        "text": "Stimmausschnitte (freiwillig). Wenn Sie die Einwilligung in den Einstellungen unterschreiben, schneidet unser Server in der Schweiz bis zu 5 kurze Ausschnitte Ihrer Stimme, insgesamt etwa 3 Minuten, aus den Aufnahmen, die Sie ab dann in der App machen, und bewahrt sie auf. Wir bewahren sie nur auf: Wir veröffentlichen sie nicht, verwenden sie nicht anderweitig und bilden Ihre Stimme nicht nach. Eine andere Verwendung würde eine neue Einwilligung erfordern. Wir bewahren auch den Namen Ihrer Unterschrift, das Datum und den akzeptierten Text auf. Sie können die Ausschnitte jederzeit anhören, löschen oder die Einwilligung widerrufen: Wir löschen sie sofort und aus den Sicherungskopien innerhalb von 30 Tagen."
      },
      {
        "kind": "item",
        "text": "Metadaten (Erstellungsdaten, Bearbeitungen, Sprachen, Kapitelnummer)"
      },
      {
        "kind": "paragraph",
        "text": "Wenn Sie Fotos hochladen, verkleinert und komprimiert der Server sie und entfernt vor der Speicherung den Standort sowie andere versteckte Metadaten. Wenn Sie die Veröffentlichung beantragen, durchläuft eine verkleinerte Kopie jedes Fotos dieselbe automatische Prüfung wie der Text, durchgeführt von einem Modell von Infomaniak in der Schweiz. Die Prüfung sucht nach nicht veröffentlichbaren Inhalten und lesbaren privaten Daten, etwa einem Ausweis; sie dient nicht dazu, Personen zu erkennen. Die verkleinerte Kopie wird nicht in unserem Archiv gespeichert."
      },
      {
        "kind": "heading",
        "text": "3.4 Technische und Navigationsdaten"
      },
      {
        "kind": "item",
        "text": "IP-Adresse (für 12 Monate aufbewahrt)"
      },
      {
        "kind": "item",
        "text": "Notwendige technische Cookies"
      },
      {
        "kind": "item",
        "text": "Zugriffsprotokolle (für 12 Monate aufbewahrt)"
      },
      {
        "kind": "item",
        "text": "Spracheinstellungen und Benutzereinstellungen"
      },
      {
        "kind": "heading",
        "text": "3.5 KI-generierte Daten"
      },
      {
        "kind": "item",
        "text": "An den KI-Assistenten übermittelte Prompts und Anfragen"
      },
      {
        "kind": "item",
        "text": "Gesprächsgedächtnis von Echo: Während Sie an einer Biografie arbeiten, speichert der KI-Assistent den Chatverlauf, eine laufend aktualisierte Zusammenfassung und kurze Notizen (zum Beispiel zu erwähnten Personen, Ihren Vorlieben, getroffenen Entscheidungen und offenen Themen). Dieses Gedächtnis kann Personendaten von Dritten enthalten, die im Gespräch erwähnt werden. Es dient ausschliesslich dazu, dass Sie Ihre Arbeit fortsetzen können, und um Fragen vorzuschlagen; es ist nie Teil der Biografie und für Leserinnen und Leser nie sichtbar. Es wird bei der Veröffentlichung der Biografie gelöscht, ebenso wenn Sie die KI-Funktionen deaktivieren oder die Biografie oder Ihr Konto löschen. Es ist nicht in Datenexporten enthalten, wird Ihnen aber auf Anfrage an support@biographylibrary.org bereitgestellt."
      },
      {
        "kind": "paragraph",
        "text": "Schreiben: in der Schweiz, über die KI-Systeme von Infomaniak, auf Open-Source-Modellen. Während der Beta kann die gesprochene Stimme vorübergehend in der Europäischen Union erzeugt werden."
      },
      {
        "kind": "paragraph",
        "text": "Wir protokollieren die technische Nutzung der KI-Funktionen (Modell, Zweck, Token-Anzahl, Zeitstempel) in `ai_token_usage`, um Nutzungsgrenzen durchzusetzen und den Dienst zu betreiben. Diese Protokolle speichern weder den Wortlaut Ihres Chats noch den Text Ihrer Biografie."
      },
      {
        "kind": "heading",
        "text": "4. Welche Biografien Sie erstellen können"
      },
      {
        "kind": "heading",
        "text": "4.1 Autobiografien — Das lebendige biografische Dokument"
      },
      {
        "kind": "paragraph",
        "text": "Sie schreiben die Geschichte Ihres Lebens auf einer einzigen Seite. Kapitel sind die Titel, die Sie im Text setzen. Nach der ersten Veröffentlichung kann ein neues Kapitel nach mindestens 365 Tagen hinzugefügt werden. Ein veröffentlichtes Kapitel wird nicht umgeschrieben, ausser bei einer Änderung, die eine prüfende Person zum Schutz einer genannten Person verlangt."
      },
      {
        "kind": "paragraph",
        "text": "Nach Ihrem Tod wird Ihre Autobiografie auf dem Stand des letzten von Ihnen veröffentlichten Kapitels eingefroren. Niemand darf Ihrer Originalstimme etwas hinzufügen. Ihre Familienmitglieder können Ihr Andenken ehren, indem sie eine separate Biografie schreiben, die mit Ihrer Autobiografie auf Ihrer persönlichen Seite verlinkt wird."
      },
      {
        "kind": "heading",
        "text": "4.2 Biografien verstorbener Personen"
      },
      {
        "kind": "paragraph",
        "text": "Diese dürfen ausschließlich von einem direkten Familienmitglied der verstorbenen Person geschrieben werden. Mehrere Familienmitglieder können separate Biografien derselben Person schreiben — jedes Dokument spiegelt die Perspektive seines Autors wider. Biografien verstorbener Personen unterliegen der vorläufigen Frist von 30 Tagen (siehe Abschnitt 9)."
      },
      {
        "kind": "paragraph",
        "text": "WAS SIE NICHT TUN DÜRFEN:"
      },
      {
        "kind": "item",
        "text": "❌ Biografien von anderen lebenden Personen als Ihnen selbst erstellen"
      },
      {
        "kind": "item",
        "text": "❌ Biografien von Minderjährigen unter 18 Jahren erstellen (auch wenn diese verstorben sind)"
      },
      {
        "kind": "item",
        "text": "❌ Biografien von verstorbenen Personen ohne direkte familiäre Verbindung erstellen"
      },
      {
        "kind": "item",
        "text": "❌ Biografien veröffentlichen, ohne auf Anfrage den Tod der Person nachweisen zu können"
      },
      {
        "kind": "heading",
        "text": "5. Wie wir Ihre Daten verwenden"
      },
      {
        "kind": "heading",
        "text": "5.1 Zwecke der Verarbeitung"
      },
      {
        "kind": "item",
        "text": "Bereitstellung des Dienstes"
      },
      {
        "kind": "item",
        "text": "Verwaltung des biografischen Kapitelsystems"
      },
      {
        "kind": "item",
        "text": "KI-Assistenz"
      },
      {
        "kind": "item",
        "text": "Kontoverwaltung"
      },
      {
        "kind": "item",
        "text": "Sicherheit und Missbrauchsprävention"
      },
      {
        "kind": "item",
        "text": "Automatisierte und menschliche Inhaltsmoderation"
      },
      {
        "kind": "item",
        "text": "Einhaltung gesetzlicher Vorschriften"
      },
      {
        "kind": "heading",
        "text": "5.2 Was wir niemals tun"
      },
      {
        "kind": "item",
        "text": "❌ Wir verkaufen Ihre Daten nicht"
      },
      {
        "kind": "item",
        "text": "❌ Wir verwenden Ihre Daten nicht für Werbung oder kommerzielles Profiling"
      },
      {
        "kind": "item",
        "text": "❌ Wir trainieren keine kommerziellen oder proprietären KI-Modelle mit Ihren Inhalten"
      },
      {
        "kind": "item",
        "text": "❌ Wir geben keine Daten an Regierungen weiter (außer wenn dies nach Schweizer Recht erforderlich ist)"
      },
      {
        "kind": "item",
        "text": "❌ Wir ändern diese Richtlinie nicht rückwirkend, um Ihren Schutz zu verringern"
      },
      {
        "kind": "item",
        "text": "❌ Wir erheben keine Ausweisdokumente ohne konkrete betriebliche Notwendigkeit"
      },
      {
        "kind": "item",
        "text": "❌ Wir zeigen keine Werbung oder Sponsorenlogos auf individuellen Biografien an"
      },
      {
        "kind": "heading",
        "text": "6. Rechtsgrundlage für die Verarbeitung"
      },
      {
        "kind": "item",
        "text": "Vertrag – Um den von Ihnen angeforderten Dienst bereitzustellen"
      },
      {
        "kind": "item",
        "text": "Einwilligung – Für KI-Funktionen (jederzeit widerrufbar)"
      },
      {
        "kind": "item",
        "text": "Rechtliche Verpflichtung – Zur Einhaltung des Schweizer Rechts (nDSG) und der DSGVO für EU-Nutzer"
      },
      {
        "kind": "item",
        "text": "Berechtigtes Interesse – Um Betrug zu verhindern und die Sicherheit der Plattform zu gewährleisten"
      },
      {
        "kind": "heading",
        "text": "7. Mit wem wir Ihre Daten teilen"
      },
      {
        "kind": "heading",
        "text": "7.1 Dienstleister"
      },
      {
        "kind": "paragraph",
        "text": "Anbieter"
      },
      {
        "kind": "paragraph",
        "text": "Standort"
      },
      {
        "kind": "paragraph",
        "text": "Rolle"
      },
      {
        "kind": "paragraph",
        "text": "Schutzmaßnahmen"
      },
      {
        "kind": "paragraph",
        "text": "Infomaniak SA"
      },
      {
        "kind": "paragraph",
        "text": "Schweiz"
      },
      {
        "kind": "paragraph",
        "text": "Hosting, Infrastrukturund KI"
      },
      {
        "kind": "paragraph",
        "text": "AVV konform mit revDSG/DSGVO, Daten in der CH"
      },
      {
        "kind": "paragraph",
        "text": "Supabase Inc."
      },
      {
        "kind": "paragraph",
        "text": "Schweiz"
      },
      {
        "kind": "paragraph",
        "text": "Datenbank, Authentifizierung, Foto-Speicherung"
      },
      {
        "kind": "paragraph",
        "text": "DSGVO-konform; Daten in der Schweiz"
      },
      {
        "kind": "paragraph",
        "text": "Resend"
      },
      {
        "kind": "paragraph",
        "text": "Europäische Union (vorübergehend, Betaphase)"
      },
      {
        "kind": "paragraph",
        "text": "Versand von Transaktions-E-Mails"
      },
      {
        "kind": "paragraph",
        "text": "DSGVO-konform; vorübergehende Übermittlung, endet mit Version 1 in der Schweiz"
      },
      {
        "kind": "paragraph",
        "text": "⚠️ Die Stimme von Echo, die Antworten, Fragen und Stellen der Biografie vorliest, wenn Sie sie anhören möchten, wird in der Europäischen Union (Frankreich) erzeugt; Sie können darauf verzichten. Das Schreiben des Assistenten bleibt in der Schweiz, bei Infomaniak. Die oben aufgeführten Übermittlungen in die Europäische Union sind vorübergehend: sie enden mit der Veröffentlichung der finalen Version 1 für die Öffentlichkeit, wenn alles in der Schweiz sein wird."
      },
      {
        "kind": "paragraph",
        "text": "Die App ist online, in der Beta. Konto- und Biografiedaten bleiben auf der für den Dienst genutzten Infrastruktur."
      },
      {
        "kind": "heading",
        "text": "7.2 Familienzugriff"
      },
      {
        "kind": "paragraph",
        "text": "Familienmitglieder können ausschließlich gemäß den von Ihnen festgelegten Berechtigungen auf Ihre Inhalte zugreifen."
      },
      {
        "kind": "heading",
        "text": "7.3 Behörden"
      },
      {
        "kind": "paragraph",
        "text": "Wir geben Ihre Daten an staatliche Behörden nur weiter, wenn dies durch einen gültigen Schweizer Gerichtsbeschluss angeordnet wird, zur Verhinderung einer schweren Straftat erforderlich ist oder nach dem revDSG oder dem Schweizerischen Strafgesetzbuch zwingend vorgeschrieben ist."
      },
      {
        "kind": "heading",
        "text": "7.4 Sponsoren"
      },
      {
        "kind": "paragraph",
        "text": "Nutzerdaten werden niemals an Sponsoren weitergegeben. Sponsoren haben keinen Zugriff auf personenbezogene Daten, können die Moderation von Inhalten nicht beeinflussen und ihre Logos erscheinen niemals auf individuellen Biografien — nur auf der institutionellen Website, der App und in Werbematerialien."
      },
      {
        "kind": "paragraph",
        "text": "Mitglieder und Spendende. Beiträge und Spenden werden ausserhalb der App bezahlt: mit TWINT auf den Seiten von RaiseNow oder per Überweisung. RaiseNow, TWINT und die Banken bearbeiten die Zahlungsdaten nach ihren eigenen Datenschutzerklärungen. Der Verein erhält die Angaben zur Zahlung und von Personen, die Mitglied werden, Name, Adresse und E-Mail. Er verwendet sie, um die Mitgliedschaft zu bestätigen und die Mitgliederliste sowie die Buchhaltung zu führen, und bewahrt sie für die Dauer der Mitgliedschaft und die gesetzlich verlangte Zeit auf. In der App vermerken wir nur, dass eine Person den Verein unterstützt und seit wann, ohne Beträge: So zeigen wir ihr die Einladung zum Spenden nicht mehr, und nur die Administration sieht es."
      },
      {
        "kind": "heading",
        "text": "8. Wo Ihre Daten gespeichert werden"
      },
      {
        "kind": "paragraph",
        "text": "Datenresidenz – Die Website wird in der Schweiz gehostet, bei Infomaniak. Datenbank, Anmeldung und Fotos liegen in der Schweiz, bei Supabase. Während der Beta laufen E-Mails über Resend, und die Stimme von Echo, die Antworten, Fragen und Stellen der Biografie vorliest, wenn Sie sie anhören möchten, wird in der Europäischen Union (Frankreich) erzeugt. Das Schreiben des Assistenten bleibt in der Schweiz. Diese Wege ausserhalb der Schweiz sind vorübergehend. Sie enden mit der Veröffentlichung der finalen Version 1 für die Öffentlichkeit, wenn alles in der Schweiz sein wird."
      },
      {
        "kind": "paragraph",
        "text": "Technische Sicherheit: Verschlüsselung bei der Übertragung (TLS 1.3+), Verschlüsselung im Ruhezustand, tägliche verschlüsselte Sicherungskopien, die 30 Tage in der Schweiz aufbewahrt werden, Audit-Protokolle, verifizierbarer Open-Source-Code (AGPL v3)."
      },
      {
        "kind": "heading",
        "text": "9. Temporäre Phase für Biografien verstorbener Personen"
      },
      {
        "kind": "paragraph",
        "text": "Wenn ein Familienmitglied eine Biografie einer verstorbenen Person veröffentlicht, bleibt sie im Katalog öffentlich, mit dem Hinweis „In den ersten 30 Tagen“. Das ist kein eigener Status. Während dieses Zeitraums:"
      },
      {
        "kind": "item",
        "text": "Die Biografie bleibt veröffentlicht und lesbar"
      },
      {
        "kind": "item",
        "text": "Jede erwähnte Person — oder deren direkte Familienmitglieder — kann eine Meldung einreichen und beantragen, nicht erwähnt zu werden"
      },
      {
        "kind": "item",
        "text": "Der Autor kann sich dafür entscheiden, zitierte Personen direkt zu benachrichtigen, ist jedoch nicht dazu verpflichtet"
      },
      {
        "kind": "item",
        "text": "Die “Melden” Schaltfläche ist für die gesamte Community zugänglich"
      },
      {
        "kind": "paragraph",
        "text": "Nach Ablauf von 30 Tagen:"
      },
      {
        "kind": "item",
        "text": "Der Hinweis verschwindet und die Biografie bleibt veröffentlicht"
      },
      {
        "kind": "item",
        "text": "Eine Meldung ist auch nach den 30 Tagen möglich. Wird die Biografie nach einer verlangten Überarbeitung erneut veröffentlicht, beginnen die 30 Tage von neuem"
      },
      {
        "kind": "paragraph",
        "text": "Vor der Veröffentlichung wird jede Biografie einem automatisierten Scan unterzogen, um Inhalte zu erkennen, die gegen die in den Nutzungsbedingungen festgelegten Moderationsstufen verstoßen. Ist eine Prüfung nötig und niemand verfügbar, der die Sprache des Textes liest, kann die prüfende Person ihn von einem Modell von Infomaniak in der Schweiz automatisch übersetzen lassen, nur um zu entscheiden. Die Übersetzung wird weder veröffentlicht noch gespeichert; ihre Verwendung wird vermerkt."
      },
      {
        "kind": "heading",
        "text": "10. Zugriffskontrolle"
      },
      {
        "kind": "paragraph",
        "text": "Privatsphäre-Stufe"
      },
      {
        "kind": "paragraph",
        "text": "Wer zugreifen kann"
      },
      {
        "kind": "paragraph",
        "text": "Privat"
      },
      {
        "kind": "paragraph",
        "text": "Nur Sie"
      },
      {
        "kind": "paragraph",
        "text": "Halbprivat"
      },
      {
        "kind": "paragraph",
        "text": "Jeder mit dem direkten Link (nicht von Suchmaschinen indexiert). In der App heisst diese Stufe «Familie»."
      },
      {
        "kind": "paragraph",
        "text": "Öffentlich"
      },
      {
        "kind": "paragraph",
        "text": "Jeder (indexiert; Lizenz nach Wahl des Autors: Creative Commons BY-NC-SA 4.0 oder BY-SA 4.0)"
      },
      {
        "kind": "heading",
        "text": "11. Konto und Biografie — Dauerhafte Unterscheidung"
      },
      {
        "kind": "paragraph",
        "text": "Das Konto ist Ihr persönliches Arbeitswerkzeug. Es ruht, solange es nicht genutzt wird — ohne Konsequenzen und ohne automatischen Lösch- oder Archivierungsmechanismus. Das Konto steht dem Autor auf unbestimmte Zeit zur Verfügung."
      },
      {
        "kind": "paragraph",
        "text": "6-Monate-Regel. Das Konto darf ungenutzt bleiben, aber eine nie veröffentlichte Biografie soll innerhalb von 6 Monaten abgeschlossen werden: ab ihrer Erstellung oder, für Personen mit bestehendem Konto, ab der Zustimmung zu dieser Regel. Wir benachrichtigen Sie drei Monate vorher, einen Monat vorher und bei Ablauf. Dann wählen Sie, ob Sie sie für alle veröffentlichen, nur mit Personen teilen, die den Link haben, oder einmalig 6 weitere Monate nehmen. Ohne Ihre Wahl wird die Biografie pausiert: Sie können sie weiterhin lesen und herunterladen, müssen aber wählen, bevor Sie sie bearbeiten. Wir teilen oder löschen sie nie an Ihrer Stelle. Bei Krankheit, Trauer oder anderen Schwierigkeiten schreiben Sie uns: Wir können mehr Zeit gewähren."
      },
      {
        "kind": "paragraph",
        "text": "Die Biografie ist der dauerhafte Archivinhalt. Sie überdauert das Konto, überdauert den Autor und gehört zum kollektiven Gedächtnis der Menschheit."
      },
      {
        "kind": "paragraph",
        "text": "Nach dem Tod des Autors: Die Biografie wird beim zuletzt veröffentlichten Kapitel eingefroren. Direkte Familienangehörige können unter Vorlage entsprechender Dokumente die Kontoverwaltung beantragen. Biography Library wird niemals einseitig eine Biografie löschen. Eine Löschung kann nur auf ausdrücklichen Wunsch des Autors, berechtigter Familienangehöriger oder im Falle eines bestätigten Moderationsverstoßes erfolgen."
      },
      {
        "kind": "heading",
        "text": "12. Ihre Rechte"
      },
      {
        "kind": "heading",
        "text": "12.1 Recht auf Auskunft"
      },
      {
        "kind": "paragraph",
        "text": "Sie können eine Kopie aller personenbezogenen Daten anfordern, die wir über Sie gespeichert haben."
      },
      {
        "kind": "heading",
        "text": "12.2 Recht auf Berichtigung"
      },
      {
        "kind": "paragraph",
        "text": "Sie können ungenaue Informationen jederzeit korrigieren."
      },
      {
        "kind": "heading",
        "text": "12.3 Recht auf Löschung"
      },
      {
        "kind": "paragraph",
        "text": "Autobiografien: vollständige Löschung auf Anfrage. Daten werden innerhalb von 90 Tagen gelöscht. Ein veröffentlichtes Kapitel wird nicht umgeschrieben, ausser bei einer Änderung, die eine prüfende Person zum Schutz einer genannten Person verlangt. Die ganze Autobiografie kann trotzdem gelöscht werden."
      },
      {
        "kind": "paragraph",
        "text": "Wenn eine Biografie oder ein Kapitel gelöscht wird, entfernt die Plattform die vorherige Version aus der Archivierung, aus dem Quellinhalt, aus dem Versionsverlauf, aus exportierten Dokumenten und aus den für die Suche verwendeten Fragmenten. Bereits von anderen heruntergeladene Kopien können nach ihrer Verbreitung nicht zurückgeholt werden."
      },
      {
        "kind": "paragraph",
        "text": "Die dauerhafte UM-Kennung der Biografie wird nicht gelöscht: sie antwortet weiterhin mit der Angabe, dass die Kennung existiert und ausgestellt wurde, auch wenn der Inhalt öffentlich nicht mehr einsehbar ist."
      },
      {
        "kind": "paragraph",
        "text": "Biografien verstorbener Personen in der temporären Phase: sofortige Löschung auf Anfrage."
      },
      {
        "kind": "paragraph",
        "text": "Endgültige Biografien verstorbener Personen: Sie haben das Recht, die Löschung zu beantragen. In Ausnahmefällen — wenn ein dokumentiertes historisches oder archivarische Interesse besteht — kann Biography Library eine schriftliche Begründung für eine abweichende Beurteilung vorlegen. Im Falle von Meinungsverschiedenheiten haben Sie das Recht, eine Beschwerde beim EDÖB einzureichen."
      },
      {
        "kind": "heading",
        "text": "12.4 Recht auf Datenübertragbarkeit"
      },
      {
        "kind": "paragraph",
        "text": "Exportieren Sie Ihre Inhalte jederzeit in den gängigsten verfügbaren Formaten."
      },
      {
        "kind": "heading",
        "text": "12.5 Recht auf Einschränkung, Widerspruch und Widerruf der Einwilligung"
      },
      {
        "kind": "paragraph",
        "text": "Sie können die Verarbeitung einschränken, der Verarbeitung aufgrund berechtigten Interesses widersprechen oder die KI-Einwilligung jederzeit widerrufen — ohne dass die Speicherung Ihrer Biografien davon berührt wird."
      },
      {
        "kind": "heading",
        "text": "12.6 Recht auf Beschwerde"
      },
      {
        "kind": "paragraph",
        "text": "Schweiz: EDÖB — Feldeggweg 1, CH-3003 Bern — www.edoeb.admin.chEU: die Datenschutzaufsichtsbehörde Ihres Wohnsitzlandes."
      },
      {
        "kind": "paragraph",
        "text": "Wie Sie Ihre Rechte ausüben: support@biographylibrary.org — Betreffzeile: GDPR/nFADP Request. Die Antwort erfolgt so schnell wie möglich und in jedem Fall innerhalb von 30 Tagen."
      },
      {
        "kind": "heading",
        "text": "13. Künstliche Intelligenz"
      },
      {
        "kind": "heading",
        "text": "13.1 Was die KI tut"
      },
      {
        "kind": "paragraph",
        "text": "Der optionale Schreibassistent (Echo) und die Werkzeuge in der Formatierungsleiste unterstützen Sie bei der Grammatikprüfung, kurzen Zusammenfassungen, Hinweisen zur Klarheit und Fragen, die Ihnen beim Weiterschreiben helfen. Echo kann Formulierungen vorschlagen, die nur dann in die Seite übernommen werden, wenn Sie sie annehmen. Der Assistent kann sich irren; Sie bleiben dafür verantwortlich, jeden Vorschlag zu prüfen, bevor er Teil Ihrer Biografie wird. Sie veröffentlichen nicht an Ihrer Stelle."
      },
      {
        "kind": "paragraph",
        "text": "Übersetzungen werden von der Autorin oder dem Autor (oder einer Vertrauensperson) verfasst. Biography Library veröffentlicht keine maschinellen Übersetzungen von Biografien."
      },
      {
        "kind": "paragraph",
        "text": "Bevor Sie das endgültige PDF freigeben, können Sie eine optionale Schlussprüfung starten, die den druckfertigen Text prüft. Sie ersetzt nicht die automatisierte Prüfung bei der Veröffentlichung und veröffentlicht die Biografie nicht von selbst."
      },
      {
        "kind": "heading",
        "text": "13.2 Was die KI NICHT tut"
      },
      {
        "kind": "item",
        "text": "❌ Erfindet keine Fakten oder Ereignisse"
      },
      {
        "kind": "item",
        "text": "❌ Bearbeitet keinen Text ohne Ihre ausdrückliche Zustimmung"
      },
      {
        "kind": "item",
        "text": "❌ Veröffentlicht nichts automatisch"
      },
      {
        "kind": "item",
        "text": "❌ Verwendet Ihre Inhalte nicht, um kommerzielle oder proprietäre KI-Modelle zu trainieren"
      },
      {
        "kind": "heading",
        "text": "13.3 Lokale Verarbeitung und Transparenz"
      },
      {
        "kind": "paragraph",
        "text": "Das Schreiben des Assistenten läuft in der Schweiz über die KI-Systeme von Infomaniak. Die Stimme von Echo, die Antworten, Fragen und Stellen der Biografie vorliest, wenn Sie sie anhören möchten, wird von einem Dienst in der Europäischen Union (Frankreich) erzeugt, der dafür diesen Text erhält. Sie können die Stimme auslassen. Dieser Weg ist vorübergehend und endet mit der Veröffentlichung der finalen Version 1 für die Öffentlichkeit."
      },
      {
        "kind": "heading",
        "text": "13.4 Öffentliche Biografien und externe KI-Systeme"
      },
      {
        "kind": "paragraph",
        "text": "Öffentlich publizierte Biografien sind im Internet zugänglich. Die Biography Library weist ausdrücklich darauf hin, dass Archivinhalte nicht zum Trainieren kommerzieller oder proprietärer KI-Modelle verwendet werden dürfen. KI-Systeme, die unter einer OSI-anerkannten Open-Source-Lizenz vertrieben werden, dürfen auf das öffentliche Archiv als verifizierte Referenzquelle zugreifen, wobei die Angabe von Quelle und Autor zwingend erforderlich ist. Private, halbprivate und Familienbiografien sind für externe Systeme technisch unzugänglich."
      },
      {
        "kind": "heading",
        "text": "14. Meldesystem"
      },
      {
        "kind": "paragraph",
        "text": "Jede Biografie enthält einen “Melden”-Button, der für die gesamte Community zugänglich ist. Meldungen werden so schnell wie möglich und in jedem Fall innerhalb von 30 Tagen bearbeitet. Betrifft die Meldung Inhalte der Stufe 1, ist die Biografie sofort nicht mehr öffentlich und eine Person entscheidet, ob sie entfernt wird: Keine Meldung entfernt sie von selbst. Vollständige Details zum Prozess sind in den Nutzungsbedingungen festgelegt."
      },
      {
        "kind": "heading",
        "text": "15. Cookies und Tracking"
      },
      {
        "kind": "paragraph",
        "text": "Notwendige technische Cookies (keine Zustimmung erforderlich): Sitzungs-Token, CSRF-Schutz, Datenschutzeinstellungen. Die gewählte Sprache liegt im Speicher des Browsers, nicht in einem Cookie."
      },
      {
        "kind": "paragraph",
        "text": "❌ Keine Profiling-Cookies auf einzelnen Biografie-Seiten."
      },
      {
        "kind": "paragraph",
        "text": "Sollten wir Traffic-Analysen implementieren, werden wir ausschließlich selbst gehostete Lösungen in der Schweiz verwenden, mit vorheriger Benachrichtigung der Nutzer."
      },
      {
        "kind": "heading",
        "text": "16. Datenaufbewahrung"
      },
      {
        "kind": "paragraph",
        "text": "Datentyp"
      },
      {
        "kind": "paragraph",
        "text": "Aufbewahrungsfrist"
      },
      {
        "kind": "paragraph",
        "text": "Kontoinformationen"
      },
      {
        "kind": "paragraph",
        "text": "Dauerhaft"
      },
      {
        "kind": "paragraph",
        "text": "Biografische Inhalte"
      },
      {
        "kind": "paragraph",
        "text": "Dauerhaft (Archivierungsauftrag)"
      },
      {
        "kind": "paragraph",
        "text": "Zugriffsprotokolle"
      },
      {
        "kind": "paragraph",
        "text": "12 Monate"
      },
      {
        "kind": "paragraph",
        "text": "IP-Adressen"
      },
      {
        "kind": "paragraph",
        "text": "12 Monate"
      },
      {
        "kind": "paragraph",
        "text": "Dokumente zur Identitätsprüfung"
      },
      {
        "kind": "paragraph",
        "text": "Maximal 90 Tage"
      },
      {
        "kind": "paragraph",
        "text": "Gesprächsgedächtnis von Echo"
      },
      {
        "kind": "paragraph",
        "text": "Bis zur Veröffentlichung der Biografie; früher gelöscht, wenn die KI-Funktionen deaktiviert oder die Biografie bzw. das Konto gelöscht werden"
      },
      {
        "kind": "paragraph",
        "text": "Backups"
      },
      {
        "kind": "paragraph",
        "text": "30 Tage, danach dauerhafte Löschung"
      },
      {
        "kind": "paragraph",
        "text": "Stimmausschnitte und zugehörige Einwilligung"
      },
      {
        "kind": "paragraph",
        "text": "Bis zum Widerruf der Einwilligung oder zur Löschung des Kontos"
      },
      {
        "kind": "paragraph",
        "text": "Datum und Version der akzeptierten Texte"
      },
      {
        "kind": "paragraph",
        "text": "Bis zur Löschung des Kontos"
      },
      {
        "kind": "paragraph",
        "text": "Versioniertes Archivpaket"
      },
      {
        "kind": "paragraph",
        "text": "Für jede veröffentlichte Version aufbewahrt, zusammen mit dem biografischen Inhalt"
      },
      {
        "kind": "heading",
        "text": "17. Schutz von Minderjährigen"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library ist ausschliesslich für Personen ab 18 Jahren bestimmt. Minderjährige dürfen keine Konten erstellen, keine Biografien schreiben oder Gegenstand von Biografien sein. Einzige Ausnahme: eine allgemeine Erwähnung minderjähriger Kinder innerhalb der eigenen Autobiografie, ohne sensible persönliche Daten."
      },
      {
        "kind": "heading",
        "text": "18. Internationale Datenübermittlungen"
      },
      {
        "kind": "paragraph",
        "text": "Datenbank, Anmeldung und Fotos liegen in der Schweiz, bei Supabase. Während der Beta laufen E-Mails über Resend, und die Stimme von Echo, die Antworten, Fragen und Stellen der Biografie vorliest, wenn Sie sie anhören möchten, wird in der Europäischen Union (Frankreich) erzeugt. Das Schreiben des Assistenten bleibt in der Schweiz, bei Infomaniak. Diese Wege ausserhalb der Schweiz sind vorübergehend. Sie enden mit der Veröffentlichung der finalen Version 1 für die Öffentlichkeit, wenn alles in der Schweiz sein wird."
      },
      {
        "kind": "paragraph",
        "text": "Benutzer"
      },
      {
        "kind": "paragraph",
        "text": "Anwendbarer Schutz"
      },
      {
        "kind": "paragraph",
        "text": "Schweiz"
      },
      {
        "kind": "paragraph",
        "text": "nDSG"
      },
      {
        "kind": "paragraph",
        "text": "EU / EWR"
      },
      {
        "kind": "paragraph",
        "text": "DSGVO (Schweiz–EU"
      },
      {
        "kind": "paragraph",
        "text": "Andere Länder"
      },
      {
        "kind": "paragraph",
        "text": "Schweizer nDSG"
      },
      {
        "kind": "heading",
        "text": "19. Änderungen dieser Richtlinie"
      },
      {
        "kind": "paragraph",
        "text": "Wir senden Ihnen bei jeder wesentlichen Änderung der Funktionen der App oder der Art, wie wir Ihre Daten bearbeiten, eine Mitteilung. Ausdrückliche Zustimmung bei wesentlichen Änderungen dieser Erklärung erforderlich."
      },
      {
        "kind": "paragraph",
        "text": "Keine Rückwirkung: Wir werden diese Richtlinie niemals ändern, um den Nutzern bereits gewährten Schutz zu verringern."
      },
      {
        "kind": "paragraph",
        "text": "Versionsverlauf: v2.1 — 27. Dezember 2026 — Keine Meldung entfernt eine Biografie von selbst: Eine Person entscheidet, und gegen jede Entfernung ist Einspruch möglich. Die Stufe «Nur Familie», die es in der App nicht gibt, wurde gestrichen. v1.2 — 29. September 2026 — Fotos, automatische Prüfung, UM-Kennung, Lizenzen, Meldespuren, Anbieter und Cookies an das Produkt angepasst. v1.1 — 28. September 2026 — Während der Beta liegen einige Teile noch ausserhalb der Schweiz, vorübergehend, und kommen mit der Veröffentlichung der finalen Version 1 für die Öffentlichkeit in die Schweiz. v1.0 — 25. September 2026 — Plattform online, erste 30 Tage, Cookies der App"
      },
      {
        "kind": "heading",
        "text": "20. Was passiert, wenn die Biography Library geschlossen wird"
      },
      {
        "kind": "item",
        "text": "Mindestens 6 Monate Vorankündigung an alle Nutzer"
      },
      {
        "kind": "item",
        "text": "Datenexport in den gängigsten verfügbaren Formaten"
      },
      {
        "kind": "item",
        "text": "Öffentlicher Quellcode (AGPL v3) — jeder darf das Projekt fortführen"
      },
      {
        "kind": "item",
        "text": "Community-Fork wird aktiv gefördert"
      },
      {
        "kind": "heading",
        "text": "21. Open Source und Transparenz"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library ist vollständig Open Source unter AGPL v3: github.com/BiographyLibrary/Biography-Library"
      },
      {
        "kind": "paragraph",
        "text": "Die dauerhafte UM-Kennung jeder veröffentlichten Biografie wird ausschliesslich vom Verein Biography Library ausgestellt, gemäss der in Abschnitt 10 der Nutzungsbedingungen beschriebenen öffentlichen Spezifikation; keine andere Stelle ist zu ihrer Ausstellung berechtigt."
      },
      {
        "kind": "heading",
        "text": "22. Kontakt"
      },
      {
        "kind": "item",
        "text": "E-Mail: support@biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Empfohlener Betreff: Datenschutz/DSGVO/nDSG-Anfrage oder Meldung"
      },
      {
        "kind": "item",
        "text": "Antwortzeit: so schnell wie möglich und in jedem Fall innerhalb von 30 Tagen"
      },
      {
        "kind": "paragraph",
        "text": "EDÖB: Feldeggweg 1, CH-3003 Bern — www.edoeb.admin.ch"
      },
      {
        "kind": "heading",
        "text": "23. Sprache und Gerichtsstand"
      },
      {
        "kind": "paragraph",
        "text": "Verfügbar auf: Englisch, Italienisch, Französisch, Deutsch. Die italienische Version ist die rechtlich bindende Version."
      },
      {
        "kind": "paragraph",
        "text": "Anwendbares Recht: nDSG · DSGVO (EU/EWR-Nutzer) · Schweizerisches Zivilgesetzbuch · Schweizerisches Strafgesetzbuch"
      },
      {
        "kind": "paragraph",
        "text": "Gerichtsstand: Gerichte von Lugano, Tessin, Schweiz. EU-Nutzer behalten das Recht, Verfahren vor den Gerichten ihres Wohnsitzlandes einzuleiten."
      },
      {
        "kind": "heading",
        "text": "24. Zustimmung"
      },
      {
        "kind": "paragraph",
        "text": "Durch die Nutzung der Biography Library akzeptieren Sie diese Datenschutzrichtlinie. Für Rückfragen: support@biographylibrary.org"
      },
      {
        "kind": "paragraph",
        "text": "Version: 1.2 | 29. September 2026 | Dokumentenlizenz: CC BY-SA 4.0"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library ist ein gemeinnütziges Open-Source-Archiv der menschlichen Erinnerung."
      },
      {
        "kind": "paragraph",
        "text": "Navigation"
      },
      {
        "kind": "paragraph",
        "text": "Rechtliches"
      },
      {
        "kind": "paragraph",
        "text": "© 2026 Biography Library — Schweizer gemeinnütziger Verein · Software: AGPL v3.0 · Öffentliche Inhalte: CC BY-NC-SA 4.0"
      }
    ]
  },
  "terms": {
    "it": [
      {
        "kind": "title",
        "text": "Termini di Servizio"
      },
      {
        "kind": "version",
        "text": "Versione 2.1 – 27 dicembre 2026"
      },
      {
        "kind": "paragraph",
        "text": "Utilizzando Biography Library, accetti questi Termini di Servizio. Ti preghiamo di leggerli attentamente."
      },
      {
        "kind": "heading",
        "text": "1. Chi può utilizzare Biography Library"
      },
      {
        "kind": "paragraph",
        "text": "Devi avere almeno 18 anni per utilizzare Biography Library."
      },
      {
        "kind": "paragraph",
        "text": "Creando un account, confermi che tutte le informazioni fornite sono accurate e veritiere, che rispetterai questi Termini e tutte le leggi applicabili, e che rispetterai i diritti di tutte le altre persone."
      },
      {
        "kind": "paragraph",
        "text": "L'iscrizione mette il tuo account in lista d'attesa: l'accesso per scrivere la tua biografia viene concesso dall'Associazione."
      },
      {
        "kind": "heading",
        "text": "2. Cosa puoi pubblicare"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library consente solo due tipi di biografie."
      },
      {
        "kind": "heading",
        "text": "La tua autobiografia"
      },
      {
        "kind": "paragraph",
        "text": "Puoi scrivere e pubblicare la storia della tua vita in totale libertà, entro i limiti legali. Pubblicando la tua autobiografia, dichiari sotto la tua responsabilità civile e penale di essere la persona che affermi di essere, che le informazioni fornite sono veritiere, di avere almeno 18 anni e di accettare la pubblicazione in base al livello di privacy da te scelto."
      },
      {
        "kind": "heading",
        "text": "Biografie di persone decedute"
      },
      {
        "kind": "paragraph",
        "text": "Puoi scrivere e pubblicare la biografia di un familiare diretto deceduto. Questo diritto è riservato esclusivamente ai familiari diretti."
      },
      {
        "kind": "paragraph",
        "text": "Pubblicando la biografia di una persona deceduta, dichiari sotto la tua responsabilità civile e penale di essere un familiare diretto della persona, che la persona è effettivamente deceduta, che le informazioni sono veritiere o chiaramente indicate come tua interpretazione personale, che rispetti i diritti delle persone in vita menzionate e che comprendi che potrebbe essere richiesta una prova del decesso."
      },
      {
        "kind": "paragraph",
        "text": "Prospettive multiple: più di un familiare può scrivere biografie separate della stessa persona deceduta, ciascuna a propria firma, tutte collegate sulla pagina personale della persona deceduta."
      },
      {
        "kind": "heading",
        "text": "Cosa è proibito"
      },
      {
        "kind": "item",
        "text": "❌ Biografie di persone in vita diverse da te stesso"
      },
      {
        "kind": "item",
        "text": "❌ Biografie di minori di 18 anni (anche se deceduti)"
      },
      {
        "kind": "item",
        "text": "❌ Biografie di persone decedute senza un legame familiare diretto"
      },
      {
        "kind": "item",
        "text": "❌ Biografie di persone di cui non è possibile dimostrare il decesso se richiesto"
      },
      {
        "kind": "paragraph",
        "text": "Le violazioni comportano la chiusura immediata dell'account e possono portare ad azioni legali."
      },
      {
        "kind": "heading",
        "text": "3. Le tue responsabilità come Autore"
      },
      {
        "kind": "paragraph",
        "text": "Sei l'unico responsabile dell'accuratezza di tutte le informazioni pubblicate, del rispetto della privacy di terze parti in vita, della conformità alla legge svizzera e alle leggi del tuo paese di residenza, e di eventuali danni causati da contenuti illeciti o diffamatori."
      },
      {
        "kind": "paragraph",
        "text": "Biography Library è un fornitore di servizi tecnici. Prima della pubblicazione ogni biografia passa un controllo automatico. Quel controllo non sostituisce la tua responsabilità: resti responsabile di ciò che pubblichi."
      },
      {
        "kind": "heading",
        "text": "Protezione di terze parti in vita"
      },
      {
        "kind": "paragraph",
        "text": "NON puoi includere senza esplicito consenso scritto:"
      },
      {
        "kind": "item",
        "text": "Dati sanitari o medici di altri"
      },
      {
        "kind": "item",
        "text": "Orientamento sessuale di altri"
      },
      {
        "kind": "item",
        "text": "Opinioni politiche o religiose di altri"
      },
      {
        "kind": "item",
        "text": "Procedimenti legali o penali che coinvolgono altri"
      },
      {
        "kind": "item",
        "text": "Informazioni economiche o finanziarie di altri"
      },
      {
        "kind": "item",
        "text": "Fotografie identificabili di persone in vita"
      },
      {
        "kind": "item",
        "text": "Dichiarazioni false o diffamatorie su persone in vita o decedute"
      },
      {
        "kind": "paragraph",
        "text": "Consentito senza consenso: menzioni generali (nome e relazione), eventi pubblici noti, informazioni per le quali hai ottenuto un consenso scritto esplicito."
      },
      {
        "kind": "paragraph",
        "text": "Le persone in vita menzionate hanno il diritto di richiedere la rimozione delle informazioni sensibili che le riguardano."
      },
      {
        "kind": "heading",
        "text": "4. Limiti dei contenuti e del servizio"
      },
      {
        "kind": "heading",
        "text": "Testo"
      },
      {
        "kind": "paragraph",
        "text": "Nessun limite di caratteri. La tua storia non ha limiti."
      },
      {
        "kind": "heading",
        "text": "Immagini"
      },
      {
        "kind": "paragraph",
        "text": "Ogni biografia può includere fino a 15 foto in galleria, più una copertina. Ogni file caricato non supera i 20 megabyte prima dell’elaborazione. Non si caricano video. Non esiste un piano a pagamento: l’archivio resta gratuito."
      },
      {
        "kind": "heading",
        "text": "Utilizzo dell'IA"
      },
      {
        "kind": "paragraph",
        "text": "I limiti di uso equo degli strumenti IA di scrittura opzionali sono 40 richieste al giorno UTC e 200 a settimana UTC (lunedì–domenica), salvo impostazioni dello staff. Nel prodotto non c’è un tetto mensile separato."
      },
      {
        "kind": "heading",
        "text": "5. Il foglio unico e i capitoli"
      },
      {
        "kind": "paragraph",
        "text": "Scrivi su un foglio unico. I capitoli non sono sezioni fisse: sono i titoli che segni tu nel testo."
      },
      {
        "kind": "heading",
        "text": "Come funziona"
      },
      {
        "kind": "paragraph",
        "text": "Dopo la prima pubblicazione, un nuovo capitolo si può aggiungere dopo almeno 365 giorni. Non sei obbligato a farlo ogni anno. L’unica regola è che siano passati almeno 365 giorni dall’ultimo capitolo pubblicato."
      },
      {
        "kind": "heading",
        "text": "Immutabilità"
      },
      {
        "kind": "paragraph",
        "text": "Un capitolo pubblicato non si riscrive. L’unica eccezione è la modifica chiesta da un revisore, a tutela di una persona citata. In quel caso la piattaforma ti chiede di correggere il passaggio."
      },
      {
        "kind": "heading",
        "text": "Dopo la morte dell'autore"
      },
      {
        "kind": "paragraph",
        "text": "L'autobiografia viene congelata all'ultimo capitolo pubblicato. Nessuno può aggiungere nulla alla voce originale dell'autore. I familiari diretti possono onorare la memoria dell'autore scrivendo una biografia separata e indipendente, collegata all'autobiografia originale sulla pagina personale della persona deceduta."
      },
      {
        "kind": "heading",
        "text": "6. Biografie di persone decedute — Regole speciali"
      },
      {
        "kind": "heading",
        "text": "Il periodo temporaneo di 30 giorni"
      },
      {
        "kind": "paragraph",
        "text": "Quando un familiare pubblica la biografia di una persona deceduta, questa resta pubblica nel catalogo, con la dicitura “Nei primi 30 giorni”. Non è uno stato separato. Chiunque venga menzionato — o i suoi familiari diretti — può presentare una segnalazione. L'autore può avvisare le persone citate ma non è tenuto a farlo. Il pulsante “Segnala” resta accessibile anche dopo i 30 giorni."
      },
      {
        "kind": "paragraph",
        "text": "Allo scadere dei 30 giorni la dicitura sparisce e la biografia resta pubblicata. Una segnalazione resta possibile anche dopo. Se la biografia viene ripubblicata dopo una revisione richiesta, i 30 giorni ricominciano."
      },
      {
        "kind": "heading",
        "text": "Dichiarazioni legali e prova di decesso"
      },
      {
        "kind": "paragraph",
        "text": "Le false dichiarazioni riguardanti il decesso di una persona sono perseguibili ai sensi dell'Art. 179decies del Codice penale svizzero. Se una biografia viene segnalata, potremmo richiedere un certificato di morte. La mancata fornitura di prove adeguate comporterà la rimozione e la possibile sospensione dell'account."
      },
      {
        "kind": "heading",
        "text": "7. Sistema di segnalazione"
      },
      {
        "kind": "paragraph",
        "text": "Ogni biografia include un pulsante “Segnala”. Motivi: la persona è ancora in vita, richiesta di oblio, la biografia contiene i miei dati sensibili senza consenso, contenuti falsi o diffamatori, violazione del copyright, contenuti illegali, altro."
      },
      {
        "kind": "heading",
        "text": "Procedura di gestione"
      },
      {
        "kind": "item",
        "text": "Segnalazione ricevuta: l'autore viene avvisato."
      },
      {
        "kind": "item",
        "text": "Corsia immediata — persona ancora in vita o contenuti illegali: la scheda esce subito dal pubblico; l'autore ha 14 giorni per inviare il certificato di morte o un documento equivalente."
      },
      {
        "kind": "item",
        "text": "Corsia ordinaria — oblio, dati sensibili, diffamazione, copyright o altro: la scheda resta pubblica finché il revisore non decide."
      },
      {
        "kind": "item",
        "text": "Il revisore riceve promemoria a 7, 21 e 28 giorni e decide entro 30 giorni dalla segnalazione."
      },
      {
        "kind": "item",
        "text": "Decisione finale: biografia confermata, modifica richiesta all'autore, biografia rimossa o account sospeso. Se viene richiesta una modifica, l'autore ha 30 giorni per correggerla; oltre questo termine la segnalazione risulta in ritardo."
      },
      {
        "kind": "item",
        "text": "L'autore ha il diritto di presentare ricorso entro 14 giorni dalla decisione, una sola volta."
      },
      {
        "kind": "paragraph",
        "text": "Se la segnalazione riguarda contenuti di Livello 1 (Sezione 11), la biografia esce subito dal pubblico e una persona decide il prima possibile se rimuoverla o ripubblicarla."
      },
      {
        "kind": "heading",
        "text": "8. Privacy e Protezione dei Dati"
      },
      {
        "kind": "paragraph",
        "text": "Il sito è ospitato in Svizzera, su Infomaniak. Database, accesso e foto stanno in Svizzera, su Supabase. Durante la beta le email passano da Resend e la voce di Echo, che legge le risposte, le domande e i brani della biografia quando scegli di ascoltarli, è generata nell’Unione europea (Francia). La scrittura dell’assistente resta in Svizzera. Questi passaggi fuori dalla Svizzera sono temporanei e finiscono con la pubblicazione al pubblico della versione 1 finale, quando tutto sarà in Svizzera. Non vendiamo mai i tuoi dati a terzi."
      },
      {
        "kind": "paragraph",
        "text": "Per tutti i dettagli, consulta l’Informativa sulla privacy in questa app."
      },
      {
        "kind": "heading",
        "text": "9. Impostazioni sulla Privacy"
      },
      {
        "kind": "paragraph",
        "text": "Livello"
      },
      {
        "kind": "paragraph",
        "text": "Chi Può Accedere"
      },
      {
        "kind": "heading",
        "text": "Privato"
      },
      {
        "kind": "paragraph",
        "text": "Solo tu"
      },
      {
        "kind": "heading",
        "text": "Semi-privato"
      },
      {
        "kind": "paragraph",
        "text": "Chiunque abbia il link diretto (non indicizzato). Nell’app si chiama «Famiglia»."
      },
      {
        "kind": "heading",
        "text": "Pubblico"
      },
      {
        "kind": "paragraph",
        "text": "Tutti (indicizzato; licenza a scelta dell'autore: Creative Commons BY-NC-SA 4.0 o BY-SA 4.0)"
      },
      {
        "kind": "heading",
        "text": "10. Proprietà Intellettuale"
      },
      {
        "kind": "paragraph",
        "text": "Mantieni la piena proprietà di tutte le biografie che pubblichi. Pubblicando, ci concedi una licenza non esclusiva, gratuita, mondiale e revocabile per ospitare, archiviare e rendere accessibili i contenuti in base alle tue impostazioni. Questa licenza non ci autorizza a modificare i tuoi contenuti o a rivenderli."
      },
      {
        "kind": "paragraph",
        "text": "Le biografie pubbliche sono concesse in licenza a scelta dell'autore: Creative Commons BY-NC-SA 4.0 (attribuzione richiesta, non commerciale, condividi allo stesso modo) — la licenza predefinita — oppure Creative Commons BY-SA 4.0 (attribuzione richiesta, condividi allo stesso modo, anche per usi commerciali). Si può passare da BY-NC-SA a BY-SA in qualsiasi momento; il passaggio inverso non è possibile. I metadati della scheda, non il testo, sono rilasciati separatamente in Creative Commons CC0, per policy di esportazione dell'archivio."
      },
      {
        "kind": "paragraph",
        "text": "Il software è rilasciato sotto licenza AGPL v3.0: github.com/BiographyLibrary/Biography-Library"
      },
      {
        "kind": "paragraph",
        "text": "Ogni biografia riceve un identificativo UM permanente emesso da Biography Library. Vedi la Specifica dell’identificativo UM. L'identificativo non contiene informazioni sulla persona, non viene mai riassegnato a un'altra scheda, e continua a rispondere anche quando il contenuto non è più consultabile al pubblico."
      },
      {
        "kind": "heading",
        "text": "11. Contenuti Proibiti e Sistema di Moderazione"
      },
      {
        "kind": "paragraph",
        "text": "Prima della pubblicazione, tutto il testo pubblico e le foto di ogni biografia sono esaminati da un controllo automatico. Se trova solo dubbi lievi, li mostra all'autore, che può correggere o chiedere una revisione; negli altri casi decide una persona. Non è una revisione umana riga per riga di ogni biografia."
      },
      {
        "kind": "heading",
        "text": "Livello 1 — Rimozione + Ban permanente"
      },
      {
        "kind": "paragraph",
        "text": "Alla prima segnalazione la biografia esce dal pubblico e una persona la controlla. Se la violazione è confermata: rimozione, chiusura permanente dell'account e ban permanente sul nome associato all'account. Contro la rimozione della biografia si può fare ricorso una sola volta, entro 14 giorni. Rientrano nel Livello 1:"
      },
      {
        "kind": "item",
        "text": "Apologia, glorificazione o promozione di genocidio o crimini contro l'umanità"
      },
      {
        "kind": "item",
        "text": "Qualsiasi materiale sessuale che coinvolge minori (CSAM)"
      },
      {
        "kind": "item",
        "text": "Contenuti sessuali non consensuali, inclusi deepfake pornografici di persone reali"
      },
      {
        "kind": "item",
        "text": "Reclutamento, pianificazione, finanziamento o glorificazione di atti terroristici"
      },
      {
        "kind": "item",
        "text": "Incitamento diretto a violenza fisica imminente contro persone o gruppi identificabili"
      },
      {
        "kind": "item",
        "text": "Traffico di esseri umani: istruzioni, promozione o agevolazione"
      },
      {
        "kind": "item",
        "text": "Istruzioni per la creazione di armi di distruzione di massa"
      },
      {
        "kind": "item",
        "text": "Contenuti che promuovono o glorificano il suicidio o l'autolesionismo verso persone vulnerabili"
      },
      {
        "kind": "heading",
        "text": "Livello 2 — Rimozione + Diritto di appello"
      },
      {
        "kind": "paragraph",
        "text": "Rimozione dei contenuti e possibile sospensione dell'account. Diritto di appello entro 14 giorni:"
      },
      {
        "kind": "item",
        "text": "Incitamento all'odio basato su razza, religione, etnia, genere, orientamento sessuale o disabilità"
      },
      {
        "kind": "item",
        "text": "Molestie mirate: doxxing, stalking, minacce personali"
      },
      {
        "kind": "item",
        "text": "Violenza esplicita senza un contesto narrativo o storico giustificabile"
      },
      {
        "kind": "item",
        "text": "Violazione del copyright"
      },
      {
        "kind": "item",
        "text": "Biografie di persone in vita o di persone decedute senza legami familiari"
      },
      {
        "kind": "item",
        "text": "Contenuti falsi o gravemente diffamatori"
      },
      {
        "kind": "heading",
        "text": "Livello 3 — Avviso contestuale (Nessuna rimozione)"
      },
      {
        "kind": "paragraph",
        "text": "Il contenuto rimane pubblicato con un avviso visibile ai lettori:"
      },
      {
        "kind": "item",
        "text": "Opinioni controverse"
      },
      {
        "kind": "item",
        "text": "Narrazioni storiche contestate (con l'opzione di aggiungere un contesto alternativo)"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library protegge il tuo diritto di raccontare la tua verità. Non permettiamo che la libertà di espressione diventi uno strumento di danno fisico o psicologico."
      },
      {
        "kind": "heading",
        "text": "12. Pubblicità e sponsor"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library può mostrare pubblicità e loghi di sponsor sulle pagine istituzionali del sito web e dell'app."
      },
      {
        "kind": "paragraph",
        "text": "Le singole biografie sono e rimarranno sempre completamente prive di qualsiasi pubblicità o logo di sponsor. Questo principio non è negoziabile e non potrà mai essere modificato retroattivamente."
      },
      {
        "kind": "paragraph",
        "text": "Gli sponsor non hanno mai accesso ai dati degli utenti e non possono influenzare la moderazione dei contenuti."
      },
      {
        "kind": "heading",
        "text": "13. Account e Biografia — Distinzione permanente"
      },
      {
        "kind": "paragraph",
        "text": "L'Account è lo strumento operativo personale. Rimane inattivo per tutto il tempo in cui non viene utilizzato — senza conseguenze e senza alcun meccanismo di cancellazione o archiviazione automatica. L'account rimane a disposizione dell'autore a tempo indeterminato."
      },
      {
        "kind": "paragraph",
        "text": "Regola dei 6 mesi. L'account può restare inattivo, ma una biografia mai pubblicata va conclusa entro 6 mesi: dalla sua creazione oppure, per chi aveva già un account, dall'accettazione di questa regola. Ti avvisiamo tre mesi prima, un mese prima e alla scadenza. Allora scegli tu se pubblicarla per tutti, condividerla solo con chi ha il link o prendere altri 6 mesi, una sola volta. Se non scegli, la biografia va in pausa: puoi ancora leggerla e scaricarla, ma per modificarla devi prima scegliere. Non la condividiamo e non la cancelliamo mai al posto tuo. In caso di malattia, lutto o altre difficoltà scrivici: possiamo concedere altro tempo."
      },
      {
        "kind": "paragraph",
        "text": "La Biografia è il contenuto d'archivio permanente. Sopravvive all'account e appartiene alla memoria collettiva dell'umanità."
      },
      {
        "kind": "heading",
        "text": "Dopo la morte dell'autore"
      },
      {
        "kind": "paragraph",
        "text": "L'autobiografia viene congelata all'ultimo capitolo pubblicato. I familiari diretti possono richiedere la gestione dell'account fornendo la documentazione appropriata. Biography Library valuterà la richiesta il prima possibile."
      },
      {
        "kind": "paragraph",
        "text": "Biography Library non cancellerà mai unilateralmente una biografia. La cancellazione può avvenire solo su esplicita richiesta dell'autore, dei familiari aventi diritto o in caso di una violazione confermata della moderazione."
      },
      {
        "kind": "heading",
        "text": "14. Limitazione di responsabilità"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library è fornita “così com'è”. Responsabilità massima: CHF 50 per utente."
      },
      {
        "kind": "paragraph",
        "text": "Non siamo responsabili per i contenuti pubblicati dagli utenti, per danni indiretti o consequenziali, o per la perdita di dati al di fuori del nostro ragionevole controllo."
      },
      {
        "kind": "paragraph",
        "text": "Se Biography Library dovesse chiudere: preavviso di almeno 6 mesi, esportazione dei dati nei formati disponibili più comuni, codice sorgente pubblico (AGPL v3) a disposizione della comunità."
      },
      {
        "kind": "heading",
        "text": "15. Intelligenza Artificiale"
      },
      {
        "kind": "paragraph",
        "text": "Funzionalità IA opzionali. La scrittura è elaborata in Svizzera tramite i sistemi IA di Infomaniak, su modelli open source. La voce di Echo, che legge le risposte, le domande e i brani della biografia quando scegli di ascoltarli, è generata nell’Unione europea (Francia). Puoi non usare la voce. Questo passaggio è temporaneo e finisce con la pubblicazione al pubblico della versione 1 finale."
      },
      {
        "kind": "paragraph",
        "text": "Le tue biografie non vengono mai utilizzate per addestrare modelli IA. Ogni suggerimento riporta il badge “Suggerimento IA” e richiede la tua esplicita approvazione. Puoi disabilitare l'IA in qualsiasi momento."
      },
      {
        "kind": "paragraph",
        "text": "Prima di approvare il PDF finale puoi avviare un controllo finale facoltativo sul testo pronto per la stampa. Non sostituisce lo screening automatico alla pubblicazione e non pubblica da solo la biografia."
      },
      {
        "kind": "paragraph",
        "text": "I sistemi IA con licenza open source OSI possono accedere all'archivio pubblico come fonte di riferimento verificata, con attribuzione obbligatoria. Le biografie private, semi-private e familiari sono inaccessibili a qualsiasi sistema esterno."
      },
      {
        "kind": "heading",
        "text": "16. Modifiche a questi Termini"
      },
      {
        "kind": "paragraph",
        "text": "Ti invieremo un avviso a ogni modifica sostanziale delle caratteristiche dell’app o di questi Termini. Accettazione esplicita richiesta per modifiche sostanziali a questi Termini."
      },
      {
        "kind": "paragraph",
        "text": "Irretroattività: non modificheremo mai questi Termini per ridurre le tutele già concesse agli utenti."
      },
      {
        "kind": "paragraph",
        "text": "Cronologia delle versioni: v2.1 — 27 dicembre 2026 — Nessuna segnalazione rimuove da sola una biografia: decide una persona, e contro ogni rimozione si può fare ricorso. Tolto il livello «Solo Famiglia», che nell’app non esiste. v1.2 — 29 settembre 2026 — Foto, controllo automatico, identificativo UM, licenze, corsie di segnalazione, fornitori e cookie allineati al prodotto. v1.1 — 28 settembre 2026 — Durante la beta alcuni pezzi stanno ancora fuori dalla Svizzera, in modo temporaneo, e tornano in Svizzera con la pubblicazione al pubblico della versione 1 finale. v1.0 — 25 settembre 2026 — piattaforma in linea, primi 30 giorni, cookie dell’app"
      },
      {
        "kind": "heading",
        "text": "17. Open Source e Identificativo permanente"
      },
      {
        "kind": "paragraph",
        "text": "Completamente open source sotto licenza AGPL v3.0: github.com/BiographyLibrary/Biography-Library"
      },
      {
        "kind": "paragraph",
        "text": "L'identificativo permanente UM è rilasciato esclusivamente dall'Associazione Biography Library, secondo la specifica pubblica descritta alla Sezione 10; nessun altro soggetto è autorizzato a emetterlo."
      },
      {
        "kind": "heading",
        "text": "18. Legge applicabile e Foro competente"
      },
      {
        "kind": "paragraph",
        "text": "Si applica il diritto svizzero: Codice Civile (CC), Codice delle Obbligazioni (CO), nLPD, Codice Penale (CP). Foro competente: Tribunali di Lugano, Ticino, Svizzera. Gli utenti dell'UE mantengono il diritto di avviare procedimenti dinanzi ai tribunali del proprio paese di residenza."
      },
      {
        "kind": "paragraph",
        "text": "Prima di avviare qualsiasi procedimento legale, ti preghiamo di contattarci all'indirizzo support@biographylibrary.org."
      },
      {
        "kind": "heading",
        "text": "19. Contatti"
      },
      {
        "kind": "paragraph",
        "text": "Associazione Biography Library — Lugano, Ticino, Svizzera"
      },
      {
        "kind": "item",
        "text": "Email: support@biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Tempo di risposta: il prima possibile e in ogni caso entro 30 giorni"
      },
      {
        "kind": "item",
        "text": "Sito web: biographylibrary.org"
      },
      {
        "kind": "paragraph",
        "text": "Versione: 1.2 | 29 settembre 2026 | La versione italiana è la versione legalmente vincolante."
      },
      {
        "kind": "paragraph",
        "text": "Biography Library è un archivio non-profit e open-source della memoria umana."
      },
      {
        "kind": "paragraph",
        "text": "Navigazione"
      },
      {
        "kind": "paragraph",
        "text": "Note legali"
      },
      {
        "kind": "paragraph",
        "text": "© 2026 Biography Library — Associazione svizzera senza scopo di lucro · Software: AGPL v3.0 · Contenuti pubblici: CC BY-NC-SA 4.0"
      }
    ],
    "en": [
      {
        "kind": "title",
        "text": "Terms of Service"
      },
      {
        "kind": "version",
        "text": "Version 2.1 – 27 December 2026"
      },
      {
        "kind": "paragraph",
        "text": "By using Biography Library, you agree to these Terms of Service. Please read them carefully."
      },
      {
        "kind": "heading",
        "text": "1. Who Can Use Biography Library"
      },
      {
        "kind": "paragraph",
        "text": "You must be at least 18 years old to use Biography Library."
      },
      {
        "kind": "paragraph",
        "text": "By creating an account, you confirm that all information you provide is accurate and truthful, that you will comply with these Terms and all applicable laws, and that you will respect the rights of all other persons."
      },
      {
        "kind": "paragraph",
        "text": "Signing up places your account on a waiting list: access to write your biography is granted by the Association."
      },
      {
        "kind": "heading",
        "text": "2. What You Can Publish"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library allows two types of biographies only."
      },
      {
        "kind": "heading",
        "text": "Your Own Autobiography"
      },
      {
        "kind": "paragraph",
        "text": "You can write and publish the story of your own life with full freedom, within legal limits. By publishing your autobiography, you declare under your civil and criminal responsibility that you are the person you claim to be, that the information provided is truthful, that you are at least 18 years old, and that you accept publication under the privacy level you choose."
      },
      {
        "kind": "heading",
        "text": "Biographies of Deceased Persons"
      },
      {
        "kind": "paragraph",
        "text": "You can write and publish the biography of a deceased direct family member. This right is reserved exclusively for direct family members."
      },
      {
        "kind": "paragraph",
        "text": "By publishing a biography of a deceased person, you declare under your civil and criminal responsibility that you are a direct family member of the person, that the person is genuinely deceased, that the information is truthful or clearly indicated as your personal interpretation, that you respect the rights of living persons mentioned, and that you understand proof of death may be requested."
      },
      {
        "kind": "paragraph",
        "text": "Multiple perspectives: more than one family member may write separate biographies of the same deceased person, each with their own authorship, all linked on the deceased person’s personal page."
      },
      {
        "kind": "heading",
        "text": "What Is Prohibited"
      },
      {
        "kind": "item",
        "text": "❌ Biographies of living persons other than yourself"
      },
      {
        "kind": "item",
        "text": "❌ Biographies of minors under 18 (even if deceased)"
      },
      {
        "kind": "item",
        "text": "❌ Biographies of deceased persons without a direct family connection"
      },
      {
        "kind": "item",
        "text": "❌ Biographies of persons whose death you cannot prove if requested"
      },
      {
        "kind": "paragraph",
        "text": "Violations result in immediate account termination and may lead to legal action."
      },
      {
        "kind": "heading",
        "text": "3. Your Responsibilities as an Author"
      },
      {
        "kind": "paragraph",
        "text": "You are solely responsible for the accuracy of all published information, respect for the privacy of living third parties, compliance with Swiss law and the laws of your country of residence, and any damages caused by unlawful or defamatory content."
      },
      {
        "kind": "paragraph",
        "text": "Biography Library is a technical service provider. Before publication every biography goes through an automatic check. That check does not replace your responsibility: you remain responsible for what you publish."
      },
      {
        "kind": "heading",
        "text": "Protection of Living Third Parties"
      },
      {
        "kind": "paragraph",
        "text": "You may NOT include without explicit written consent:"
      },
      {
        "kind": "item",
        "text": "Health or medical data of others"
      },
      {
        "kind": "item",
        "text": "Sexual orientation of others"
      },
      {
        "kind": "item",
        "text": "Political or religious opinions of others"
      },
      {
        "kind": "item",
        "text": "Legal or criminal proceedings involving others"
      },
      {
        "kind": "item",
        "text": "Economic or financial information of others"
      },
      {
        "kind": "item",
        "text": "Identifiable photographs of living persons"
      },
      {
        "kind": "item",
        "text": "False or defamatory statements about living or deceased persons"
      },
      {
        "kind": "paragraph",
        "text": "Permitted without consent: general mentions (name and relationship), well-known public events, information for which you have obtained explicit written consent."
      },
      {
        "kind": "paragraph",
        "text": "Living persons mentioned have the right to request removal of sensitive information concerning them."
      },
      {
        "kind": "heading",
        "text": "4. Content and Service Limits"
      },
      {
        "kind": "heading",
        "text": "Text"
      },
      {
        "kind": "paragraph",
        "text": "No character limit. Your story has no limits."
      },
      {
        "kind": "heading",
        "text": "Images"
      },
      {
        "kind": "paragraph",
        "text": "Each biography may include up to 15 gallery photos, plus a cover. Each upload is at most 20 megabytes before processing. Video is not accepted. There is no paid plan: the archive stays free."
      },
      {
        "kind": "heading",
        "text": "AI Usage"
      },
      {
        "kind": "paragraph",
        "text": "Fair-use limits for optional AI writing tools are 40 requests per UTC day and 200 per UTC week (Monday–Sunday), unless staff settings say otherwise. There is no separate monthly cap in the product."
      },
      {
        "kind": "heading",
        "text": "5. The single sheet and the chapters"
      },
      {
        "kind": "paragraph",
        "text": "You write on one sheet. Chapters are not fixed sections: they are the titles you mark in the text."
      },
      {
        "kind": "heading",
        "text": "How It Works"
      },
      {
        "kind": "paragraph",
        "text": "After the first publication, a new chapter may be added after at least 365 days. You are not required to do this every year. The only rule is that at least 365 days have passed since the last published chapter."
      },
      {
        "kind": "heading",
        "text": "Immutability"
      },
      {
        "kind": "paragraph",
        "text": "A published chapter is not rewritten. The only exception is a change requested by a reviewer, to protect a person who is named. In that case the platform asks you to correct the passage."
      },
      {
        "kind": "heading",
        "text": "After the Author’s Death"
      },
      {
        "kind": "paragraph",
        "text": "The autobiography is frozen at the last published chapter. No one may add anything to the author’s original voice. Direct family members may honour the author’s memory by writing a separate, independent biography, linked to the original autobiography on the deceased person’s personal page."
      },
      {
        "kind": "heading",
        "text": "6. Biographies of Deceased Persons — Special Rules"
      },
      {
        "kind": "heading",
        "text": "The 30-Day Temporary Period"
      },
      {
        "kind": "paragraph",
        "text": "When a family member publishes a biography of a deceased person, it stays public in the catalogue, marked “In the first 30 days”. That mark is not a separate status. Anyone mentioned — or their direct family members — may file a report. The author may notify cited persons but is not required to do so. The “Report” button stays available after the 30 days as well."
      },
      {
        "kind": "paragraph",
        "text": "When the 30 days end, the mark disappears and the biography stays published. A report remains possible afterwards. If the biography is published again after a requested revision, the 30 days start again."
      },
      {
        "kind": "heading",
        "text": "Legal Declarations and Proof of Death"
      },
      {
        "kind": "paragraph",
        "text": "False declarations regarding a person’s death are prosecutable under Swiss Criminal Code Art. 179decies. If a biography is reported, we may request a death certificate. Failure to provide adequate proof will result in removal and possible account suspension."
      },
      {
        "kind": "heading",
        "text": "7. Reporting System"
      },
      {
        "kind": "paragraph",
        "text": "Every biography includes a “Report” button. Grounds: person is still alive, right to be forgotten, biography contains my sensitive data without consent, false or defamatory content, copyright violation, illegal content, other."
      },
      {
        "kind": "heading",
        "text": "Handling Process"
      },
      {
        "kind": "item",
        "text": "Report received: the author is notified."
      },
      {
        "kind": "item",
        "text": "Immediate lane — person still alive or illegal content: the entry comes off the public catalogue right away; the author has 14 days to submit a death certificate or an equivalent document."
      },
      {
        "kind": "item",
        "text": "Ordinary lane — right to be forgotten, sensitive data, defamation, copyright, or other grounds: the entry stays public until the reviewer decides."
      },
      {
        "kind": "item",
        "text": "The reviewer receives reminders at 7, 21 and 28 days and decides within 30 days of the report."
      },
      {
        "kind": "item",
        "text": "Final decision: biography confirmed, a change requested from the author, biography removed, or account suspended. If a change is requested, the author has 30 days to correct it; after that the report is overdue."
      },
      {
        "kind": "item",
        "text": "The author has the right to appeal within 14 days of the decision, once only."
      },
      {
        "kind": "paragraph",
        "text": "If the report concerns Level 1 content (Section 11), the biography leaves public view at once and a person decides as soon as possible whether to remove it or publish it again."
      },
      {
        "kind": "heading",
        "text": "8. Privacy and Data Protection"
      },
      {
        "kind": "paragraph",
        "text": "The site is hosted in Switzerland, on Infomaniak. The database, sign-in and photos are in Switzerland, on Supabase. During the beta, email goes through Resend, and Echo’s voice, which reads the replies, the questions and the passages of the biography when you choose to hear them, is generated in the European Union (France). The assistant’s writing stays in Switzerland. These steps outside Switzerland are temporary. They end when version 1 is published to the public, when everything will be in Switzerland. We never sell your data to third parties."
      },
      {
        "kind": "paragraph",
        "text": "For full details, see the Privacy Policy in this app."
      },
      {
        "kind": "heading",
        "text": "9. Privacy Settings"
      },
      {
        "kind": "paragraph",
        "text": "Level"
      },
      {
        "kind": "paragraph",
        "text": "Who Can Access"
      },
      {
        "kind": "heading",
        "text": "Private"
      },
      {
        "kind": "paragraph",
        "text": "You only"
      },
      {
        "kind": "heading",
        "text": "Semi-private"
      },
      {
        "kind": "paragraph",
        "text": "Anyone with the direct link (not indexed). In the app it is called “Family”."
      },
      {
        "kind": "heading",
        "text": "Public"
      },
      {
        "kind": "paragraph",
        "text": "Everyone (indexed; licence chosen by the author: Creative Commons BY-NC-SA 4.0 or BY-SA 4.0)"
      },
      {
        "kind": "heading",
        "text": "10. Intellectual Property"
      },
      {
        "kind": "paragraph",
        "text": "You retain full ownership of all biographies you publish. By publishing, you grant us a non-exclusive, royalty-free, worldwide and revocable licence to host, store and make content accessible according to your settings. This licence does not authorise us to modify your content or to resell it."
      },
      {
        "kind": "paragraph",
        "text": "Public biographies are licensed at the author's choice: Creative Commons BY-NC-SA 4.0 (attribution required, non-commercial, share-alike) — the default licence — or Creative Commons BY-SA 4.0 (attribution required, share-alike, commercial use allowed). Switching from BY-NC-SA to BY-SA is possible at any time; the reverse switch is not. The entry's metadata, not the text, is released separately under Creative Commons CC0, under the archive's export policy."
      },
      {
        "kind": "paragraph",
        "text": "Software is released under AGPL v3.0: github.com/BiographyLibrary/Biography-Library"
      },
      {
        "kind": "paragraph",
        "text": "Each biography receives one permanent UM identifier issued by Biography Library. See the UM Identifier Specification. The identifier contains no information about the person, is never reassigned to another entry, and keeps responding even when the content is no longer publicly viewable."
      },
      {
        "kind": "heading",
        "text": "11. Prohibited Content and Moderation System"
      },
      {
        "kind": "paragraph",
        "text": "Before publication, every biography’s whole public text and its photos are examined by an automated check. If it finds only minor doubts, it shows them to the author, who can make changes or ask for a review; in all other cases a person decides. This is not a human line-by-line review of every biography."
      },
      {
        "kind": "heading",
        "text": "Level 1 — Removal + Permanent Ban"
      },
      {
        "kind": "paragraph",
        "text": "At the first report the biography leaves public view and a person checks it. If the violation is confirmed: removal, permanent account closure, and permanent ban on the name associated with the account. The removal of the biography can be appealed once, within 14 days. Level 1 covers:"
      },
      {
        "kind": "item",
        "text": "Apology, glorification or promotion of genocide or crimes against humanity"
      },
      {
        "kind": "item",
        "text": "Any sexual material involving minors (CSAM)"
      },
      {
        "kind": "item",
        "text": "Non-consensual sexual content, including pornographic deepfakes of real persons"
      },
      {
        "kind": "item",
        "text": "Recruitment, planning, financing or glorification of terrorist acts"
      },
      {
        "kind": "item",
        "text": "Direct incitement to imminent physical violence against identifiable persons or groups"
      },
      {
        "kind": "item",
        "text": "Human trafficking: instructions, promotion or facilitation"
      },
      {
        "kind": "item",
        "text": "Instructions for the creation of weapons of mass destruction"
      },
      {
        "kind": "item",
        "text": "Content promoting or glorifying suicide or self-harm toward vulnerable persons"
      },
      {
        "kind": "heading",
        "text": "Level 2 — Removal + Right of Appeal"
      },
      {
        "kind": "paragraph",
        "text": "Content removal and possible account suspension. Right of appeal within 14 days:"
      },
      {
        "kind": "item",
        "text": "Hate speech based on race, religion, ethnicity, gender, sexual orientation or disability"
      },
      {
        "kind": "item",
        "text": "Targeted harassment: doxxing, stalking, personal threats"
      },
      {
        "kind": "item",
        "text": "Graphic violence without justifiable narrative or historical context"
      },
      {
        "kind": "item",
        "text": "Copyright infringement"
      },
      {
        "kind": "item",
        "text": "Biographies of living persons or of deceased persons without family connection"
      },
      {
        "kind": "item",
        "text": "False or seriously defamatory content"
      },
      {
        "kind": "heading",
        "text": "Level 3 — Contextual Notice (No Removal)"
      },
      {
        "kind": "paragraph",
        "text": "Content remains published with a visible notice to readers:"
      },
      {
        "kind": "item",
        "text": "Controversial opinions"
      },
      {
        "kind": "item",
        "text": "Contested historical narratives (with the option to add alternative context)"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library protects your right to tell your truth. We do not allow freedom of expression to become a tool of physical or psychological harm."
      },
      {
        "kind": "heading",
        "text": "12. Advertising and Sponsors"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library may display advertising and sponsor logos on the institutional pages of the website and app."
      },
      {
        "kind": "paragraph",
        "text": "Individual biographies are and will always remain completely free of any advertising or sponsor logos. This principle is non-negotiable and may never be retroactively amended."
      },
      {
        "kind": "paragraph",
        "text": "Sponsors never have access to user data and cannot influence content moderation."
      },
      {
        "kind": "heading",
        "text": "13. Account and Biography — Permanent Distinction"
      },
      {
        "kind": "paragraph",
        "text": "The Account is the personal operational tool. It remains dormant for as long as it is not used — with no consequences and no automatic deletion or archiving mechanism. The account remains available to the author indefinitely."
      },
      {
        "kind": "paragraph",
        "text": "The 6-month rule. The account can stay unused, but a biography that has never been published should be finished within 6 months: from its creation or, for people who already had an account, from their acceptance of this rule. We notify you three months before, one month before and when the time is up. You then choose whether to publish it for everyone, share it only with people who have the link, or take 6 more months, once. If you do not choose, the biography is paused: you can still read and download it, but you need to choose before editing it. We never share or delete it for you. In case of illness, bereavement or other difficulties, write to us: we can give you more time."
      },
      {
        "kind": "paragraph",
        "text": "The Biography is the permanent archival content. It outlives the account and belongs to the collective memory of humanity."
      },
      {
        "kind": "heading",
        "text": "After the Author’s Death"
      },
      {
        "kind": "paragraph",
        "text": "The autobiography is frozen at the last published chapter. Direct family members may request account management by providing appropriate documentation. Biography Library will assess the request as soon as possible."
      },
      {
        "kind": "paragraph",
        "text": "Biography Library will never unilaterally delete a biography. Deletion can only occur upon explicit request by the author, entitled family members, or in the event of a confirmed moderation violation."
      },
      {
        "kind": "heading",
        "text": "14. Limitation of Liability"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library is provided “as is”. Maximum liability: CHF 50 per user."
      },
      {
        "kind": "paragraph",
        "text": "We are not liable for content published by users, indirect or consequential damages, or data loss beyond our reasonable control."
      },
      {
        "kind": "paragraph",
        "text": "If Biography Library must close: at least 6 months’ notice, data export in the most common available formats, public source code (AGPL v3) available to the community."
      },
      {
        "kind": "heading",
        "text": "15. Artificial Intelligence"
      },
      {
        "kind": "paragraph",
        "text": "Optional AI features. Writing stays in Switzerland via Infomaniak, on open source models. Echo’s voice, which reads the replies, the questions and the passages of the biography when you choose to hear them, is generated in the European Union (France). You can leave the voice off. This step is temporary and ends when version 1 is published to the public."
      },
      {
        "kind": "paragraph",
        "text": "Your biographies are never used to train AI models. Every suggestion carries the “AI Suggestion” badge and requires your explicit approval. You may disable AI at any time."
      },
      {
        "kind": "paragraph",
        "text": "Before you approve the final PDF, you can run an optional final check that reviews the print-ready text. It does not replace the automated screening at publication and does not by itself publish the biography."
      },
      {
        "kind": "paragraph",
        "text": "AI systems under an OSI open source licence may access the public archive as a verified reference source, with mandatory attribution. Private, semi-private and family biographies are inaccessible to any external system."
      },
      {
        "kind": "heading",
        "text": "16. Changes to These Terms"
      },
      {
        "kind": "paragraph",
        "text": "We will send you a notice whenever there is a material change to the app’s features or to these Terms. Explicit acceptance required for material changes to these Terms."
      },
      {
        "kind": "paragraph",
        "text": "Non-retroactivity: we will never amend these Terms to reduce protections already granted to users."
      },
      {
        "kind": "paragraph",
        "text": "Version history: v2.1 — 27 December 2026 — No report removes a biography on its own: a person decides, and every removal can be appealed. Removed the “Family Only” level, which does not exist in the app. v1.2 — 29 September 2026 — Photos, automatic check, UM identifier, licences, report lanes, providers and cookies aligned with the product. v1.1 — 28 September 2026 — During the beta some parts are still outside Switzerland, temporarily, and move to Switzerland when version 1 is published to the public. v1.0 — 25 September 2026 — platform online, first 30 days, app cookies"
      },
      {
        "kind": "heading",
        "text": "17. Open Source and Permanent Identifier"
      },
      {
        "kind": "paragraph",
        "text": "Fully open source under AGPL v3.0: github.com/BiographyLibrary/Biography-Library"
      },
      {
        "kind": "paragraph",
        "text": "The permanent UM identifier is issued exclusively by the Biography Library Association, under the public specification described in Section 10; no other party is authorised to issue it."
      },
      {
        "kind": "heading",
        "text": "18. Governing Law and Jurisdiction"
      },
      {
        "kind": "paragraph",
        "text": "Swiss law applies: Civil Code (CC), Code of Obligations (CO), nFADP, Criminal Code (SCC). Jurisdiction: Courts of Lugano, Ticino, Switzerland. EU users retain the right to bring proceedings before the courts of their country of residence."
      },
      {
        "kind": "paragraph",
        "text": "Before initiating any legal proceedings, please contact us at support@biographylibrary.org."
      },
      {
        "kind": "heading",
        "text": "19. Contact"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library Association — Lugano, Ticino, Switzerland"
      },
      {
        "kind": "item",
        "text": "Email: support@biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Response time: as soon as possible and in any case within 30 days"
      },
      {
        "kind": "item",
        "text": "Website: biographylibrary.org"
      },
      {
        "kind": "paragraph",
        "text": "Version: 1.2 | 29 September 2026 | The Italian version is the legally binding version."
      },
      {
        "kind": "paragraph",
        "text": "Biography Library is a non-profit, open-source archive of human memory."
      },
      {
        "kind": "paragraph",
        "text": "Navigation"
      },
      {
        "kind": "heading",
        "text": "Legal"
      },
      {
        "kind": "paragraph",
        "text": "© 2026 Biography Library — Swiss non-profit association · Software: AGPL v3.0 · Public content: CC BY-NC-SA 4.0"
      }
    ],
    "fr": [
      {
        "kind": "title",
        "text": "Conditions d'utilisation"
      },
      {
        "kind": "version",
        "text": "Version 2.1 – 27 décembre 2026"
      },
      {
        "kind": "paragraph",
        "text": "En utilisant Biography Library, vous acceptez ces Conditions d'utilisation. Veuillez les lire attentivement."
      },
      {
        "kind": "heading",
        "text": "1. Qui peut utiliser Biography Library"
      },
      {
        "kind": "paragraph",
        "text": "Vous devez avoir au moins 18 ans pour utiliser Biography Library."
      },
      {
        "kind": "paragraph",
        "text": "En créant un compte, vous confirmez que toutes les informations que vous fournissez sont exactes et véridiques, que vous respecterez ces Conditions ainsi que toutes les lois applicables, et que vous respecterez les droits de toutes les autres personnes."
      },
      {
        "kind": "paragraph",
        "text": "L'inscription place votre compte sur liste d'attente : l'accès pour écrire votre biographie est accordé par l'Association."
      },
      {
        "kind": "heading",
        "text": "2. Ce que vous pouvez publier"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library autorise uniquement deux types de biographies."
      },
      {
        "kind": "heading",
        "text": "Votre propre autobiographie"
      },
      {
        "kind": "paragraph",
        "text": "Vous pouvez écrire et publier l'histoire de votre propre vie en toute liberté, dans les limites de la loi. En publiant votre autobiographie, vous déclarez sous votre responsabilité civile et pénale que vous êtes la personne que vous prétendez être, que les informations fournies sont véridiques, que vous avez au moins 18 ans et que vous acceptez la publication selon le niveau de confidentialité que vous choisissez."
      },
      {
        "kind": "heading",
        "text": "Biographies de personnes décédées"
      },
      {
        "kind": "paragraph",
        "text": "Vous pouvez écrire et publier la biographie d'un membre direct de votre famille décédé. Ce droit est exclusivement réservé aux membres directs de la famille."
      },
      {
        "kind": "paragraph",
        "text": "En publiant la biographie d'une personne décédée, vous déclarez sous votre responsabilité civile et pénale que vous êtes un membre direct de la famille de cette personne, que la personne est réellement décédée, que les informations sont véridiques ou clairement indiquées comme étant votre interprétation personnelle, que vous respectez les droits des personnes vivantes mentionnées, et que vous comprenez qu'une preuve de décès peut être demandée."
      },
      {
        "kind": "paragraph",
        "text": "Perspectives multiples : plusieurs membres de la famille peuvent écrire des biographies distinctes de la même personne décédée, chacune avec son propre auteur, toutes liées sur la page personnelle de la personne décédée."
      },
      {
        "kind": "heading",
        "text": "Ce qui est interdit"
      },
      {
        "kind": "item",
        "text": "❌ Biographies de personnes vivantes autres que vous-même"
      },
      {
        "kind": "item",
        "text": "❌ Biographies de mineurs de moins de 18 ans (même s'ils sont décédés)"
      },
      {
        "kind": "item",
        "text": "❌ Biographies de personnes décédées sans lien de parenté direct"
      },
      {
        "kind": "item",
        "text": "❌ Biographies de personnes dont vous ne pouvez pas prouver le décès sur demande"
      },
      {
        "kind": "paragraph",
        "text": "Les violations entraînent la résiliation immédiate du compte et peuvent donner lieu à des poursuites judiciaires."
      },
      {
        "kind": "heading",
        "text": "3. Vos responsabilités en tant qu'auteur"
      },
      {
        "kind": "paragraph",
        "text": "Vous êtes seul responsable de l'exactitude de toutes les informations publiées, du respect de la vie privée des tiers vivants, de la conformité avec le droit suisse et les lois de votre pays de résidence, ainsi que de tout dommage causé par un contenu illégal ou diffamatoire."
      },
      {
        "kind": "paragraph",
        "text": "Biography Library est un prestataire de services techniques. Avant la publication, chaque biographie passe un contrôle automatique. Ce contrôle ne remplace pas votre responsabilité : vous restez responsable de ce que vous publiez."
      },
      {
        "kind": "heading",
        "text": "Protection des tiers vivants"
      },
      {
        "kind": "paragraph",
        "text": "Vous ne pouvez PAS inclure sans consentement écrit explicite :"
      },
      {
        "kind": "item",
        "text": "Les données de santé ou médicales d'autrui"
      },
      {
        "kind": "item",
        "text": "L'orientation sexuelle d'autrui"
      },
      {
        "kind": "item",
        "text": "Les opinions politiques ou religieuses d'autrui"
      },
      {
        "kind": "item",
        "text": "Les procédures judiciaires ou pénales impliquant autrui"
      },
      {
        "kind": "item",
        "text": "Les informations économiques ou financières d'autrui"
      },
      {
        "kind": "item",
        "text": "Des photographies identifiables de personnes vivantes"
      },
      {
        "kind": "item",
        "text": "Des déclarations fausses ou diffamatoires concernant des personnes vivantes ou décédées"
      },
      {
        "kind": "paragraph",
        "text": "Autorisé sans consentement : mentions générales (nom et lien de parenté), événements publics notoires, informations pour lesquelles vous avez obtenu un consentement écrit explicite."
      },
      {
        "kind": "paragraph",
        "text": "Les personnes vivantes mentionnées ont le droit de demander la suppression des informations sensibles les concernant."
      },
      {
        "kind": "heading",
        "text": "4. Limites de contenu et de service"
      },
      {
        "kind": "heading",
        "text": "Texte"
      },
      {
        "kind": "paragraph",
        "text": "Aucune limite de caractères. Votre histoire n'a pas de limites."
      },
      {
        "kind": "heading",
        "text": "Images"
      },
      {
        "kind": "paragraph",
        "text": "Chaque biographie peut inclure jusqu’à 15 photos de galerie, plus une couverture. Chaque fichier téléversé ne dépasse pas 20 mégaoctets avant traitement. La vidéo n’est pas acceptée. Il n’existe pas d’offre payante : l’archive reste gratuite."
      },
      {
        "kind": "heading",
        "text": "Utilisation de l'IA"
      },
      {
        "kind": "paragraph",
        "text": "Les limites d’utilisation équitable des outils d’écriture IA facultatifs sont de 40 requêtes par jour UTC et de 200 par semaine UTC (du lundi au dimanche), sauf réglage contraire de l’équipe. Il n’existe pas de plafond mensuel distinct dans le produit."
      },
      {
        "kind": "heading",
        "text": "5. La page unique et les chapitres"
      },
      {
        "kind": "paragraph",
        "text": "Vous écrivez sur une seule page. Les chapitres ne sont pas des sections fixes : ce sont les titres que vous marquez dans le texte."
      },
      {
        "kind": "heading",
        "text": "Comment ça marche"
      },
      {
        "kind": "paragraph",
        "text": "Après la première publication, un nouveau chapitre peut être ajouté après au moins 365 jours. Vous n’êtes pas obligé de le faire chaque année. La seule règle est qu’au moins 365 jours se soient écoulés depuis le dernier chapitre publié."
      },
      {
        "kind": "heading",
        "text": "Immuabilité"
      },
      {
        "kind": "paragraph",
        "text": "Un chapitre publié ne se réécrit pas. La seule exception est la modification demandée par un relecteur, pour protéger une personne citée. Dans ce cas la plateforme vous demande de corriger le passage."
      },
      {
        "kind": "heading",
        "text": "Après le décès de l'auteur"
      },
      {
        "kind": "paragraph",
        "text": "L'autobiographie est figée au dernier chapitre publié. Personne ne peut rien ajouter à la voix originale de l'auteur. Les membres directs de la famille peuvent honorer la mémoire de l'auteur en écrivant une biographie séparée et indépendante, liée à l'autobiographie originale sur la page personnelle de la personne décédée."
      },
      {
        "kind": "heading",
        "text": "6. Biographies de personnes décédées — Règles spéciales"
      },
      {
        "kind": "heading",
        "text": "La période temporaire de 30 jours"
      },
      {
        "kind": "paragraph",
        "text": "Lorsqu'un membre de la famille publie la biographie d'une personne décédée, elle reste publique dans le catalogue, avec la mention « Dans les 30 premiers jours ». Ce n'est pas un statut à part. Toute personne mentionnée — ou les membres directs de sa famille — peut déposer un signalement. L'auteur peut informer les personnes citées mais n'est pas tenu de le faire. Le bouton « Signaler » reste accessible aussi après les 30 jours."
      },
      {
        "kind": "paragraph",
        "text": "À la fin des 30 jours, la mention disparaît et la biographie reste publiée. Un signalement reste possible ensuite. Si la biographie est publiée de nouveau après une révision demandée, les 30 jours recommencent."
      },
      {
        "kind": "heading",
        "text": "Déclarations légales et preuve de décès"
      },
      {
        "kind": "paragraph",
        "text": "Les fausses déclarations concernant le décès d'une personne sont passibles de poursuites en vertu de l'art. 179decies du Code pénal suisse. Si une biographie est signalée, nous pouvons demander un certificat de décès. Le défaut de fournir une preuve adéquate entraînera la suppression et une éventuelle suspension du compte."
      },
      {
        "kind": "heading",
        "text": "7. Système de signalement"
      },
      {
        "kind": "paragraph",
        "text": "Chaque biographie comprend un bouton “ Signaler ”. Motifs : la personne est toujours en vie, droit à l'oubli, la biographie contient mes données sensibles sans consentement, contenu faux ou diffamatoire, violation des droits d'auteur, contenu illégal, autre."
      },
      {
        "kind": "heading",
        "text": "Processus de traitement"
      },
      {
        "kind": "item",
        "text": "Signalement reçu : l'auteur est averti."
      },
      {
        "kind": "item",
        "text": "Voie immédiate — personne toujours en vie ou contenu illégal : la fiche sort aussitôt du catalogue public ; l'auteur dispose de 14 jours pour envoyer un certificat de décès ou un document équivalent."
      },
      {
        "kind": "item",
        "text": "Voie ordinaire — droit à l'oubli, données sensibles, diffamation, droits d'auteur ou autre motif : la fiche reste publique jusqu'à la décision du relecteur."
      },
      {
        "kind": "item",
        "text": "Le relecteur reçoit des rappels à 7, 21 et 28 jours et décide dans un délai de 30 jours après le signalement."
      },
      {
        "kind": "item",
        "text": "Décision finale : biographie confirmée, modification demandée à l'auteur, biographie supprimée ou compte suspendu. Si une modification est demandée, l'auteur dispose de 30 jours pour la corriger ; passé ce délai, le signalement est en retard."
      },
      {
        "kind": "item",
        "text": "L'auteur a le droit de faire appel dans les 14 jours suivant la décision, une seule fois."
      },
      {
        "kind": "paragraph",
        "text": "Si le signalement concerne un contenu de Niveau 1 (Section 11), la biographie n’est plus publique immédiatement et une personne décide dès que possible de la retirer ou de la republier."
      },
      {
        "kind": "heading",
        "text": "8. Confidentialité et protection des données"
      },
      {
        "kind": "paragraph",
        "text": "Le site est hébergé en Suisse, chez Infomaniak. La base de données, l’accès et les photos sont en Suisse, sur Supabase. Pendant la bêta, les e-mails passent par Resend et la voix d’Echo, qui lit les réponses, les questions et les passages de la biographie quand vous choisissez de les écouter, est produite dans l’Union européenne (France). L’écriture de l’assistant reste en Suisse. Ces passages hors de Suisse sont temporaires. Ils prennent fin à la publication au public de la version 1 finale, quand tout sera en Suisse. Nous ne vendons jamais vos données à des tiers."
      },
      {
        "kind": "paragraph",
        "text": "Pour plus de détails, consultez la Politique de confidentialité dans cette app."
      },
      {
        "kind": "heading",
        "text": "9. Paramètres de confidentialité"
      },
      {
        "kind": "paragraph",
        "text": "Niveau"
      },
      {
        "kind": "paragraph",
        "text": "Qui peut y accéder"
      },
      {
        "kind": "heading",
        "text": "Privé"
      },
      {
        "kind": "paragraph",
        "text": "Vous uniquement"
      },
      {
        "kind": "heading",
        "text": "Semi-privé"
      },
      {
        "kind": "paragraph",
        "text": "Toute personne disposant du lien direct (non indexé). Dans l’application, ce niveau s’appelle « Famille »."
      },
      {
        "kind": "heading",
        "text": "Public"
      },
      {
        "kind": "paragraph",
        "text": "Tout le monde (indexé ; licence au choix de l'auteur : Creative Commons BY-NC-SA 4.0 ou BY-SA 4.0)"
      },
      {
        "kind": "heading",
        "text": "10. Propriété intellectuelle"
      },
      {
        "kind": "paragraph",
        "text": "Vous conservez l'entière propriété de toutes les biographies que vous publiez. En publiant, vous nous accordez une licence non exclusive, libre de droits, mondiale et révocable pour héberger, stocker et rendre le contenu accessible selon vos paramètres. Cette licence ne nous autorise pas à modifier votre contenu ni à le revendre."
      },
      {
        "kind": "paragraph",
        "text": "Les biographies publiques sont sous licence au choix de l'auteur : Creative Commons BY-NC-SA 4.0 (attribution requise, pas d'utilisation commerciale, partage dans les mêmes conditions) — la licence par défaut — ou Creative Commons BY-SA 4.0 (attribution requise, partage dans les mêmes conditions, utilisation commerciale autorisée). Le passage de BY-NC-SA à BY-SA est possible à tout moment ; l'inverse ne l'est pas. Les métadonnées de la fiche, et non le texte, sont publiées séparément sous Creative Commons CC0, selon la politique d'exportation de l'archive."
      },
      {
        "kind": "paragraph",
        "text": "Le logiciel est publié sous AGPL v3.0 : github.com/BiographyLibrary/Biography-Library"
      },
      {
        "kind": "paragraph",
        "text": "Chaque biographie reçoit un identifiant UM permanent délivré par Biography Library. Voir la Spécification de l'identifiant UM. L'identifiant ne contient aucune information sur la personne, n'est jamais réattribué à une autre fiche, et continue de répondre même lorsque le contenu n'est plus consultable par le public."
      },
      {
        "kind": "heading",
        "text": "11. Contenu interdit et système de modération"
      },
      {
        "kind": "paragraph",
        "text": "Avant la publication, l’ensemble du texte public et les photos de chaque biographie sont examinés par un contrôle automatisé. S’il ne trouve que des doutes légers, il les montre à l’auteur, qui peut corriger ou demander une révision ; dans les autres cas, une personne décide. Il ne s’agit pas d’une relecture humaine ligne par ligne de chaque biographie."
      },
      {
        "kind": "heading",
        "text": "Niveau 1 — Suppression + Bannissement permanent"
      },
      {
        "kind": "paragraph",
        "text": "Dès le premier signalement, la biographie n’est plus publique et une personne l’examine. Si la violation est confirmée : suppression, fermeture définitive du compte et bannissement permanent du nom associé au compte. La suppression de la biographie peut faire l’objet d’un seul recours, dans les 14 jours. Relèvent du Niveau 1 :"
      },
      {
        "kind": "item",
        "text": "Apologie, glorification ou promotion de génocides ou de crimes contre l'humanité"
      },
      {
        "kind": "item",
        "text": "Tout matériel sexuel impliquant des mineurs (CSAM)"
      },
      {
        "kind": "item",
        "text": "Contenu sexuel non consensuel, y compris les deepfakes pornographiques de personnes réelles"
      },
      {
        "kind": "item",
        "text": "Recrutement, planification, financement ou glorification d'actes terroristes"
      },
      {
        "kind": "item",
        "text": "Incitation directe à la violence physique imminente contre des personnes ou des groupes identifiables"
      },
      {
        "kind": "item",
        "text": "Trafic d'êtres humains : instructions, promotion ou facilitation"
      },
      {
        "kind": "item",
        "text": "Instructions pour la création d'armes de destruction massive"
      },
      {
        "kind": "item",
        "text": "Contenu promouvant ou glorifiant le suicide ou l'automutilation auprès de personnes vulnérables"
      },
      {
        "kind": "heading",
        "text": "Niveau 2 — Suppression + Droit d'appel"
      },
      {
        "kind": "paragraph",
        "text": "Suppression du contenu et suspension possible du compte. Droit d'appel dans un délai de 14 jours :"
      },
      {
        "kind": "item",
        "text": "Discours de haine fondé sur la race, la religion, l'origine ethnique, le genre, l'orientation sexuelle ou le handicap"
      },
      {
        "kind": "item",
        "text": "Harcèlement ciblé : doxxing, stalking, menaces personnelles"
      },
      {
        "kind": "item",
        "text": "Violence explicite sans contexte narratif ou historique justifiable"
      },
      {
        "kind": "item",
        "text": "Violation des droits d'auteur"
      },
      {
        "kind": "item",
        "text": "Biographies de personnes vivantes ou de personnes décédées sans lien de parenté"
      },
      {
        "kind": "item",
        "text": "Contenu faux ou gravement diffamatoire"
      },
      {
        "kind": "heading",
        "text": "Niveau 3 — Avis contextuel (Aucun retrait)"
      },
      {
        "kind": "paragraph",
        "text": "Le contenu reste publié avec un avis visible pour les lecteurs :"
      },
      {
        "kind": "item",
        "text": "Opinions controversées"
      },
      {
        "kind": "item",
        "text": "Récits historiques contestés (avec la possibilité d'ajouter un contexte alternatif)"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library protège votre droit de dire votre vérité. Nous ne permettons pas que la liberté d'expression devienne un outil de préjudice physique ou psychologique."
      },
      {
        "kind": "heading",
        "text": "12. Publicité et sponsors"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library peut afficher des publicités et des logos de sponsors sur les pages institutionnelles du site web et de l'application."
      },
      {
        "kind": "paragraph",
        "text": "Les biographies individuelles sont et resteront toujours totalement exemptes de toute publicité ou logo de sponsor. Ce principe est non négociable et ne pourra jamais être modifié rétroactivement."
      },
      {
        "kind": "paragraph",
        "text": "Les sponsors n'ont jamais accès aux données des utilisateurs et ne peuvent pas influencer la modération du contenu."
      },
      {
        "kind": "heading",
        "text": "13. Compte et biographie — Distinction permanente"
      },
      {
        "kind": "paragraph",
        "text": "Le compte est l'outil opérationnel personnel. Il reste inactif tant qu'il n'est pas utilisé — sans aucune conséquence et sans mécanisme de suppression ou d'archivage automatique. Le compte reste à la disposition de l'auteur indéfiniment."
      },
      {
        "kind": "paragraph",
        "text": "Règle des 6 mois. Le compte peut rester inutilisé, mais une biographie jamais publiée doit être terminée dans les 6 mois : à partir de sa création ou, pour les personnes qui avaient déjà un compte, de l'acceptation de cette règle. Nous vous prévenons trois mois avant, un mois avant et à l'échéance. Vous choisissez alors de la publier pour tout le monde, de la partager seulement avec les personnes qui ont le lien, ou de prendre 6 mois de plus, une seule fois. Sans choix de votre part, la biographie est mise en pause : vous pouvez toujours la lire et la télécharger, mais vous devez choisir avant de la modifier. Nous ne la partageons et ne la supprimons jamais à votre place. En cas de maladie, de deuil ou d'autres difficultés, écrivez-nous : nous pouvons accorder plus de temps."
      },
      {
        "kind": "paragraph",
        "text": "La biographie est le contenu d'archivage permanent. Elle survit au compte et appartient à la mémoire collective de l'humanité."
      },
      {
        "kind": "heading",
        "text": "Après le décès de l'auteur"
      },
      {
        "kind": "paragraph",
        "text": "L'autobiographie est figée au dernier chapitre publié. Les membres directs de la famille peuvent demander la gestion du compte en fournissant les documents appropriés. Biography Library évaluera la demande dans les plus brefs délais."
      },
      {
        "kind": "paragraph",
        "text": "Biography Library ne supprimera jamais unilatéralement une biographie. La suppression ne peut avoir lieu que sur demande explicite de l'auteur, des membres de la famille y ayant droit, ou en cas de violation confirmée de la modération."
      },
      {
        "kind": "heading",
        "text": "14. Limitation de responsabilité"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library est fourni “ en l'état ”. Responsabilité maximale : 50 CHF par utilisateur."
      },
      {
        "kind": "paragraph",
        "text": "Nous ne sommes pas responsables du contenu publié par les utilisateurs, des dommages indirects ou consécutifs, ou de la perte de données échappant à notre contrôle raisonnable."
      },
      {
        "kind": "paragraph",
        "text": "Si Biography Library doit fermer : préavis d'au moins 6 mois, exportation des données dans les formats disponibles les plus courants, code source public (AGPL v3) mis à la disposition de la communauté."
      },
      {
        "kind": "heading",
        "text": "15. Intelligence artificielle"
      },
      {
        "kind": "paragraph",
        "text": "Fonctions d’IA facultatives. L’écriture reste en Suisse via Infomaniak, sur des modèles open source. La voix d’Echo, qui lit les réponses, les questions et les passages de la biographie quand vous choisissez de les écouter, est produite dans l’Union européenne (France). Vous pouvez ne pas utiliser la voix. Ce passage est temporaire et prend fin à la publication au public de la version 1 finale."
      },
      {
        "kind": "paragraph",
        "text": "Vos biographies ne sont jamais utilisées pour entraîner des modèles d'IA. Chaque suggestion porte le badge “ Suggestion de l'IA ” et nécessite votre approbation explicite. Vous pouvez désactiver l'IA à tout moment."
      },
      {
        "kind": "paragraph",
        "text": "Avant d’approuver le PDF final, vous pouvez lancer un contrôle final facultatif qui examine le texte prêt pour l’impression. Il ne remplace pas le contrôle automatisé lors de la publication et ne publie pas la biographie à lui seul."
      },
      {
        "kind": "paragraph",
        "text": "Les systèmes d'IA sous licence open source OSI peuvent accéder aux archives publiques en tant que source de référence vérifiée, avec attribution obligatoire. Les biographies privées, semi-privées et familiales sont inaccessibles à tout système externe."
      },
      {
        "kind": "heading",
        "text": "16. Modifications de ces Conditions"
      },
      {
        "kind": "paragraph",
        "text": "Nous vous enverrons un avis à chaque modification substantielle des caractéristiques de l’application ou des présentes Conditions. Acceptation explicite requise pour les modifications substantielles des présentes Conditions."
      },
      {
        "kind": "paragraph",
        "text": "Non-rétroactivité : nous ne modifierons jamais ces Conditions pour réduire les protections déjà accordées aux utilisateurs."
      },
      {
        "kind": "paragraph",
        "text": "Historique des versions : v2.1 — 27 décembre 2026 — Aucun signalement ne retire à lui seul une biographie : une personne décide, et chaque retrait peut faire l’objet d’un recours. Suppression du niveau « Famille uniquement », qui n’existe pas dans l’application. v1.2 — 29 septembre 2026 — Photos, contrôle automatique, identifiant UM, licences, voies de signalement, prestataires et cookies alignés sur le produit. v1.1 — 28 septembre 2026 — Pendant la bêta, certaines parties sont encore hors de Suisse, de façon temporaire, et reviennent en Suisse à la publication au public de la version 1 finale. v1.0 — 25 septembre 2026 — plateforme en ligne, 30 premiers jours, cookies de l’app"
      },
      {
        "kind": "heading",
        "text": "17. Open source et identifiant permanent"
      },
      {
        "kind": "paragraph",
        "text": "Entièrement open source sous AGPL v3.0 : github.com/BiographyLibrary/Biography-Library"
      },
      {
        "kind": "paragraph",
        "text": "L'identifiant permanent UM est délivré exclusivement par l'Association Biography Library, selon la spécification publique décrite à la Section 10 ; aucune autre entité n'est autorisée à l'émettre."
      },
      {
        "kind": "heading",
        "text": "18. Droit applicable et juridiction compétente"
      },
      {
        "kind": "paragraph",
        "text": "Le droit suisse s'applique : Code civil (CC), Code des obligations (CO), nLPD, Code pénal (CP). Juridiction : Tribunaux de Lugano, Tessin, Suisse. Les utilisateurs de l'UE conservent le droit d'engager des poursuites devant les tribunaux de leur pays de résidence."
      },
      {
        "kind": "paragraph",
        "text": "Avant d'engager toute procédure légale, veuillez nous contacter à support@biographylibrary.org."
      },
      {
        "kind": "heading",
        "text": "19. Contact"
      },
      {
        "kind": "paragraph",
        "text": "Association Biography Library — Lugano, Tessin, Suisse"
      },
      {
        "kind": "item",
        "text": "E-mail: support@biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Délai de réponse: dès que possible et en tout état de cause dans un délai de 30 jours"
      },
      {
        "kind": "item",
        "text": "Site web: biographylibrary.org"
      },
      {
        "kind": "paragraph",
        "text": "Version: 1.2 | 29 septembre 2026 | La version italienne est la version juridiquement contraignante."
      },
      {
        "kind": "paragraph",
        "text": "Biography Library est une archive à but non lucratif et open source de la mémoire humaine."
      },
      {
        "kind": "paragraph",
        "text": "Navigation"
      },
      {
        "kind": "paragraph",
        "text": "Mentions légales"
      },
      {
        "kind": "paragraph",
        "text": "© 2026 Biography Library — Association suisse à but non lucratif · Logiciel : AGPL v3.0 · Contenu public : CC BY-NC-SA 4.0"
      }
    ],
    "de": [
      {
        "kind": "title",
        "text": "Nutzungsbedingungen"
      },
      {
        "kind": "version",
        "text": "Version 2.1 – 27. Dezember 2026"
      },
      {
        "kind": "paragraph",
        "text": "Durch die Nutzung der Biography Library stimmen Sie diesen Nutzungsbedingungen zu. Bitte lesen Sie diese sorgfältig durch."
      },
      {
        "kind": "heading",
        "text": "1. Wer Biography Library nutzen darf"
      },
      {
        "kind": "paragraph",
        "text": "Sie müssen mindestens 18 Jahre alt sein, um Biography Library zu nutzen."
      },
      {
        "kind": "paragraph",
        "text": "Durch die Erstellung eines Kontos bestätigen Sie, dass alle von Ihnen angegebenen Informationen korrekt und wahrheitsgemäß sind, dass Sie diese Bedingungen und alle geltenden Gesetze einhalten werden und dass Sie die Rechte aller anderen Personen respektieren werden."
      },
      {
        "kind": "paragraph",
        "text": "Die Anmeldung setzt Ihr Konto auf eine Warteliste: der Zugang zum Schreiben Ihrer Biografie wird vom Verein gewährt."
      },
      {
        "kind": "heading",
        "text": "2. Was Sie veröffentlichen dürfen"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library erlaubt nur zwei Arten von Biografien."
      },
      {
        "kind": "heading",
        "text": "Ihre eigene Autobiografie"
      },
      {
        "kind": "paragraph",
        "text": "Sie können die Geschichte Ihres eigenen Lebens in voller Freiheit und im Rahmen der gesetzlichen Grenzen schreiben und veröffentlichen. Durch die Veröffentlichung Ihrer Autobiografie erklären Sie unter Ihrer zivil- und strafrechtlichen Verantwortung, dass Sie die Person sind, die Sie vorgeben zu sein, dass die bereitgestellten Informationen wahrheitsgemäß sind, dass Sie mindestens 18 Jahre alt sind und dass Sie die Veröffentlichung unter der von Ihnen gewählten Datenschutzstufe akzeptieren."
      },
      {
        "kind": "heading",
        "text": "Biografien von verstorbenen Personen"
      },
      {
        "kind": "paragraph",
        "text": "Sie können die Biografie eines verstorbenen direkten Familienmitglieds schreiben und veröffentlichen. Dieses Recht ist ausschließlich direkten Familienmitgliedern vorbehalten."
      },
      {
        "kind": "paragraph",
        "text": "Durch die Veröffentlichung einer Biografie einer verstorbenen Person erklären Sie unter Ihrer zivil- und strafrechtlichen Verantwortung, dass Sie ein direktes Familienmitglied der Person sind, dass die Person tatsächlich verstorben ist, dass die Informationen wahrheitsgemäß sind oder eindeutig als Ihre persönliche Interpretation gekennzeichnet sind, dass Sie die Rechte der erwähnten lebenden Personen respektieren und dass Sie verstehen, dass ein Sterbenachweis angefordert werden kann."
      },
      {
        "kind": "paragraph",
        "text": "Mehrere Perspektiven: Mehr als ein Familienmitglied kann separate Biografien derselben verstorbenen Person schreiben, jeweils mit eigener Urheberschaft, die alle auf der persönlichen Seite der verstorbenen Person verlinkt sind."
      },
      {
        "kind": "heading",
        "text": "Was verboten ist"
      },
      {
        "kind": "item",
        "text": "❌ Biografien von anderen lebenden Personen als Ihnen selbst"
      },
      {
        "kind": "item",
        "text": "❌ Biografien von Minderjährigen unter 18 Jahren (auch wenn diese verstorben sind)"
      },
      {
        "kind": "item",
        "text": "❌ Biografien von verstorbenen Personen ohne direkte familiäre Verbindung"
      },
      {
        "kind": "item",
        "text": "❌ Biografien von Personen, deren Tod Sie auf Anfrage nicht nachweisen können"
      },
      {
        "kind": "paragraph",
        "text": "Verstöße führen zur sofortigen Kündigung des Kontos und können rechtliche Schritte nach sich ziehen."
      },
      {
        "kind": "heading",
        "text": "3. Ihre Verantwortlichkeiten als Autor"
      },
      {
        "kind": "paragraph",
        "text": "Sie sind allein verantwortlich für die Richtigkeit aller veröffentlichten Informationen, die Wahrung der Privatsphäre lebender Dritter, die Einhaltung des Schweizer Rechts und der Gesetze Ihres Wohnsitzlandes sowie für alle Schäden, die durch rechtswidrige oder diffamierende Inhalte entstehen."
      },
      {
        "kind": "paragraph",
        "text": "Biography Library ist ein technischer Dienstleister. Vor der Veröffentlichung durchläuft jede Biografie eine automatische Prüfung. Diese Prüfung ersetzt nicht Ihre Verantwortung: Sie bleiben verantwortlich für das, was Sie veröffentlichen."
      },
      {
        "kind": "heading",
        "text": "Schutz lebender Dritter"
      },
      {
        "kind": "paragraph",
        "text": "Sie dürfen Folgendes NICHT ohne ausdrückliche schriftliche Zustimmung einbeziehen:"
      },
      {
        "kind": "item",
        "text": "Gesundheits- oder medizinische Daten anderer"
      },
      {
        "kind": "item",
        "text": "Sexuelle Orientierung anderer"
      },
      {
        "kind": "item",
        "text": "Politische oder religiöse Ansichten anderer"
      },
      {
        "kind": "item",
        "text": "Gerichts- oder Strafverfahren, an denen andere beteiligt sind"
      },
      {
        "kind": "item",
        "text": "Wirtschaftliche oder finanzielle Informationen anderer"
      },
      {
        "kind": "item",
        "text": "Identifizierbare Fotografien lebender Personen"
      },
      {
        "kind": "item",
        "text": "Falsche oder diffamierende Aussagen über lebende oder verstorbene Personen"
      },
      {
        "kind": "paragraph",
        "text": "Ohne Zustimmung zulässig: allgemeine Erwähnungen (Name und Beziehung), bekannte öffentliche Ereignisse, Informationen, für die Sie eine ausdrückliche schriftliche Zustimmung eingeholt haben."
      },
      {
        "kind": "paragraph",
        "text": "Erwähnte lebende Personen haben das Recht, die Entfernung sensibler Informationen, die sie betreffen, zu verlangen."
      },
      {
        "kind": "heading",
        "text": "4. Inhalts- und Servicebeschränkungen"
      },
      {
        "kind": "heading",
        "text": "Text"
      },
      {
        "kind": "paragraph",
        "text": "Keine Zeichenbeschränkung. Ihre Geschichte hat keine Grenzen."
      },
      {
        "kind": "heading",
        "text": "Bilder"
      },
      {
        "kind": "paragraph",
        "text": "Jede Biografie kann bis zu 15 Galeriefotos sowie ein Titelbild enthalten. Jede hochgeladene Datei ist vor der Verarbeitung höchstens 20 Megabyte gross. Video wird nicht angenommen. Es gibt kein kostenpflichtiges Angebot: das Archiv bleibt kostenlos."
      },
      {
        "kind": "heading",
        "text": "KI-Nutzung"
      },
      {
        "kind": "paragraph",
        "text": "Die Fair-Use-Grenzen für optionale KI-Schreibwerkzeuge betragen 40 Anfragen pro UTC-Tag und 200 pro UTC-Woche (Montag–Sonntag), sofern die Einstellungen des Teams nichts anderes vorsehen. Im Produkt gibt es keine separate monatliche Obergrenze."
      },
      {
        "kind": "heading",
        "text": "5. Die eine Seite und die Kapitel"
      },
      {
        "kind": "paragraph",
        "text": "Sie schreiben auf einer einzigen Seite. Kapitel sind keine festen Abschnitte: es sind die Titel, die Sie im Text setzen."
      },
      {
        "kind": "heading",
        "text": "Wie es funktioniert"
      },
      {
        "kind": "paragraph",
        "text": "Nach der ersten Veröffentlichung kann ein neues Kapitel nach mindestens 365 Tagen hinzugefügt werden. Sie sind nicht verpflichtet, das jedes Jahr zu tun. Die einzige Regel ist, dass seit dem letzten veröffentlichten Kapitel mindestens 365 Tage vergangen sind."
      },
      {
        "kind": "heading",
        "text": "Unveränderlichkeit"
      },
      {
        "kind": "paragraph",
        "text": "Ein veröffentlichtes Kapitel wird nicht umgeschrieben. Die einzige Ausnahme ist eine Änderung, die eine prüfende Person zum Schutz einer genannten Person verlangt. In diesem Fall bittet Sie die Plattform, die Stelle zu korrigieren."
      },
      {
        "kind": "heading",
        "text": "Nach dem Tod des Autors"
      },
      {
        "kind": "paragraph",
        "text": "Die Autobiografie wird mit dem letzten veröffentlichten Kapitel eingefroren. Niemand darf der ursprünglichen Stimme des Autors etwas hinzufügen. Direkte Familienmitglieder können das Andenken des Autors ehren, indem sie eine separate, unabhängige Biografie schreiben, die mit der ursprünglichen Autobiografie auf der persönlichen Seite der verstorbenen Person verlinkt ist."
      },
      {
        "kind": "heading",
        "text": "6. Biografien von verstorbenen Personen — Besondere Regeln"
      },
      {
        "kind": "heading",
        "text": "Die 30-tägige temporäre Phase"
      },
      {
        "kind": "paragraph",
        "text": "Wenn ein Familienmitglied eine Biografie einer verstorbenen Person veröffentlicht, bleibt sie im Katalog öffentlich, mit dem Hinweis „In den ersten 30 Tagen“. Das ist kein eigener Status. Jede erwähnte Person — oder deren direkte Familienangehörige — kann eine Meldung einreichen. Der Autor kann zitierte Personen benachrichtigen, ist dazu jedoch nicht verpflichtet. Die Schaltfläche „Melden“ bleibt auch nach den 30 Tagen zugänglich."
      },
      {
        "kind": "paragraph",
        "text": "Nach Ablauf der 30 Tage verschwindet der Hinweis und die Biografie bleibt veröffentlicht. Eine Meldung bleibt danach möglich. Wird die Biografie nach einer verlangten Überarbeitung erneut veröffentlicht, beginnen die 30 Tage von neuem."
      },
      {
        "kind": "heading",
        "text": "Rechtliche Erklärungen und Sterbenachweis"
      },
      {
        "kind": "paragraph",
        "text": "Falsche Erklärungen über den Tod einer Person sind nach Art. 179decies des Schweizerischen Strafgesetzbuches strafbar. Wenn eine Biografie gemeldet wird, können wir eine Sterbeurkunde anfordern. Die Nichtvorlage eines angemessenen Nachweises führt zur Entfernung und möglichen Sperrung des Kontos."
      },
      {
        "kind": "heading",
        "text": "7. Meldesystem"
      },
      {
        "kind": "paragraph",
        "text": "Jede Biografie enthält eine Schaltfläche “Melden”. Gründe: Person ist noch am Leben, Recht auf Vergessenwerden, Biografie enthält meine sensiblen Daten ohne Zustimmung, falsche oder diffamierende Inhalte, Urheberrechtsverletzung, illegale Inhalte, Sonstiges."
      },
      {
        "kind": "heading",
        "text": "Bearbeitungsprozess"
      },
      {
        "kind": "item",
        "text": "Meldung erhalten: der Autor wird benachrichtigt."
      },
      {
        "kind": "item",
        "text": "Sofortige Spur — Person noch am Leben oder illegale Inhalte: der Eintrag verschwindet sofort aus dem öffentlichen Katalog; der Autor hat 14 Tage Zeit, eine Sterbeurkunde oder ein gleichwertiges Dokument einzureichen."
      },
      {
        "kind": "item",
        "text": "Ordentliche Spur — Recht auf Vergessenwerden, sensible Daten, Verleumdung, Urheberrecht oder Sonstiges: der Eintrag bleibt öffentlich, bis die prüfende Person entscheidet."
      },
      {
        "kind": "item",
        "text": "Die prüfende Person erhält Erinnerungen nach 7, 21 und 28 Tagen und entscheidet innerhalb von 30 Tagen nach der Meldung."
      },
      {
        "kind": "item",
        "text": "Endgültige Entscheidung: Biografie bestätigt, Änderung vom Autor verlangt, Biografie entfernt oder Konto gesperrt. Wird eine Änderung verlangt, hat der Autor 30 Tage Zeit zur Korrektur; danach gilt die Meldung als überfällig."
      },
      {
        "kind": "item",
        "text": "Der Autor hat das Recht, innerhalb von 14 Tagen nach der Entscheidung einmalig Einspruch einzulegen."
      },
      {
        "kind": "paragraph",
        "text": "Betrifft die Meldung Inhalte der Stufe 1 (Abschnitt 11), ist die Biografie sofort nicht mehr öffentlich und eine Person entscheidet so bald wie möglich, ob sie entfernt oder wieder veröffentlicht wird."
      },
      {
        "kind": "heading",
        "text": "8. Privatsphäre und Datenschutz"
      },
      {
        "kind": "paragraph",
        "text": "Die Website wird in der Schweiz gehostet, bei Infomaniak. Datenbank, Anmeldung und Fotos liegen in der Schweiz, bei Supabase. Während der Beta laufen E-Mails über Resend, und die Stimme von Echo, die Antworten, Fragen und Stellen der Biografie vorliest, wenn Sie sie anhören möchten, wird in der Europäischen Union (Frankreich) erzeugt. Das Schreiben des Assistenten bleibt in der Schweiz. Diese Wege ausserhalb der Schweiz sind vorübergehend. Sie enden mit der Veröffentlichung der finalen Version 1 für die Öffentlichkeit, wenn alles in der Schweiz sein wird. Wir verkaufen Ihre Daten niemals an Dritte."
      },
      {
        "kind": "paragraph",
        "text": "Ausführliche Informationen finden Sie in der Datenschutzerklärung in dieser App."
      },
      {
        "kind": "heading",
        "text": "9. Datenschutzeinstellungen"
      },
      {
        "kind": "paragraph",
        "text": "Stufe"
      },
      {
        "kind": "paragraph",
        "text": "Wer zugreifen kann"
      },
      {
        "kind": "heading",
        "text": "Privat"
      },
      {
        "kind": "paragraph",
        "text": "Nur Sie"
      },
      {
        "kind": "heading",
        "text": "Halbprivat"
      },
      {
        "kind": "paragraph",
        "text": "Jeder mit dem direkten Link (nicht indexiert). In der App heisst diese Stufe «Familie»."
      },
      {
        "kind": "heading",
        "text": "Öffentlich"
      },
      {
        "kind": "paragraph",
        "text": "Jeder (indexiert; Lizenz nach Wahl des Autors: Creative Commons BY-NC-SA 4.0 oder BY-SA 4.0)"
      },
      {
        "kind": "heading",
        "text": "10. Geistiges Eigentum"
      },
      {
        "kind": "paragraph",
        "text": "Sie behalten das volle Eigentum an allen Biografien, die Sie veröffentlichen. Durch die Veröffentlichung gewähren Sie uns eine nicht-exklusive, gebührenfreie, weltweite und widerrufliche Lizenz, die Inhalte gemäß Ihren Einstellungen zu hosten, zu speichern und zugänglich zu machen. Diese Lizenz berechtigt uns nicht, Ihre Inhalte zu ändern oder weiterzuverkaufen."
      },
      {
        "kind": "paragraph",
        "text": "Öffentliche Biografien sind nach Wahl des Autors lizenziert: Creative Commons BY-NC-SA 4.0 (Namensnennung erforderlich, nicht kommerziell, Weitergabe unter gleichen Bedingungen) — die Standardlizenz — oder Creative Commons BY-SA 4.0 (Namensnennung erforderlich, Weitergabe unter gleichen Bedingungen, kommerzielle Nutzung erlaubt). Der Wechsel von BY-NC-SA zu BY-SA ist jederzeit möglich; der umgekehrte Wechsel nicht. Die Metadaten des Eintrags, nicht der Text, werden gemäss der Exportrichtlinie des Archivs separat unter Creative Commons CC0 veröffentlicht."
      },
      {
        "kind": "paragraph",
        "text": "Die Software wird unter der AGPL v3.0 veröffentlicht: github.com/BiographyLibrary/Biography-Library"
      },
      {
        "kind": "paragraph",
        "text": "Jede Biografie erhält eine dauerhafte UM-Kennung, ausgestellt von Biography Library. Siehe die UM-Kennungsspezifikation. Die Kennung enthält keine Informationen über die Person, wird nie einem anderen Eintrag neu zugewiesen und antwortet weiterhin, auch wenn der Inhalt öffentlich nicht mehr einsehbar ist."
      },
      {
        "kind": "heading",
        "text": "11. Verbotene Inhalte und Moderationssystem"
      },
      {
        "kind": "paragraph",
        "text": "Vor der Veröffentlichung werden der gesamte öffentliche Text und die Fotos jeder Biografie automatisch geprüft. Findet die Prüfung nur leichte Zweifel, zeigt sie diese der Autorin oder dem Autor, die ändern oder um eine Prüfung durch eine Person bitten können; in allen anderen Fällen entscheidet eine Person. Dies ist keine menschliche Prüfung Zeile für Zeile jeder Biografie."
      },
      {
        "kind": "heading",
        "text": "Stufe 1 — Entfernung + Dauerhafte Sperre"
      },
      {
        "kind": "paragraph",
        "text": "Ab der ersten Meldung ist die Biografie nicht mehr öffentlich und eine Person prüft sie. Bestätigt sich der Verstoss: Entfernung, dauerhafte Kontoschliessung und dauerhafte Sperre für den mit dem Konto verbundenen Namen. Gegen die Entfernung der Biografie ist einmal Einspruch möglich, innerhalb von 14 Tagen. Zur Stufe 1 gehören:"
      },
      {
        "kind": "item",
        "text": "Rechtfertigung, Verherrlichung oder Förderung von Völkermord oder Verbrechen gegen die Menschlichkeit"
      },
      {
        "kind": "item",
        "text": "Jegliches sexuelle Material, das Minderjährige einbezieht (CSAM)"
      },
      {
        "kind": "item",
        "text": "Nicht einvernehmliche sexuelle Inhalte, einschließlich pornografischer Deepfakes von realen Personen"
      },
      {
        "kind": "item",
        "text": "Rekrutierung, Planung, Finanzierung oder Verherrlichung terroristischer Handlungen"
      },
      {
        "kind": "item",
        "text": "Direkte Anstiftung zu unmittelbar bevorstehender physischer Gewalt gegen identifizierbare Personen oder Gruppen"
      },
      {
        "kind": "item",
        "text": "Menschenhandel: Anleitungen, Förderung oder Erleichterung"
      },
      {
        "kind": "item",
        "text": "Anleitungen zur Herstellung von Massenvernichtungswaffen"
      },
      {
        "kind": "item",
        "text": "Inhalte, die Suizid oder Selbstverletzung bei gefährdeten Personen fördern oder verherrlichen"
      },
      {
        "kind": "heading",
        "text": "Stufe 2 — Entfernung + Einspruchsrecht"
      },
      {
        "kind": "paragraph",
        "text": "Entfernung von Inhalten und mögliche Kontosperrung. Einspruchsrecht innerhalb von 14 Tagen:"
      },
      {
        "kind": "item",
        "text": "Hassrede aufgrund von Rasse, Religion, ethnischer Zugehörigkeit, Geschlecht, sexueller Orientierung oder Behinderung"
      },
      {
        "kind": "item",
        "text": "Gezielte Belästigung: Doxxing, Stalking, persönliche Bedrohungen"
      },
      {
        "kind": "item",
        "text": "Explizite Gewaltdarstellungen ohne vertretbaren narrativen oder historischen Kontext"
      },
      {
        "kind": "item",
        "text": "Urheberrechtsverletzung"
      },
      {
        "kind": "item",
        "text": "Biografien von lebenden Personen oder von verstorbenen Personen ohne familiäre Verbindung"
      },
      {
        "kind": "item",
        "text": "Falsche oder schwerwiegend diffamierende Inhalte"
      },
      {
        "kind": "heading",
        "text": "Stufe 3 — Kontextbezogener Hinweis (Keine Entfernung)"
      },
      {
        "kind": "paragraph",
        "text": "Der Inhalt bleibt mit einem für die Leser sichtbaren Hinweis veröffentlicht:"
      },
      {
        "kind": "item",
        "text": "Kontroverse Meinungen"
      },
      {
        "kind": "item",
        "text": "Umstrittene historische Darstellungen (mit der Möglichkeit, alternativen Kontext hinzuzufügen)"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library schützt Ihr Recht, Ihre Wahrheit zu erzählen. Wir lassen nicht zu, dass die Meinungsfreiheit zu einem Instrument für physischen oder psychischen Schaden wird."
      },
      {
        "kind": "heading",
        "text": "12. Werbung und Sponsoren"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library kann Werbung und Sponsorenlogos auf den institutionellen Seiten der Website und App anzeigen."
      },
      {
        "kind": "paragraph",
        "text": "Individuelle Biografien sind und bleiben immer völlig frei von Werbung oder Sponsorenlogos. Dieses Prinzip ist nicht verhandelbar und darf niemals rückwirkend geändert werden."
      },
      {
        "kind": "paragraph",
        "text": "Sponsoren haben niemals Zugriff auf Benutzerdaten und können die Inhaltsmoderation nicht beeinflussen."
      },
      {
        "kind": "heading",
        "text": "13. Konto und Biografie — Dauerhafte Unterscheidung"
      },
      {
        "kind": "paragraph",
        "text": "Das Konto ist das persönliche operative Werkzeug. Es ruht, solange es nicht genutzt wird — ohne Konsequenzen und ohne automatischen Lösch- oder Archivierungsmechanismus. Das Konto bleibt dem Autor auf unbestimmte Zeit erhalten."
      },
      {
        "kind": "paragraph",
        "text": "6-Monate-Regel. Das Konto darf ungenutzt bleiben, aber eine nie veröffentlichte Biografie soll innerhalb von 6 Monaten abgeschlossen werden: ab ihrer Erstellung oder, für Personen mit bestehendem Konto, ab der Zustimmung zu dieser Regel. Wir benachrichtigen Sie drei Monate vorher, einen Monat vorher und bei Ablauf. Dann wählen Sie, ob Sie sie für alle veröffentlichen, nur mit Personen teilen, die den Link haben, oder einmalig 6 weitere Monate nehmen. Ohne Ihre Wahl wird die Biografie pausiert: Sie können sie weiterhin lesen und herunterladen, müssen aber wählen, bevor Sie sie bearbeiten. Wir teilen oder löschen sie nie an Ihrer Stelle. Bei Krankheit, Trauer oder anderen Schwierigkeiten schreiben Sie uns: Wir können mehr Zeit gewähren."
      },
      {
        "kind": "paragraph",
        "text": "Die Biografie ist der dauerhafte Archivinhalt. Sie überdauert das Konto und gehört zum kollektiven Gedächtnis der Menschheit."
      },
      {
        "kind": "heading",
        "text": "Nach dem Tod des Autors"
      },
      {
        "kind": "paragraph",
        "text": "Die Autobiografie wird beim zuletzt veröffentlichten Kapitel eingefroren. Direkte Familienangehörige können unter Vorlage entsprechender Dokumente die Kontoverwaltung beantragen. Biography Library wird die Anfrage so schnell wie möglich prüfen."
      },
      {
        "kind": "paragraph",
        "text": "Biography Library wird niemals einseitig eine Biografie löschen. Eine Löschung kann nur auf ausdrücklichen Wunsch des Autors, berechtigter Familienangehöriger oder im Falle eines bestätigten Moderationsverstoßes erfolgen."
      },
      {
        "kind": "heading",
        "text": "14. Haftungsbeschränkung"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library wird “wie besehen” bereitgestellt. Maximale Haftung: CHF 50 pro Benutzer."
      },
      {
        "kind": "paragraph",
        "text": "Wir haften nicht für von Nutzern veröffentlichte Inhalte, indirekte Schäden oder Folgeschäden oder Datenverluste, die außerhalb unserer angemessenen Kontrolle liegen."
      },
      {
        "kind": "paragraph",
        "text": "Falls die Biography Library schließen muss: mindestens 6 Monate Vorankündigung, Datenexport in den gängigsten verfügbaren Formaten, öffentlicher Quellcode (AGPL v3) für die Community verfügbar."
      },
      {
        "kind": "heading",
        "text": "15. Künstliche Intelligenz"
      },
      {
        "kind": "paragraph",
        "text": "Optionale KI-Funktionen. Das Schreiben bleibt in der Schweiz über Infomaniak, auf Open-Source-Modellen. Die Stimme von Echo, die Antworten, Fragen und Stellen der Biografie vorliest, wenn Sie sie anhören möchten, wird in der Europäischen Union (Frankreich) erzeugt. Sie können die Stimme auslassen. Dieser Weg ist vorübergehend und endet mit der Veröffentlichung der finalen Version 1 für die Öffentlichkeit."
      },
      {
        "kind": "paragraph",
        "text": "Ihre Biografien werden niemals zum Trainieren von KI-Modellen verwendet. Jeder Vorschlag trägt das Kennzeichen “KI-Vorschlag” und erfordert Ihre ausdrückliche Zustimmung. Sie können die KI jederzeit deaktivieren."
      },
      {
        "kind": "paragraph",
        "text": "Bevor Sie das endgültige PDF freigeben, können Sie eine optionale Schlussprüfung starten, die den druckfertigen Text prüft. Sie ersetzt nicht die automatisierte Prüfung bei der Veröffentlichung und veröffentlicht die Biografie nicht von selbst."
      },
      {
        "kind": "paragraph",
        "text": "KI-Systeme unter einer OSI-Open-Source-Lizenz können auf das öffentliche Archiv als verifizierte Referenzquelle zugreifen, wobei eine Namensnennung obligatorisch ist. Private, halbprivate und Familienbiografien sind für externe Systeme unzugänglich."
      },
      {
        "kind": "heading",
        "text": "16. Änderungen dieser Bedingungen"
      },
      {
        "kind": "paragraph",
        "text": "Wir senden Ihnen bei jeder wesentlichen Änderung der Funktionen der App oder dieser Nutzungsbedingungen eine Mitteilung. Ausdrückliche Zustimmung bei wesentlichen Änderungen dieser Nutzungsbedingungen erforderlich."
      },
      {
        "kind": "paragraph",
        "text": "Rückwirkungsverbot: Wir werden diese Bedingungen niemals ändern, um den Nutzern bereits gewährte Schutzrechte zu verringern."
      },
      {
        "kind": "paragraph",
        "text": "Versionsverlauf: v2.1 — 27. Dezember 2026 — Keine Meldung entfernt eine Biografie von selbst: Eine Person entscheidet, und gegen jede Entfernung ist Einspruch möglich. Die Stufe «Nur Familie», die es in der App nicht gibt, wurde gestrichen. v1.2 — 29. September 2026 — Fotos, automatische Prüfung, UM-Kennung, Lizenzen, Meldespuren, Anbieter und Cookies an das Produkt angepasst. v1.1 — 28. September 2026 — Während der Beta liegen einige Teile noch ausserhalb der Schweiz, vorübergehend, und kommen mit der Veröffentlichung der finalen Version 1 für die Öffentlichkeit in die Schweiz. v1.0 — 25. September 2026 — Plattform online, erste 30 Tage, Cookies der App"
      },
      {
        "kind": "heading",
        "text": "17. Open Source und dauerhafte Kennung"
      },
      {
        "kind": "paragraph",
        "text": "Vollständig Open Source unter AGPL v3.0: github.com/BiographyLibrary/Biography-Library"
      },
      {
        "kind": "paragraph",
        "text": "Die dauerhafte UM-Kennung wird ausschliesslich vom Verein Biography Library ausgestellt, gemäss der in Abschnitt 10 beschriebenen öffentlichen Spezifikation; keine andere Stelle ist zu ihrer Ausstellung berechtigt."
      },
      {
        "kind": "heading",
        "text": "18. Geltendes Recht und Gerichtsstand"
      },
      {
        "kind": "paragraph",
        "text": "Es gilt Schweizer Recht: Zivilgesetzbuch (ZGB), Obligationenrecht (OR), nDSG, Strafgesetzbuch (StGB). Gerichtsstand: Gerichte von Lugano, Tessin, Schweiz. EU-Nutzer behalten das Recht, Verfahren vor den Gerichten ihres Wohnsitzlandes einzuleiten."
      },
      {
        "kind": "paragraph",
        "text": "Bevor Sie rechtliche Schritte einleiten, kontaktieren Sie uns bitte unter support@biographylibrary.org."
      },
      {
        "kind": "heading",
        "text": "19. Kontakt"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library Association — Lugano, Tessin, Schweiz"
      },
      {
        "kind": "item",
        "text": "E-Mail: support@biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Antwortzeit: so schnell wie möglich und in jedem Fall innerhalb von 30 Tagen"
      },
      {
        "kind": "item",
        "text": "Website: biographylibrary.org"
      },
      {
        "kind": "paragraph",
        "text": "Version: 1.2 | 29. September 2026 | Die italienische Version ist die rechtlich bindende Version."
      },
      {
        "kind": "paragraph",
        "text": "Biography Library ist ein gemeinnütziges Open-Source-Archiv der menschlichen Erinnerung."
      },
      {
        "kind": "paragraph",
        "text": "Navigation"
      },
      {
        "kind": "paragraph",
        "text": "Rechtliches"
      },
      {
        "kind": "paragraph",
        "text": "© 2026 Biography Library — Schweizer gemeinnütziger Verein · Software: AGPL v3.0 · Öffentliche Inhalte: CC BY-NC-SA 4.0"
      }
    ]
  },
  "cookies": {
    "it": [
      {
        "kind": "title",
        "text": "Informativa sui Cookie"
      },
      {
        "kind": "version",
        "text": "Versione 1.8 – 25 dicembre 2026"
      },
      {
        "kind": "heading",
        "text": "1. Cosa sono i Cookie"
      },
      {
        "kind": "paragraph",
        "text": "I cookie sono piccoli file di testo che un sito web salva sul tuo dispositivo quando lo visiti. Vengono utilizzati per far funzionare correttamente il sito, ricordare le tue preferenze e raccogliere informazioni su come viene utilizzato il sito."
      },
      {
        "kind": "paragraph",
        "text": "Questa Informativa sui Cookie si applica all’app app.biographylibrary.org, dove si scrivono e si consultano le biografie. L’app è in versione beta."
      },
      {
        "kind": "paragraph",
        "text": "Il sito istituzionale biographylibrary.org può usare strumenti propri. Qui sono descritti i meccanismi dell’app, non quelli di WordPress."
      },
      {
        "kind": "heading",
        "text": "2. Hosting e Statistiche di Accesso"
      },
      {
        "kind": "paragraph",
        "text": "Il sito web biographylibrary.org è ospitato da Infomaniak SA (Svizzera). Infomaniak raccoglie statistiche di accesso al server tramite log di sistema — non tramite cookie o script di tracciamento di terze parti. Questi log registrano dati tecnici come indirizzo IP anonimizzato, pagine visitate, orario di accesso e tipo di browser, esclusivamente per scopi di sicurezza e analisi aggregata del traffico."
      },
      {
        "kind": "paragraph",
        "text": "Questi dati rimangono sull'infrastruttura svizzera e non vengono condivisi con terze parti."
      },
      {
        "kind": "heading",
        "text": "3. Cookie Presenti sul Sito Web"
      },
      {
        "kind": "paragraph",
        "text": "Il sito web biographylibrary.org utilizza esclusivamente cookie tecnici necessari. Non utilizziamo cookie di profilazione, cookie pubblicitari o alcun tipo di tracciatore di terze parti."
      },
      {
        "kind": "heading",
        "text": "3.1 Sessione di accesso"
      },
      {
        "kind": "paragraph",
        "text": "L’accesso all’account è ricordato tramite il cookie sb-<riferimento del progetto>-auth-token, impostato da Supabase per riconoscerti; non serve a pubblicità né a profilazione. Per i cookie tecnici come questo il consenso non serve, solo la trasparenza: resta attivo finché non esegui il logout o la sessione scade automaticamente."
      },
      {
        "kind": "heading",
        "text": "3.1 bis Accesso lungo (facoltativo)"
      },
      {
        "kind": "paragraph",
        "text": "Se scegli «Resta collegato su questo dispositivo», usiamo due cookie tecnici: bl_device, che contiene un codice casuale e serve a riaprire la sessione senza password, e bl_device_on, che segnala soltanto che l'accesso lungo è attivo. Durano 12 mesi e si rinnovano a ogni uso. Sui nostri sistemi conserviamo un'impronta del codice, il tipo di dispositivo e le date di collegamento e di ultimo uso. Puoi scollegare ogni dispositivo dalle Impostazioni; si scollegano tutti anche se cambi la password. Senza la tua scelta questi cookie non vengono creati."
      },
      {
        "kind": "heading",
        "text": "3.2 Lingua"
      },
      {
        "kind": "paragraph",
        "text": "La lingua scelta, italiano, inglese, francese o tedesco, è salvata nella memoria del browser, insieme ad altre preferenze locali: l'interruttore dell'assistente, l'ultima modalità dell'editor, l'introduzione già vista, lo stato dell'onboarding e la preferenza sulla voce. Restano sul tuo dispositivo. Non sono cookie."
      },
      {
        "kind": "paragraph",
        "text": "Registrazioni vocali. Mentre parli, la registrazione si salva sul tuo dispositivo, così non la perdi se l'app si chiude o manca la rete. Per trasformarla in testo la inviamo a Infomaniak, in Svizzera. Se scegli un file audio già registrato, lo riceve prima il nostro server, in Svizzera, che lo converte e lo cancella appena ha finito o, se interrompi, entro poche ore. Non salviamo l'audio nel nostro archivio, tranne i brani che ci autorizzi per iscritto a conservare. La copia sul dispositivo si cancella appena arriva il testo, oppure dopo 30 giorni, alla successiva apertura della biografia; puoi eliminarla prima. Chi usa lo stesso dispositivo e lo stesso browser potrebbe accedervi."
      },
      {
        "kind": "heading",
        "text": "3.3 Voce di Echo"
      },
      {
        "kind": "paragraph",
        "text": "La voce di Echo, che legge le risposte, le domande e i brani della biografia quando scegli di ascoltarli, è generata da un servizio nell’Unione europea (Francia), che per farlo riceve quel testo. La scrittura dell’assistente resta in Svizzera. Non è un cookie. È temporaneo, fino alla pubblicazione al pubblico della versione 1 finale."
      },
      {
        "kind": "heading",
        "text": "4. Cosa NON utilizziamo"
      },
      {
        "kind": "paragraph",
        "text": "Per esplicita chiarezza:"
      },
      {
        "kind": "item",
        "text": "❌ Nessun Google Analytics o altri strumenti di analisi di terze parti"
      },
      {
        "kind": "item",
        "text": "❌ Nessun pixel di tracciamento dei social media di alcun tipo"
      },
      {
        "kind": "item",
        "text": "❌ Nessun cookie pubblicitario o di remarketing"
      },
      {
        "kind": "item",
        "text": "❌ Nessun sistema di profilazione comportamentale"
      },
      {
        "kind": "item",
        "text": "❌ Nessun tracciamento cross-site"
      },
      {
        "kind": "item",
        "text": "❌ Nessun cookie di tracciamento inviato fuori dalla Svizzera. La voce parlata di Echo, se la usi, è generata nell’Unione europea"
      },
      {
        "kind": "paragraph",
        "text": "Qualora in futuro dovessimo introdurre strumenti di analisi del traffico, utilizzeremo esclusivamente soluzioni self-hosted in Svizzera, previa comunicazione agli utenti e aggiornamento di questa informativa."
      },
      {
        "kind": "heading",
        "text": "5. Base giuridica"
      },
      {
        "kind": "paragraph",
        "text": "I cookie tecnici elencati in questa informativa non richiedono il consenso, in quanto sono strettamente necessari per il funzionamento del sito web e per fornire il servizio richiesto dall'utente, ai sensi della legge svizzera nFADP e del GDPR per gli utenti europei."
      },
      {
        "kind": "paragraph",
        "text": "Poiché non sono presenti cookie di profilazione o di marketing, non viene mostrato alcun banner di consenso ai cookie ai normali visitatori del sito web pubblico."
      },
      {
        "kind": "heading",
        "text": "6. Come gestire i cookie"
      },
      {
        "kind": "paragraph",
        "text": "È possibile controllare ed eliminare i cookie tramite le impostazioni del browser:"
      },
      {
        "kind": "item",
        "text": "Chrome: Impostazioni → Privacy e sicurezza → Cookie"
      },
      {
        "kind": "item",
        "text": "Firefox: Impostazioni → Privacy e sicurezza → Cookie e dati dei siti web"
      },
      {
        "kind": "item",
        "text": "Safari: Preferenze → Privacy → Gestisci dati siti web"
      },
      {
        "kind": "item",
        "text": "Edge: Impostazioni → Cookie e autorizzazioni sito"
      },
      {
        "kind": "paragraph",
        "text": "Nota: se cancelli la memoria del browser, la scelta della lingua si perde a ogni visita. Non è un cookie."
      },
      {
        "kind": "heading",
        "text": "7. Aggiornamenti futuri"
      },
      {
        "kind": "paragraph",
        "text": "I cookie e le preferenze locali già in uso sono descritti alla Sezione 3. Restiamo impegnati a non introdurre mai cookie di profilazione o di tracciamento di terze parti."
      },
      {
        "kind": "item",
        "text": "Ogni nuovo cookie tecnico verrà aggiunto qui, con nome, finalità e durata, prima di essere utilizzato"
      },
      {
        "kind": "item",
        "text": "Qualunque cambiamento sostanziale sarà segnalato tramite la cronologia delle versioni, in fondo a questa informativa"
      },
      {
        "kind": "item",
        "text": "Non introdurremo mai cookie pubblicitari, di remarketing o di profilazione comportamentale"
      },
      {
        "kind": "item",
        "text": "Un eventuale strumento di analisi del traffico resterebbe self-hosted in Svizzera, come già indicato alla Sezione 4"
      },
      {
        "kind": "paragraph",
        "text": "La piattaforma non utilizzerà cookie di profilazione o di tracciamento di terze parti, in linea con i Principi Non Negoziabili del Manifesto della Biography Library e con gli impegni dichiarati nell'Informativa sulla Privacy."
      },
      {
        "kind": "heading",
        "text": "8. Contatti"
      },
      {
        "kind": "paragraph",
        "text": "Per qualsiasi domanda riguardante la presente Cookie Policy:"
      },
      {
        "kind": "item",
        "text": "Email: support@biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Oggetto consigliato: Cookie Policy – [il tuo oggetto]"
      },
      {
        "kind": "item",
        "text": "Sito web: biographylibrary.org"
      },
      {
        "kind": "paragraph",
        "text": "Associazione Biography Library — Lugano, Ticino, Svizzera"
      },
      {
        "kind": "heading",
        "text": "9. Legge applicabile"
      },
      {
        "kind": "paragraph",
        "text": "La presente Cookie Policy è regolata dalla legge svizzera (nLPD) e, per gli utenti residenti nell'Unione Europea, dal GDPR. Foro competente: Tribunali di Lugano, Ticino, Svizzera."
      },
      {
        "kind": "paragraph",
        "text": "Versione: 1.2 | 29 settembre 2026 | Licenza del documento: CC BY-SA 4.0 La versione italiana è quella legalmente vincolante."
      },
      {
        "kind": "paragraph",
        "text": "Biography Library è un archivio non-profit e open-source della memoria umana."
      },
      {
        "kind": "paragraph",
        "text": "Navigazione"
      },
      {
        "kind": "paragraph",
        "text": "Note legali"
      },
      {
        "kind": "paragraph",
        "text": "© 2026 Biography Library — Associazione svizzera senza scopo di lucro · Software: AGPL v3.0 · Contenuti pubblici: CC BY-NC-SA 4.0"
      }
    ],
    "en": [
      {
        "kind": "title",
        "text": "Cookie Policy"
      },
      {
        "kind": "version",
        "text": "Version 1.8 – 25 December 2026"
      },
      {
        "kind": "heading",
        "text": "1. What Are Cookies"
      },
      {
        "kind": "paragraph",
        "text": "Cookies are small text files that a website saves on your device when you visit it. They are used to make the site function correctly, remember your preferences and collect information about how the site is used."
      },
      {
        "kind": "paragraph",
        "text": "This Cookie Policy applies to the app at app.biographylibrary.org, where biographies are written and read. The app is in beta."
      },
      {
        "kind": "paragraph",
        "text": "The institutional site biographylibrary.org may use its own tools. This page describes the app, not WordPress."
      },
      {
        "kind": "heading",
        "text": "2. Hosting and Access Statistics"
      },
      {
        "kind": "paragraph",
        "text": "The website biographylibrary.org is hosted by Infomaniak SA (Switzerland). Infomaniak collects server access statistics through system logs — not through third-party tracking cookies or scripts. These logs record technical data such as anonymised IP address, pages visited, access time and browser type, exclusively for security purposes and aggregated traffic analysis."
      },
      {
        "kind": "paragraph",
        "text": "This data remains on Swiss infrastructure and is not shared with third parties."
      },
      {
        "kind": "heading",
        "text": "3. Cookies Present on the Website"
      },
      {
        "kind": "paragraph",
        "text": "The website biographylibrary.org uses exclusively necessary technical cookies. We do not use profiling cookies, advertising cookies or any third-party trackers of any kind."
      },
      {
        "kind": "heading",
        "text": "3.1 Sign-in session"
      },
      {
        "kind": "paragraph",
        "text": "Account sign-in is remembered through the cookie sb-<project-reference>-auth-token, set by Supabase to recognise you; it is not used for advertising or profiling. Technical cookies like this one do not require consent, only transparency: it stays active until you sign out or the session expires automatically."
      },
      {
        "kind": "heading",
        "text": "3.1 bis Long sign-in (optional)"
      },
      {
        "kind": "paragraph",
        "text": "If you choose “Stay signed in on this device”, we use two technical cookies: bl_device, which holds a random code used to reopen your session without a password, and bl_device_on, which only signals that long sign-in is active. They last 12 months and are renewed each time they are used. On our systems we keep a fingerprint of the code, the type of device, and the dates of connection and last use. You can disconnect any device in Settings; changing your password also disconnects them all. Unless you choose this option, these cookies are not created."
      },
      {
        "kind": "heading",
        "text": "3.2 Language"
      },
      {
        "kind": "paragraph",
        "text": "The chosen language, Italian, English, French, or German, is saved in the browser’s storage, together with other local preferences: the assistant on/off switch, the last editor mode used, whether the introduction has already been seen, onboarding status, and the voice preference. They stay on your device. They are not cookies."
      },
      {
        "kind": "paragraph",
        "text": "Voice recordings. While you speak, the recording is saved on your device so that you do not lose it if the app closes or the connection drops. To turn it into text we send it to Infomaniak, in Switzerland. If you choose an audio file you already have, our server in Switzerland receives it first, converts it and deletes it as soon as it has finished or, if you stop, within a few hours. We do not store the audio in our archive, except for the clips you authorise us in writing to keep. The copy on your device is deleted as soon as the text arrives, or after 30 days, the next time the biography is opened; you can delete it earlier. Someone using the same device and browser could access it."
      },
      {
        "kind": "heading",
        "text": "3.3 Echo’s voice"
      },
      {
        "kind": "paragraph",
        "text": "Echo’s voice, which reads the replies, the questions and the passages of the biography when you choose to hear them, is generated by a service in the European Union (France), which receives that text to do so. The assistant’s writing stays in Switzerland. This is not a cookie. It is temporary, until version 1 is published to the public."
      },
      {
        "kind": "heading",
        "text": "4. What We Do NOT Use"
      },
      {
        "kind": "paragraph",
        "text": "For explicit clarity:"
      },
      {
        "kind": "item",
        "text": "❌ No Google Analytics or other third-party analytics"
      },
      {
        "kind": "item",
        "text": "❌ No social media tracking pixels of any kind"
      },
      {
        "kind": "item",
        "text": "❌ No advertising or remarketing cookies"
      },
      {
        "kind": "item",
        "text": "❌ No behavioural profiling systems"
      },
      {
        "kind": "item",
        "text": "❌ No cross-site tracking"
      },
      {
        "kind": "item",
        "text": "❌ No tracking cookie is sent outside Switzerland. Echo’s spoken voice, if you use it, is generated in the European Union"
      },
      {
        "kind": "paragraph",
        "text": "Should we introduce traffic analytics tools in the future, we will use exclusively self-hosted solutions in Switzerland, with prior notice to users and an update to this policy."
      },
      {
        "kind": "heading",
        "text": "5. Legal Basis"
      },
      {
        "kind": "paragraph",
        "text": "The technical cookies listed in this policy do not require consent, as they are strictly necessary for the website to function and to provide the service requested by the user, pursuant to Swiss nFADP law and the GDPR for European users."
      },
      {
        "kind": "paragraph",
        "text": "As no profiling or marketing cookies are present, no cookie consent banner is shown to ordinary visitors of the public website."
      },
      {
        "kind": "heading",
        "text": "6. How to Manage Cookies"
      },
      {
        "kind": "paragraph",
        "text": "You can control and delete cookies through your browser settings:"
      },
      {
        "kind": "item",
        "text": "Chrome: Settings → Privacy and security → Cookies"
      },
      {
        "kind": "item",
        "text": "Firefox: Settings → Privacy & Security → Cookies and Site Data"
      },
      {
        "kind": "item",
        "text": "Safari: Preferences → Privacy → Manage Website Data"
      },
      {
        "kind": "item",
        "text": "Edge: Settings → Cookies and site permissions"
      },
      {
        "kind": "paragraph",
        "text": "Note: if you clear the browser’s storage, the language choice is lost on each visit. It is not a cookie."
      },
      {
        "kind": "heading",
        "text": "7. Future Updates"
      },
      {
        "kind": "paragraph",
        "text": "The cookies and local preferences already in use are described in Section 3. We remain committed to never introducing profiling or third-party tracking cookies."
      },
      {
        "kind": "item",
        "text": "Any new technical cookie will be added here, with its name, purpose and duration, before it is used"
      },
      {
        "kind": "item",
        "text": "Any substantial change will be flagged in the version history at the bottom of this policy"
      },
      {
        "kind": "item",
        "text": "We will never introduce advertising, remarketing, or behavioural profiling cookies"
      },
      {
        "kind": "item",
        "text": "Any future traffic-analytics tool would remain self-hosted in Switzerland, as already stated in Section 4"
      },
      {
        "kind": "paragraph",
        "text": "The platform will not use profiling or third-party tracking cookies, in line with the Non-Negotiable Principles of the Biography Library Manifesto and with the commitments stated in the Privacy Policy."
      },
      {
        "kind": "heading",
        "text": "8. Contact"
      },
      {
        "kind": "paragraph",
        "text": "For any questions regarding this Cookie Policy:"
      },
      {
        "kind": "item",
        "text": "Email: support@biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Recommended subject: Cookie Policy – [your matter]"
      },
      {
        "kind": "item",
        "text": "Website: biographylibrary.org"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library Association — Lugano, Ticino, Switzerland"
      },
      {
        "kind": "heading",
        "text": "9. Governing Law"
      },
      {
        "kind": "paragraph",
        "text": "This Cookie Policy is governed by Swiss law (nFADP) and, for users resident in the European Union, by the GDPR. Jurisdiction: Courts of Lugano, Ticino, Switzerland."
      },
      {
        "kind": "paragraph",
        "text": "Version: 1.2 | 29 September 2026 | Document licence: CC BY-SA 4.0 The Italian version is the legally binding version."
      },
      {
        "kind": "paragraph",
        "text": "Biography Library is a non-profit, open-source archive of human memory."
      },
      {
        "kind": "paragraph",
        "text": "Navigation"
      },
      {
        "kind": "paragraph",
        "text": "Legal"
      },
      {
        "kind": "paragraph",
        "text": "© 2026 Biography Library — Swiss non-profit association · Software: AGPL v3.0 · Public content: CC BY-NC-SA 4.0"
      }
    ],
    "fr": [
      {
        "kind": "title",
        "text": "Politique en matière de cookies"
      },
      {
        "kind": "version",
        "text": "Version 1.8 – 25 décembre 2026"
      },
      {
        "kind": "heading",
        "text": "1. Que sont les cookies"
      },
      {
        "kind": "paragraph",
        "text": "Les cookies sont de petits fichiers texte qu'un site web enregistre sur votre appareil lorsque vous le visitez. Ils sont utilisés pour faire fonctionner le site correctement, mémoriser vos préférences et collecter des informations sur la façon dont le site est utilisé."
      },
      {
        "kind": "paragraph",
        "text": "Cette politique en matière de cookies s’applique à l’app app.biographylibrary.org, où les biographies sont écrites et consultées. L’app est en version bêta."
      },
      {
        "kind": "paragraph",
        "text": "Le site institutionnel biographylibrary.org peut utiliser ses propres outils. Cette page décrit l’app, pas WordPress."
      },
      {
        "kind": "heading",
        "text": "2. Hébergement et statistiques d'accès"
      },
      {
        "kind": "paragraph",
        "text": "Le site web biographylibrary.org est hébergé par Infomaniak SA (Suisse). Infomaniak collecte des statistiques d'accès au serveur via des journaux système — et non via des cookies ou des scripts de suivi tiers. Ces journaux enregistrent des données techniques telles que l'adresse IP anonymisée, les pages visitées, l'heure d'accès et le type de navigateur, exclusivement à des fins de sécurité et d'analyse globale du trafic."
      },
      {
        "kind": "paragraph",
        "text": "Ces données restent sur l'infrastructure suisse et ne sont pas partagées avec des tiers."
      },
      {
        "kind": "heading",
        "text": "3. Cookies présents sur le site web"
      },
      {
        "kind": "paragraph",
        "text": "Le site web biographylibrary.org utilise exclusivement des cookies techniques nécessaires. Nous n'utilisons pas de cookies de profilage, de cookies publicitaires ou de traceurs tiers de quelque nature que ce soit."
      },
      {
        "kind": "heading",
        "text": "3.1 Session de connexion"
      },
      {
        "kind": "paragraph",
        "text": "La connexion au compte est mémorisée grâce au cookie sb-<référence-du-projet>-auth-token, défini par Supabase pour vous reconnaître ; il ne sert ni à la publicité ni au profilage. Les cookies techniques comme celui-ci ne nécessitent pas de consentement, seulement de la transparence : il reste actif jusqu'à votre déconnexion ou l'expiration automatique de la session."
      },
      {
        "kind": "heading",
        "text": "3.1 bis Connexion prolongée (facultative)"
      },
      {
        "kind": "paragraph",
        "text": "Si vous choisissez de rester connecté sur cet appareil, nous utilisons deux cookies techniques : bl_device, qui contient un code aléatoire permettant de rouvrir la session sans mot de passe, et bl_device_on, qui signale seulement que la connexion prolongée est active. Ils durent 12 mois et se renouvellent à chaque utilisation. Dans nos systèmes, nous conservons une empreinte du code, le type d'appareil et les dates de connexion et de dernière utilisation. Vous pouvez déconnecter chaque appareil dans les Paramètres ; changer de mot de passe les déconnecte tous. Sans votre choix, ces cookies ne sont pas créés."
      },
      {
        "kind": "heading",
        "text": "3.2 Langue"
      },
      {
        "kind": "paragraph",
        "text": "La langue choisie, italien, anglais, français ou allemand, est enregistrée dans la mémoire du navigateur, avec d'autres préférences locales : l'interrupteur de l'assistant, le dernier mode d'édition utilisé, le fait que l'introduction a déjà été vue, l'état de l'onboarding et la préférence de voix. Elles restent sur votre appareil. Ce ne sont pas des cookies."
      },
      {
        "kind": "paragraph",
        "text": "Enregistrements vocaux. Pendant que vous parlez, l'enregistrement est conservé sur votre appareil, afin de ne pas le perdre si l'app se ferme ou si la connexion manque. Pour le transformer en texte, nous l'envoyons à Infomaniak, en Suisse. Si vous choisissez un fichier audio déjà enregistré, notre serveur, en Suisse, le reçoit d'abord, le convertit et le supprime dès qu'il a terminé ou, si vous interrompez, en quelques heures. Nous ne conservons pas l'audio dans nos archives, sauf les extraits que vous nous autorisez par écrit à garder. La copie sur l'appareil est supprimée dès que le texte arrive, ou après 30 jours, à la prochaine ouverture de la biographie ; vous pouvez la supprimer avant. Une personne utilisant le même appareil et le même navigateur pourrait y accéder."
      },
      {
        "kind": "heading",
        "text": "3.3 Voix d’Echo"
      },
      {
        "kind": "paragraph",
        "text": "La voix d’Echo, qui lit les réponses, les questions et les passages de la biographie quand vous choisissez de les écouter, est produite par un service dans l’Union européenne (France), qui reçoit ce texte à cette fin. L’écriture de l’assistant reste en Suisse. Ce n’est pas un cookie. C’est temporaire, jusqu’à la publication au public de la version 1 finale."
      },
      {
        "kind": "heading",
        "text": "4. Ce que nous n'utilisons PAS"
      },
      {
        "kind": "paragraph",
        "text": "Pour plus de clarté :"
      },
      {
        "kind": "item",
        "text": "❌ Pas de Google Analytics ou d'autres outils d'analyse tiers"
      },
      {
        "kind": "item",
        "text": "❌ Pas de pixels de suivi de réseaux sociaux d'aucune sorte"
      },
      {
        "kind": "item",
        "text": "❌ Pas de cookies publicitaires ou de remarketing"
      },
      {
        "kind": "item",
        "text": "❌ Pas de systèmes de profilage comportemental"
      },
      {
        "kind": "item",
        "text": "❌ Pas de suivi intersites"
      },
      {
        "kind": "item",
        "text": "❌ Aucun cookie de suivi n’est envoyé hors de Suisse. La voix parlée d’Echo, si vous l’utilisez, est produite dans l’Union européenne"
      },
      {
        "kind": "paragraph",
        "text": "Si nous devions introduire des outils d'analyse de trafic à l'avenir, nous utiliserions exclusivement des solutions auto-hébergées en Suisse, avec un préavis aux utilisateurs et une mise à jour de cette politique."
      },
      {
        "kind": "heading",
        "text": "5. Base légale"
      },
      {
        "kind": "paragraph",
        "text": "Les cookies techniques listés dans cette politique ne nécessitent pas de consentement, car ils sont strictement nécessaires au fonctionnement du site web et à la fourniture du service demandé par l'utilisateur, conformément à la nLPD suisse et au RGPD pour les utilisateurs européens."
      },
      {
        "kind": "paragraph",
        "text": "Comme aucun cookie de profilage ou de marketing n'est présent, aucune bannière de consentement aux cookies n'est affichée aux visiteurs ordinaires du site web public."
      },
      {
        "kind": "heading",
        "text": "6. Comment gérer les cookies"
      },
      {
        "kind": "paragraph",
        "text": "Vous pouvez contrôler et supprimer les cookies via les paramètres de votre navigateur :"
      },
      {
        "kind": "item",
        "text": "Chrome: Paramètres → Confidentialité et sécurité → Cookies"
      },
      {
        "kind": "item",
        "text": "Firefox: Paramètres → Vie privée et sécurité → Cookies et données de sites"
      },
      {
        "kind": "item",
        "text": "Safari: Préférences → Confidentialité → Gérer les données de sites web"
      },
      {
        "kind": "item",
        "text": "Edge: Paramètres → Cookies et autorisations de site"
      },
      {
        "kind": "paragraph",
        "text": "Remarque : si vous effacez la mémoire du navigateur, le choix de langue se perd à chaque visite. Ce n’est pas un cookie."
      },
      {
        "kind": "heading",
        "text": "7. Mises à jour futures"
      },
      {
        "kind": "paragraph",
        "text": "Les cookies et préférences locales déjà utilisés sont décrits à la Section 3. Nous restons engagés à ne jamais introduire de cookies de profilage ou de suivi tiers."
      },
      {
        "kind": "item",
        "text": "Tout nouveau cookie technique sera ajouté ici, avec son nom, sa finalité et sa durée, avant d'être utilisé"
      },
      {
        "kind": "item",
        "text": "Tout changement substantiel sera signalé dans l'historique des versions, en bas de cette politique"
      },
      {
        "kind": "item",
        "text": "Nous n'introduirons jamais de cookies publicitaires, de remarketing ou de profilage comportemental"
      },
      {
        "kind": "item",
        "text": "Un éventuel outil d'analyse du trafic resterait auto-hébergé en Suisse, comme déjà indiqué à la Section 4"
      },
      {
        "kind": "paragraph",
        "text": "La plateforme n'utilisera pas de cookies de profilage ou de suivi tiers, conformément aux Principes non négociables du Manifeste de la Biography Library et aux engagements énoncés dans la Politique de confidentialité."
      },
      {
        "kind": "heading",
        "text": "8. Contact"
      },
      {
        "kind": "paragraph",
        "text": "Pour toute question concernant cette Politique relative aux cookies :"
      },
      {
        "kind": "item",
        "text": "E-mail: support@biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Objet recommandé: Politique relative aux cookies – [votre objet]"
      },
      {
        "kind": "item",
        "text": "Site web: biographylibrary.org"
      },
      {
        "kind": "paragraph",
        "text": "Association Biography Library — Lugano, Tessin, Suisse"
      },
      {
        "kind": "heading",
        "text": "9. Droit applicable"
      },
      {
        "kind": "paragraph",
        "text": "Cette Politique relative aux cookies est régie par le droit suisse (nLPD) et, pour les utilisateurs résidant dans l'Union européenne, par le RGPD. Juridiction : Tribunaux de Lugano, Tessin, Suisse."
      },
      {
        "kind": "paragraph",
        "text": "Version : 1.2 | 29 septembre 2026 | Licence du document : CC BY-SA 4.0 La version italienne est la version juridiquement contraignante."
      },
      {
        "kind": "paragraph",
        "text": "Biography Library est une archive à but non lucratif et open source de la mémoire humaine."
      },
      {
        "kind": "paragraph",
        "text": "Navigation"
      },
      {
        "kind": "paragraph",
        "text": "Mentions légales"
      },
      {
        "kind": "paragraph",
        "text": "© 2026 Biography Library — Association suisse à but non lucratif · Logiciel : AGPL v3.0 · Contenu public : CC BY-NC-SA 4.0"
      }
    ],
    "de": [
      {
        "kind": "title",
        "text": "Cookie-Richtlinie"
      },
      {
        "kind": "version",
        "text": "Version 1.8 – 25. Dezember 2026"
      },
      {
        "kind": "heading",
        "text": "1. Was sind Cookies"
      },
      {
        "kind": "paragraph",
        "text": "Cookies sind kleine Textdateien, die eine Website auf Ihrem Gerät speichert, wenn Sie diese besuchen. Sie werden verwendet, um die korrekte Funktion der Website zu gewährleisten, sich an Ihre Präferenzen zu erinnern und Informationen darüber zu sammeln, wie die Website genutzt wird."
      },
      {
        "kind": "paragraph",
        "text": "Diese Cookie-Richtlinie gilt für die App unter app.biographylibrary.org, wo Biografien geschrieben und gelesen werden. Die App ist in der Beta."
      },
      {
        "kind": "paragraph",
        "text": "Die institutionelle Website biographylibrary.org kann eigene Werkzeuge nutzen. Diese Seite beschreibt die App, nicht WordPress."
      },
      {
        "kind": "heading",
        "text": "2. Hosting und Zugriffsstatistiken"
      },
      {
        "kind": "paragraph",
        "text": "Die Website biographylibrary.org wird von der Infomaniak SA (Schweiz) gehostet. Infomaniak erfasst Server-Zugriffsstatistiken über Systemprotokolle — nicht über Tracking-Cookies oder Skripte von Drittanbietern. Diese Protokolle erfassen technische Daten wie die anonymisierte IP-Adresse, besuchte Seiten, Zugriffszeit und Browsertyp, ausschließlich zu Sicherheitszwecken und zur aggregierten Traffic-Analyse."
      },
      {
        "kind": "paragraph",
        "text": "Diese Daten verbleiben auf der Schweizer Infrastruktur und werden nicht an Dritte weitergegeben."
      },
      {
        "kind": "heading",
        "text": "3. Auf der Website vorhandene Cookies"
      },
      {
        "kind": "paragraph",
        "text": "Die Website biographylibrary.org verwendet ausschließlich notwendige technische Cookies. Wir verwenden keine Profiling-Cookies, Werbe-Cookies oder Tracker von Drittanbietern jeglicher Art."
      },
      {
        "kind": "heading",
        "text": "3.1 Anmeldesitzung"
      },
      {
        "kind": "paragraph",
        "text": "Die Anmeldung am Konto wird über das Cookie sb-<Projektreferenz>-auth-token gespeichert, das von Supabase gesetzt wird, um Sie wiederzuerkennen; es dient nicht der Werbung oder der Profilbildung. Technische Cookies wie dieses erfordern keine Einwilligung, nur Transparenz: es bleibt aktiv, bis Sie sich abmelden oder die Sitzung automatisch abläuft."
      },
      {
        "kind": "heading",
        "text": "3.1 bis Lange Anmeldung (freiwillig)"
      },
      {
        "kind": "paragraph",
        "text": "Wenn Sie auf diesem Gerät angemeldet bleiben möchten, verwenden wir zwei technische Cookies: bl_device enthält einen zufälligen Code, mit dem die Sitzung ohne Passwort wieder geöffnet wird; bl_device_on zeigt nur an, dass die lange Anmeldung aktiv ist. Sie gelten 12 Monate und werden bei jeder Nutzung erneuert. In unseren Systemen speichern wir einen Fingerabdruck des Codes, den Gerätetyp sowie das Datum der Verbindung und der letzten Nutzung. Sie können jedes Gerät in den Einstellungen trennen; eine Passwortänderung trennt alle. Ohne Ihre Wahl werden diese Cookies nicht angelegt."
      },
      {
        "kind": "heading",
        "text": "3.2 Sprache"
      },
      {
        "kind": "paragraph",
        "text": "Die gewählte Sprache, Italienisch, Englisch, Französisch oder Deutsch, wird im Speicher des Browsers gespeichert, zusammen mit weiteren lokalen Einstellungen: dem Assistenten-Schalter, dem zuletzt verwendeten Editor-Modus, ob die Einführung bereits gesehen wurde, dem Onboarding-Status und der Sprachausgabe-Präferenz. Sie bleiben auf Ihrem Gerät. Das sind keine Cookies."
      },
      {
        "kind": "paragraph",
        "text": "Sprachaufnahmen. Während Sie sprechen, wird die Aufnahme auf Ihrem Gerät gespeichert, damit sie nicht verloren geht, wenn sich die App schliesst oder die Verbindung fehlt. Zur Umwandlung in Text senden wir sie an Infomaniak in der Schweiz. Wenn Sie eine bereits vorhandene Audiodatei wählen, empfängt sie zuerst unser Server in der Schweiz, wandelt sie um und löscht sie, sobald er fertig ist, oder, wenn Sie abbrechen, innerhalb weniger Stunden. Wir speichern den Ton nicht in unserem Archiv, ausser den Ausschnitten, deren Aufbewahrung Sie uns schriftlich erlauben. Die Kopie auf dem Gerät wird gelöscht, sobald der Text da ist, oder nach 30 Tagen beim nächsten Öffnen der Biografie; Sie können sie früher löschen. Wer dasselbe Gerät und denselben Browser benutzt, könnte darauf zugreifen."
      },
      {
        "kind": "heading",
        "text": "3.3 Echos Stimme"
      },
      {
        "kind": "paragraph",
        "text": "Die Stimme von Echo, die Antworten, Fragen und Stellen der Biografie vorliest, wenn Sie sie anhören möchten, wird von einem Dienst in der Europäischen Union (Frankreich) erzeugt, der dafür diesen Text erhält. Das Schreiben des Assistenten bleibt in der Schweiz. Das ist kein Cookie. Es ist vorübergehend, bis die finale Version 1 für die Öffentlichkeit veröffentlicht wird."
      },
      {
        "kind": "heading",
        "text": "4. Was wir NICHT verwenden"
      },
      {
        "kind": "paragraph",
        "text": "Zur ausdrücklichen Klarstellung:"
      },
      {
        "kind": "item",
        "text": "❌ Kein Google Analytics oder andere Analysen von Drittanbietern"
      },
      {
        "kind": "item",
        "text": "❌ Keine Social-Media-Tracking-Pixel jeglicher Art"
      },
      {
        "kind": "item",
        "text": "❌ Keine Werbe- oder Remarketing-Cookies"
      },
      {
        "kind": "item",
        "text": "❌ Keine Systeme zur Erstellung von Verhaltensprofilen"
      },
      {
        "kind": "item",
        "text": "❌ Kein seitenübergreifendes Tracking"
      },
      {
        "kind": "item",
        "text": "❌ Kein Tracking-Cookie wird außerhalb der Schweiz gesendet. Echos gesprochene Stimme wird, wenn Sie sie nutzen, in der Europäischen Union erzeugt"
      },
      {
        "kind": "paragraph",
        "text": "Sollten wir in Zukunft Tools zur Traffic-Analyse einführen, werden wir ausschließlich selbst gehostete Lösungen in der Schweiz verwenden, mit vorheriger Benachrichtigung der Nutzer und einer Aktualisierung dieser Richtlinie."
      },
      {
        "kind": "heading",
        "text": "5. Rechtsgrundlage"
      },
      {
        "kind": "paragraph",
        "text": "Die in dieser Richtlinie aufgeführten technischen Cookies erfordern keine Zustimmung, da sie für das Funktionieren der Website und die Bereitstellung des vom Nutzer angeforderten Dienstes gemäß dem Schweizer revDSG und der DSGVO für europäische Nutzer zwingend erforderlich sind."
      },
      {
        "kind": "paragraph",
        "text": "Da keine Profiling- oder Marketing-Cookies vorhanden sind, wird normalen Besuchern der öffentlichen Website kein Cookie-Zustimmungsbanner angezeigt."
      },
      {
        "kind": "heading",
        "text": "6. Verwaltung von Cookies"
      },
      {
        "kind": "paragraph",
        "text": "Sie können Cookies über Ihre Browsereinstellungen kontrollieren und löschen:"
      },
      {
        "kind": "item",
        "text": "Chrome: Einstellungen → Datenschutz und Sicherheit → Cookies"
      },
      {
        "kind": "item",
        "text": "Firefox: Einstellungen → Datenschutz & Sicherheit → Cookies und Website-Daten"
      },
      {
        "kind": "item",
        "text": "Safari: Einstellungen → Datenschutz → Webseitendaten verwalten"
      },
      {
        "kind": "item",
        "text": "Edge: Einstellungen → Cookies und Websiteberechtigungen"
      },
      {
        "kind": "paragraph",
        "text": "Hinweis: Wenn Sie den Speicher des Browsers löschen, geht die Sprachwahl bei jedem Besuch verloren. Das ist kein Cookie."
      },
      {
        "kind": "heading",
        "text": "7. Zukünftige Aktualisierungen"
      },
      {
        "kind": "paragraph",
        "text": "Die bereits verwendeten Cookies und lokalen Einstellungen sind in Abschnitt 3 beschrieben. Wir verpflichten uns weiterhin, niemals Profiling- oder Drittanbieter-Tracking-Cookies einzuführen."
      },
      {
        "kind": "item",
        "text": "Jedes neue technische Cookie wird hier mit Name, Zweck und Dauer ergänzt, bevor es verwendet wird"
      },
      {
        "kind": "item",
        "text": "Jede wesentliche Änderung wird im Versionsverlauf am Ende dieser Richtlinie vermerkt"
      },
      {
        "kind": "item",
        "text": "Wir werden niemals Werbe-, Remarketing- oder Verhaltensprofiling-Cookies einführen"
      },
      {
        "kind": "item",
        "text": "Ein künftiges Analyse-Tool für den Datenverkehr würde weiterhin selbst gehostet in der Schweiz betrieben, wie bereits in Abschnitt 4 angegeben"
      },
      {
        "kind": "paragraph",
        "text": "Die Plattform wird keine Profiling- oder Drittanbieter-Tracking-Cookies verwenden, im Einklang mit den nicht verhandelbaren Prinzipien des Manifests der Biography Library und den in der Datenschutzrichtlinie dargelegten Verpflichtungen."
      },
      {
        "kind": "heading",
        "text": "8. Kontakt"
      },
      {
        "kind": "paragraph",
        "text": "Bei Fragen zu dieser Cookie-Richtlinie:"
      },
      {
        "kind": "item",
        "text": "E-Mail: support@biographylibrary.org"
      },
      {
        "kind": "item",
        "text": "Empfohlener Betreff: Cookie-Richtlinie – [Ihr Anliegen]"
      },
      {
        "kind": "item",
        "text": "Website: biographylibrary.org"
      },
      {
        "kind": "paragraph",
        "text": "Biography Library Association — Lugano, Tessin, Schweiz"
      },
      {
        "kind": "heading",
        "text": "9. Anwendbares Recht"
      },
      {
        "kind": "paragraph",
        "text": "Diese Cookie-Richtlinie unterliegt Schweizer Recht (nDSG) und, für in der Europäischen Union ansässige Nutzer, der DSGVO. Gerichtsstand: Gerichte von Lugano, Tessin, Schweiz."
      },
      {
        "kind": "paragraph",
        "text": "Version: 1.2 | 29. September 2026 | Dokumentenlizenz: CC BY-SA 4.0 Die italienische Version ist die rechtlich bindende Version."
      },
      {
        "kind": "paragraph",
        "text": "Biography Library ist ein gemeinnütziges Open-Source-Archiv der menschlichen Erinnerung."
      },
      {
        "kind": "paragraph",
        "text": "Navigation"
      },
      {
        "kind": "paragraph",
        "text": "Rechtliches"
      },
      {
        "kind": "paragraph",
        "text": "© 2026 Biography Library — Schweizer gemeinnütziger Verein · Software: AGPL v3.0 · Öffentliche Inhalte: CC BY-NC-SA 4.0"
      }
    ]
  }
};
