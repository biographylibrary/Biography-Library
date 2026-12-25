# Revisione del percorso delle biografie

25 dicembre 2026, versione controllata `2026.12.25-1900` (commit 21e763c). Nessuna correzione è stata applicata.

Legenda della verifica: **P** = riprodotto eseguendo il codice vero con dati finti; **L** = dimostrato leggendo il codice.

## Stato al 25 dicembre 2026

I 30 difetti sono corretti nella richiesta di modifica del 25 dicembre 2026. I test automatici, i controlli e la compilazione passano. Per il n. 10 serve anche la migrazione `20261229100000_biography_exports_private.sql`, da applicare **dopo** la pubblicazione dell'app.

Corretti in più, trovati durante il lavoro:

- i numeri degli elenchi sparivano nei file di testo («1946. ...» perdeva l'anno);
- eliminando l'account restavano in archivio PDF, testo e Word;
- una biografia bloccata mentre lavorava il controllo automatico andava online lo stesso.

Limiti che restano:

- un file Word con un elenco che parte da un numero diverso da 1 si importa partendo da 1;
- in un PDF importato, un trattino vero a fine riga può sparire («italo-svizzero»), e in un documento di una o due pagine restano i numeri di pagina;
- il carattere del libro non ha emoji, giapponese o arabo: ora l'autore lo sa prima;
- se dieci biografie falliscono ogni giorno nella creazione dei file, le altre in attesa non vengono riprovate;
- i file delle biografie già pubblicate restano quelli vecchi finché non si lancia `scripts/regenerate-exports.ts`.

Da provare dal vivo: importazione di un PDF sul server, finestra di esportazione a misura di telefono, una pubblicazione completa.

## Gravi

| # | Difetto | Dove | Verifica |
| - | ------- | ---- | -------- |
| 1 | L'importazione di un PDF con testo fallisce: la lettura svuota i dati e la copertina non trova più il file. Provato con Node 24; il server usa Node 20, non provato. | `lib/server/read-import-pdf.ts:77-105` | P |
| 2 | Un anno a inizio riga («1946. Nacque...») diventa un elenco e, salvato, diventa «1.». L'anno sparisce. Due elenchi vicini possono bloccare il foglio in sola lettura. | `lib/archive-markdown.ts:532` | P |
| 3 | Se la biografia torna in bozza, si corregge e si invia direttamente, online c'è il testo nuovo; file di testo, Word e archivio usano il vecchio `final_version`. Dopo una riapertura resta scaricabile il vecchio PDF. | `lib/server/biography-reopen.ts:61`, `app/api/review/submit/route.ts:134`, `lib/server/archive-package-store.ts:59` | P (PDF: L) |
| 4 | L'archivio di conservazione non riceve le versioni successive dopo riapertura e ripubblicazione; con l'approvazione di una persona spesso non riceve nulla. | `lib/archive-package.ts:186` | P (approvazione umana: L) |
| 5 | Una biografia bloccata dallo staff si può inviare e pubblicare. | `app/api/review/submit/route.ts:80` | P con database simulato |
| 6 | Il PDF finale nasce prima della pubblicazione e non viene rifatto: data e indirizzo permanente risultano «sconosciuti», e l'identificativo quando manca nella bozza (8 bozze su 20, traduzioni comprese). Vale anche per testo e Word. | `app/api/publication/approve-final-pdf/route.ts:121` | L |
| 7 | Una foto che non si scarica viene saltata senza errore anche nel PDF finale; se è la prima di una coppia, sparisce anche la seconda. Lo stesso silenzio vale per dedica, prefazione ed epilogo. | `lib/pdf-export.ts` (`renderGalleryPhotosForSection`, `fetchBookStructure`) | P (parti del libro: L) |
| 8 | Il testo prima del primo titolo si perde nell'importazione, senza avviso. | `lib/text-import-parser.ts:61` | P |
| 9 | Dalla pagina di lettura, senza PDF finale, il libro esce senza racconto. | `app/biography/[id]/view/page.tsx:444` | P |
| 10 | PDF, testo, Word e copertina stanno in un archivio pubblico anche per le biografie private e restano lì se si torna privati. | `lib/server/permanence-stored-exports.ts:148`, `lib/server/final-pdf-artifacts.ts:192` | L |

## Medi: importazione e testo

| # | Difetto | Dove | Verifica |
| - | ------- | ---- | -------- |
| 11 | RTF: paragrafi, titoli e grassetto spariscono, tutto in un blocco. | `lib/import/html-normalizer.ts:79` | P |
| 12 | Testo incollato nella finestra di importazione: righe attaccate, `&` e `<` mostrati come codici. | `components/editor/import-text-dialog.tsx:483` | P, senza appunti veri |
| 13 | File di testo vecchi (Windows-1252): lettere accentate distrutte. | `lib/text-import-parser.ts:254` | P |
| 14 | Un a capo dentro un paragrafo di Word spezza la frase in più paragrafi e toglie il grassetto. | `lib/editor-content-clean.ts:84` | P |
| 15 | PDF, dopo aver corretto il n. 1: colonne mescolate, numeri di pagina nelle frasi, parole sillabate non ricomposte, grassetto e titoli persi. | `lib/import/pdf-text.ts` | P |
| 16 | Foto di un file Word tolte senza avviso. | importazione docx | P |
| 17 | «Con affetto,» seguito da `--` diventa un titolo; emoji composte divise; `#` finale di un titolo perso. | `lib/archive-markdown.ts:34, 65` | P |

## Medi: PDF, Word e archivio

| # | Difetto | Dove | Verifica |
| - | ------- | ---- | -------- |
| 18 | Il paragrafo che continua alla pagina seguente diventa grigio. | `lib/pdf/semantic-html-renderer.ts`, dopo il cambio pagina | P |
| 19 | Emoji, frecce e scritture non latine dentro il testo spariscono senza avviso. | caratteri Noto Serif | P |
| 20 | Un PDF di solo testo pesa 10 MB; compresso ne peserebbe circa 0,2. | `new jsPDF` senza compressione | P |
| 21 | Dedica o epigrafe lunga esce dalla pagina; la fonte dell'epigrafe non va a capo. | `addDedicationPage`, `addEpigraphPage` | P |
| 22 | Elenchi annidati confusi; numero di pagina disegnato due volte dopo un cambio pagina. | `semantic-html-renderer.ts` | P |
| 23 | Copertina personale deformata se le proporzioni sono diverse; il testo dice «A5» ma la misura è B5. | `drawFullBleedCustomCover` | L |
| 24 | Retro di copertina sempre «All rights reserved» e «proprietà esclusiva», anche con licenza Creative Commons (12 biografie su 32). | `drawBackCover` | P |
| 25 | Word: «By Anna» e data nel formato del browser in ogni lingua; mancano dedica, prefazione, epilogo e indirizzi dei collegamenti. | `lib/export-utils.ts:366` | P |
| 26 | Nomi dei file: «Größe & città» diventa `gr--e---citt-`; un titolo in cirillico solo trattini. | `lib/export-utils.ts`, `lib/pdf-export.ts` | P |
| 27 | Titoli dei capitoli in inglese nel PDF delle vecchie biografie a sezioni (4 bozze). | `getSections` | P |
| 28 | Archivio bloccato dopo un errore di rete a metà deposito. | `lib/server/archive-package-store.ts:337` | P |
| 29 | Dopo una revisione dell'originale non parte l'avviso sulle traduzioni né la nuova finestra di 30 giorni dei memorial. | `lib/server/review-submit-pipeline.ts:817` | P |
| 30 | Dalla fase «revisione PDF» non c'è un pulsante per tornare indietro; una traduzione già pubblicata non si può eliminare. | `app/biography/[id]/edit/page.tsx:2541, 2512` | L |

## Che cosa funziona

File di testo moderni, Word con stili, elenchi e tabelle, riconoscimento delle scansioni, andata e ritorno del testo con accenti e simboli, 300 000 caratteri senza perdite, titoli lunghi in copertina, memorial in tedesco, libro di 129 pagine, foto con didascalie.

## Non controllato

iPhone, Safari e Firefox; finestra di esportazione a misura di telefono; appunti veri; file prodotti da Microsoft Word; file vicini ai limiti di peso; una pubblicazione completa dal vivo.
