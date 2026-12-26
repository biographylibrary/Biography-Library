# Cursor — biography-library

Configurazione per lavorare con Cursor secondo la guida vibe coding del progetto.

## Struttura

| Cartella | Contenuto |
|----------|-----------|
| `rules/` | Regole persistenti (`.mdc`) — caricate automaticamente |
| `commands/` | Comandi slash: `/commit-push-pr`, `/review-code`, `/fix-issue`, `/verify-build`, `/pre-release` |
| `agents/` | Agenti delegati: `code-simplifier`, `security-reviewer`, `verify-app` |
| `skills/` | Conoscenza di dominio: `supabase-migrations`, `pdf-export` |

## Documenti correlati

- [`PRD.md`](../PRD.md) — requisiti prodotto
- [`CLAUDE.md`](../CLAUDE.md) — regole comuni a tutti gli agenti
- [`PROGETTO.md`](../PROGETTO.md) — stato, decisioni, debiti
- [`docs/DESIGN.md`](../docs/DESIGN.md) — design system

## Note

- Env locale: **`.env.local`** (da `.env.example`), mai committare
- Ogni modifica passa da un ramo e da una richiesta verso **`main`**
- Verifica: `npm run check`, poi `npm run build`
