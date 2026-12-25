# Istruzioni per gli agenti

Regole che valgono per Claude Code, Cursor e chiunque altro scriva codice qui.

## Variabili d'ambiente

`.env.example` è l'elenco documentato di ogni variabile che il progetto legge. Non è un riassunto né un esempio parziale: `npm run check:env` lo confronta con il codice e la CI fallisce se i due divergono.

Quando aggiungi, rinomini o togli una chiave, va scritta in tutti i posti che servono, non solo in quello che ti serve adesso.

| # | Dove | Nota |
| - | ---- | ---- |
| 1 | `.env.local` | La tua macchina. Mai versionato. |
| 2 | `.env.example` | L'elenco documentato. Commenta la riga se la chiave è facoltativa: una chiave commentata conta comunque come documentata. |
| 3 | `/opt/bl-app/.env` su Jelastic | Produzione. Si imposta a mano via SSH, poi serve un nuovo deploy. Per le `NEXT_PUBLIC_*` non basta riavviare: Next.js le incorpora nel codice durante `next build`, quindi il valore entra in vigore solo con una nuova immagine. |
| 4 | Segreti delle Edge Function Supabase | Solo per le chiavi lette da `supabase/functions/*`, che girano su Deno e usano `Deno.env.get`. |
| 5 | `.github/workflows/ci.yml` | Solo le `NEXT_PUBLIC_*` necessarie al build, con valori segnaposto. |
| 6 | `Dockerfile` e `deploy.yml` | **Solo le `NEXT_PUBLIC_*`**, come `ARG` piu' `ENV` nel Dockerfile e come `--build-arg` nel deploy. Il `.dockerignore` tiene il `.env` fuori dal contesto di build, quindi una chiave pubblica che non passa di qui finisce vuota nel pacchetto, senza errori. `npm run check:env` verifica anche questo. |
| 7 | Secret GitHub Actions in `.github/workflows/deploy.yml` | `JELASTIC_HOST`, `JELASTIC_USER`, `JELASTIC_SSH_KEY`, `JELASTIC_PORT`. Servono solo all’SSH del deploy. Non sono variabili dell’app: **non** vanno in `.env.example`. |

I punti 1, 2 e 5 sono verificati automaticamente. Il punto 6 (`NEXT_PUBLIC_*` in Dockerfile/deploy) è verificato da `check:env`. I punti 3 e 4 sono manuali e falliscono in silenzio: una chiave dimenticata lì non fa cadere l'applicazione, spegne una funzione senza dirlo a nessuno. Il punto 7 non è una variabile dell'app. Quando una modifica tocca una chiave usata in produzione o da una Edge Function, dillo esplicitamente all'utente nel riepilogo, perché quell'azione può farla solo lui.

Non scrivere mai valori reali in `.env.example`: solo segnaposto. Non leggere né stampare il contenuto di `.env.local`.

Se una chiave è letta in modo indiretto, cioè il suo nome è una stringa in una mappa risolta a runtime come in `lib/agents/models.ts`, aggiungi quel file a `DYNAMIC_LOOKUP_FILES` in `scripts/check-env.mjs`, altrimenti il controllo la segnalerà come documentata ma non usata.

## Codice morto

`npm run check:dead` (knip) segnala i file che nessuno importa, ed è uno step della CI. Serve a intercettare una classe precisa di errore: un modulo scritto, documentato e mai collegato, che sembra vivo a ogni controllo tranne questo. È così che `lib/um-id-url.ts` è rimasto orfano per settimane mentre la sua variabile d'ambiente risultava regolarmente usata.

L'elenco `ignore` in `knip.jsonc` contiene un arretrato di file già orfani al 20 settembre 2026, congelato perché il controllo funzioni da subito sui file nuovi. Non è un'assoluzione: quando sistemi uno di quei file, togli la sua riga. Non aggiungere righe nuove a quell'elenco per far passare la CI, perché è esattamente il comportamento che il controllo esiste per impedire.

## Avviso delle novità

L'informativa privacy e i Termini promettono un avviso agli utenti a ogni modifica sostanziale delle caratteristiche dell'app, del trattamento dei dati o dei testi legali. L'avviso appare nella Home e nasce da `lib/whats-new.ts`.

Quando una modifica è sostanziale, aggiungi in cima all'elenco `NEWS` una voce nelle quattro lingue, **nella stessa richiesta di modifica**: che cosa cambia per chi usa l'app, in frasi semplici, senza termini tecnici. È sostanziale una funzione nuova o tolta, un percorso abituale che cambia, un nuovo uso dei dati o un nuovo fornitore. Non lo sono correzioni di difetti e ritocchi grafici: troppi avvisi e nessuno li legge più.

Il campo `at` è il momento previsto della pubblicazione. Nel riepilogo di' sempre all'utente se hai aggiunto l'avviso o perché non serve. Se la modifica tocca l'informativa in modo sostanziale, l'avviso da solo non basta: i testi promettono anche un'accettazione esplicita. In quel caso cambia `LEGAL_ACCEPTANCE_VERSION` in `lib/legal/acceptance.ts` e riscrivi `acceptance.points` nelle quattro lingue: a ogni account ricompare la richiesta.

## Specifica dell'identificativo UM

`docs/UM-IDENTIFIER-SPEC.md` è una specifica pubblica e depositata, non documentazione interna. I vettori di prova della sezione 7 sono vincolanti: se un test fallisce, l'errore è nel codice e va corretto lì, mai adattando il vettore atteso. Il formato, l'alfabeto e l'algoritmo di controllo non si modificano, e gli identificativi già emessi non si rigenerano.

## Knowledge base e manuale Aiuto

- Sorgente fatti: `docs/PLATFORM_KB.md` (EN) e `docs/PLATFORM_KB.{it,fr,de}.md` (marcatori `<!-- public-title: … -->` e `<!-- internal -->…<!-- /internal -->`). Stessa Version e stesse chiavi `##` in tutte le lingue.
- Dopo ogni modifica: `npm run kb:sync` (sezioni RAG, manuali pubblici per lingua, `manual-meta.json`, `public/llms.txt`). In CI: `npm run kb:sync:check`.
- Echo riceve il testo completo (blocchi internal inclusi). Il manuale scaricabile da Aiuto esclude gli internal e segue la lingua dell’interfaccia.
- Preferenza «funzioni IA»: solo via `POST /api/profile/ai-features` (purge memoria Echo su tutte le biografie dell’utente allo spegnimento).
