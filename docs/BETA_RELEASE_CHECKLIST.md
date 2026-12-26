# Checklist di rilascio

Ordine: **unione → migrazioni → variabili → deploy → prove**. Come si fa ogni passo è scritto in [`DEPLOYMENT.md`](../DEPLOYMENT.md); qui c'è solo che cosa spuntare.

## 1. Codice

- [ ] `npm run check` e `npm run build` senza errori, CI verde, unione su `main` con una richiesta di modifica
- [ ] Guida piattaforma modificata: `npm run kb:sync`
- [ ] Modifica sostanziale per chi usa l'app: voce in `lib/whats-new.ts`

## 2. Migrazioni

- [ ] File nuovi letti riga per riga e conferma esplicita prima di applicarli in produzione
- [ ] Deciso per ciascuno se va **prima** o **dopo** il deploy: il codice già online deve continuare a funzionare
- [ ] Versione registrata allineata al nome del file

## 3. Variabili ed Edge Functions

- [ ] Chiavi nuove in `/opt/bl-app/.env` prima del deploy (`scripts/verify-jelastic-env.sh` mostra che cosa manca)
- [ ] Edge Functions modificate ridistribuite a mano, con i loro segreti
- [ ] Lavori pianificati nuovi aggiunti al crontab

## 4. Deploy

- [ ] Workflow «deploy» verde: controlla da solo che l'app risponda su `/api/version` e, se non risponde, rimette la versione di prima
- [ ] Guida modificata: indice di Echo aggiornato da `/admin` (o `npm run kb:seed`)

## 5. Cinque percorsi da provare

Con account di prova, senza pubblicare biografie finte.

| # | Percorso | Che cosa verificare |
|---|---|---|
| 1 | Registrazione | Email di conferma nella lingua giusta, poi `/waitlist` con la sola data di registrazione |
| 2 | Accesso | Account attivo: dashboard, oppure `/onboarding` se manca la biografia. In attesa: `/waitlist` |
| 3 | Editor | Il testo resta dopo aver ricaricato; Echo, grammatica e voce rispondono |
| 4 | Verso la pubblicazione | Percorso PDF di [`TESTING.md`](../TESTING.md) fino all'approvazione esclusa |
| 5 | Lettura pubblica | Catalogo, pagina di lettura, «Leggi in», collegamento privato con token |

- [ ] Staff: coda di revisione raggiungibile; `GET /api/admin/users` senza accesso risponde 401

## 6. Prima dell'apertura pubblica

- [ ] Gli avvisi di `kb:sync` sulle traduzioni incomplete diventano un blocco in CI
- [ ] Rilettura da madrelingua dei manuali pubblici in francese e tedesco e delle relative schede in `docs/PLATFORM_KB.{fr,de}.md`
- [ ] Rilettura da madrelingua dei testi legali in francese e tedesco (`lib/legal/site-legal.ts`)
