# Skill: Supabase migrations

Usa questa skill quando modifichi lo schema database, aggiungi colonne/tabelle, o applichi migrazioni in dev/prod.

## Dove vivono le migrazioni

```
supabase/migrations/
  YYYYMMDDHHMMSS_descrizione_snake_case.sql
```

## Regole

1. **Un file per modifica logica** — mai editare migrazioni già applicate in prod
2. **Naming:** timestamp UTC + descrizione breve in snake_case
3. **Commento in testa** al file SQL che spiega lo scopo
4. **Evita DROP** distruttivi senza piano e backup; preferisci `ADD COLUMN IF NOT EXISTS`
5. **RLS:** nuove tabelle devono avere policy coerenti con le esistenti
6. **CHECK constraints:** se modifichi enum-like (es. `layout`), fai `DROP CONSTRAINT IF EXISTS` poi `ADD CONSTRAINT`

## Applicazione

Mai `supabase db push`: i file storici non si possono rigiocare. Solo dopo revisione e conferma, un file alla volta con `apply_migration` e subito l'allineamento della versione: la regola è in `DEPLOYMENT.md`, «Applying a migration».

## Verifica post-migrazione

- Colonne nuove visibili su tabella target (`biographies`, `biography_media`, `biography_book_structure`, …)
- Funzioni RPC aggiornate se referenziate (es. `get_biography_by_share_token`)
- `npm run build` ancora OK se tipi TypeScript dipendono dallo schema

## File di riferimento

- `supabase/migrations/` — tutte le migrazioni ordinate
- `DEPLOYMENT.md` — secrets e Edge Functions
- `.cursor/rules/03-security.mdc` — conferma utente prima di prod
