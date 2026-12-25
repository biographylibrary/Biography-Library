# Piano per il racconto a voce

Decisioni approvate il 24 dicembre 2026. Le fasi 0 e 1 sono scritte sul ramo `feat/audio-fase-0`, non ancora pubblicate.

## Principi

Il racconto a voce è pensato prima di tutto per il telefono e per le persone anziane: pulsanti grandi, spiegazioni semplici, una cosa alla volta. La trascrizione usa solo Whisper su Infomaniak. Mistral resta soltanto per la voce di Echo, che in «Racconta» legge anche le domande e la biografia.

## Fase 0: basi della trascrizione

Scritta sul ramo `feat/audio-fase-0`, da pubblicare. Il testo dei racconti non entra più nei registri tecnici, Whisper riceve la lingua del testo e ci sono limiti d'uso per autore. Per attivarla servono la pubblicazione dell'app e la ridistribuzione della funzione `audio-transcription`. Resta da provare con una voce vera.

## Fase 1: registrazione sicura e accesso lungo

Scritta, da pubblicare. Prima dell'app va applicata la migrazione `20261224100000_trusted_devices.sql`. Restano da fare le prove su iPhone e Android veri e l'aggiornamento dell'informativa sui cookie, che oggi non cita i due nuovi cookie tecnici né la copia della voce sul telefono.

La registrazione si salva sul telefono mentre si parla e parte verso il server appena c'è rete. Si parla senza interruzioni fino a 60 minuti: l'app divide l'audio nelle pause, ogni 4-5 minuti, e a Echo arriva un unico racconto. L'accesso, preparato da un familiare o da chi assiste, dura 12 mesi e si rinnova a ogni uso, con un cookie impostato dal server. Servono un modo per scollegare un telefono perso e una conferma prima di pubblicare o cancellare. Su iPhone l'app va installata prima di accedere.

## Fase 2: schermata «Racconta» e percorso di Echo (scritta, da pubblicare)

Echo mostra una domanda alla volta, scritta in grande, con «Racconta», «Un'altra domanda» e «Ne parlo dopo». Il percorso parte dai nove temi di `BIOGRAPHY_SECTIONS`, con 6-8 domande ciascuno. Il punto raggiunto si salva nell'account e si riprende a ogni sessione.

I memorial hanno domande proprie (`lib/story/memorial-questions.ts`), con le stesse chiavi e gli stessi capitoli.

La scelta tra «Racconta» (semplificata) e «Scrivi e racconta» (esperto) si fa nella Home a ogni apertura. In «Racconta» si cambia da Impostazioni.

In «Racconta» la trascrizione fedele entra nel foglio dopo la rilettura, senza passare da una bozza di Echo: le sue risposte si fermano a circa 1500 parole, cioè una decina di minuti di parlato.

I nove temi diventano capitoli e ogni racconto va nel suo. Si rilegge un capitolo alla volta o tutta la biografia, anche ad alta voce con la voce di Echo (Mistral, Francia) nelle quattro lingue; le voci del dispositivo restano di riserva. Sotto ogni brano si può dire che cosa correggere, aggiungere, raccontare di nuovo o eliminare: Echo mostra il prima e il dopo e cambia solo con «Va bene così». Stile, ordine delle frasi e foto restano in «Scrivi e racconta».

## Fase 3: importazione dei file audio (scritta, da pubblicare)

Si accettano i formati più comuni dei telefoni, fino a 2 ore e 300 MB. Il file arriva al server a pezzi da 900 kB, così resta sotto il limite di nginx e una rete debole non lo fa ricominciare. Il server lo converte con ffmpeg in Opus mono a 32 kbit/s e lo divide tra 4 e 5 minuti, nel mezzo secondo più silenzioso. Il taglio cade nella pausa, quindi non serve la sovrapposizione prevista all'inizio, che avrebbe ripetuto qualche parola. Le parti tornano sul telefono e seguono la stessa strada di una registrazione, copia di sicurezza compresa.

In «Racconta» il testo risponde alla domanda aperta. In «Scrivi e racconta» entra intero nel foglio dalla finestra di importazione, senza passare dalle bozze di Echo.

## Fase 4: conservazione di brani di voce (scritta, da pubblicare)

Con il consenso scritto dell'autore si conservano 3-5 brani, per 2-3 minuti in tutto. I brani non si utilizzano e non si chiede l'autorizzazione a un campionamento della voce. Il testo del consenso deve parlare solo di conservazione. Un uso futuro diverso richiederà un nuovo consenso: chi nel frattempo è morto non potrà darlo. Senza consenso non si conserva nulla.

## A parte: banner per donazioni e soci

Il banner è evidente e si può chiudere. Riappare a ogni nuova sessione, cioè ogni volta che si riapre l'app, finché la persona non dona o non diventa socia. Non compare durante una registrazione. Porta alla pagina `/support-us`. Chi ha donato o si è associato lo segna lo staff in Amministrazione, Utenti. Compare solo quando la pagina «Sostienici» è accesa. Scritto, da pubblicare.

## A parte: regola dei 6 mesi

La biografia va terminata entro 6 mesi e dopo non può restare privata. L'app avvisa a 3, 5 e 6 mesi. Alla scadenza sceglie l'autore: pubblica, condivisa con chi ha il link, oppure una proroga. La condivisione non è mai automatica. Se l'autore non risponde, la biografia va in pausa: resta leggibile a lui ed esportabile, ma non modificabile finché non decide. L'app invita con gentilezza a renderla pubblica.

Per chi è già iscritto i 6 mesi partono dall'accettazione delle nuove condizioni. Prima di attivare la regola vanno aggiornati i testi legali, che oggi permettono di restare privati senza scadenza. Proroga di 6 mesi, una sola volta; lo staff può concederne altre per malattia o lutto. Scritta, da pubblicare insieme ai testi legali (voce 18 delle proposte).

## Ultima fase: pagina per donazioni e iscrizioni

La pagina `/support-us` è scritta ma spenta: finché mancano `SUPPORT_PAGE_LIVE=true` e un IBAN valido sul server, resta il segnaposto. Si accende quando il conto è aperto. I testi promettono che nessuno chiede denaro mentre si scrive: il banner non va quindi mostrato nell'editor né in «Racconta».
