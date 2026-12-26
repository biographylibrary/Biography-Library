# Prove

## Automatiche

```bash
npm run check                     # tutto quello che fa la CI, meno il build
npx vitest run lib/__tests__/x    # solo i file che servono
```

I test stanno in una cartella `__tests__` accanto al codice. L'ambiente è Node; un test di componenti apre con `// @vitest-environment jsdom`.

Le prove su migrazioni, permessi e regole di accesso (`lib/server/__tests__/db/`) girano su PGlite, un Postgres in memoria: `harness.ts` prepara le tabelle e i ruoli `anon`, `authenticated` e `service_role`. Non toccano nessun database vero.

## Con i modelli veri

Gli script `scripts/prova-*.ts` chiamano Infomaniak e consumano credito: si lanciano a mano quando si cambia un modello o un'istruzione. L'uso è scritto in testa a ogni file.

## A mano, prima di una pubblicazione importante

I cinque percorsi da provare sono in [`docs/BETA_RELEASE_CHECKLIST.md`](docs/BETA_RELEASE_CHECKLIST.md). Per il percorso fino al PDF:

1. Editor: foto con layout `cover` o `cover_a5`, titolo, autore e testo.
2. «Revisione finale», poi avvio della fase PDF.
3. Scaricare una bozza: filigrana su ogni pagina, copertina senza distorsioni, pagina del copyright solo se attivata.
4. Facoltativo, il controllo finale: dà suggerimenti e non blocca.
5. Approvare il PDF: il testo si blocca, parte il controllo, poi la scheda è pubblicata o passa a una persona.

Con un account di prova fermarsi prima del punto 5 in produzione: pubblicare emette un identificativo UM permanente.

## Catalogo dimostrativo

`node scripts/seed-demo-catalog.mjs` crea otto biografie pubbliche, un'autobiografia e un memorial per lingua, con account `demo-*@biographylibrary.test`. La password è casuale e viene mostrata alla fine. Gli script dimostrativi si rifiutano di scrivere in produzione, salvo `--produzione`.
