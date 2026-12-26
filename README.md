# Biography Library

A multilingual, open-source platform for writing, preserving, and sharing personal biographies and memoirs. Authors write on a single sheet with optional AI help; every text passes an AI screening before publication, and a person decides whenever the screening finds something.

Developed by **Biography Library Association**, a Swiss non-profit based in Lugano, Ticino.
Licensed under **AGPL v3** — see [LICENSE](./LICENSE).

---

## Key Features

- **One writing sheet** — the whole story in one document, with headings for the parts
- **AI help on request** — Echo (structure, drafts, questions about the platform) and grammar check, on Infomaniak in Switzerland
- **Voice recording** — record and auto-transcribe memories directly in the editor
- **Publication workflow** — AI screening → automatic publication or human review, with revision cycles
- **PDF export** — professional multi-page PDF with cover photo, dedication, epilogue, and watermarked drafts
- **Multilingual UI** — English, Italiano, Français, Deutsch; each biography can be in its own language
- **Privacy controls** — private / link-only / public visibility with share-token access
- **Admin panel** — moderation queue, user management, AI usage stats
- **PWA** — installable on mobile devices

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Database | Supabase (PostgreSQL + RLS) |
| Auth | Supabase Auth (email/password) |
| Serverless | Supabase Edge Functions (Deno) |
| AI | Infomaniak AI Services (OpenAI-compatible); Mistral only for Echo's voice |
| Editor | Tiptap |
| Styling | Tailwind CSS + shadcn/ui |
| PDF | jsPDF |
| Deployment | Infomaniak Jelastic (Docker) |

---

## Documentation

| Document | Purpose |
|---|---|
| [`PRD.md`](./PRD.md) | Product scope |
| [`PROGETTO.md`](./PROGETTO.md) | State of the project, fixed decisions, open debts |
| [`docs/DESIGN.md`](./docs/DESIGN.md) | UI/PDF design system |
| [`DEPLOYMENT.md`](./DEPLOYMENT.md) | Local setup, env, production deploy, scheduled jobs, backups, Edge Functions |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | System architecture |
| [`SECURITY.md`](./SECURITY.md) | Security model and how to report a problem |
| [`TESTING.md`](./TESTING.md) | Automatic checks and manual paths |
| [`docs/BETA_RELEASE_CHECKLIST.md`](./docs/BETA_RELEASE_CHECKLIST.md) | Pre-release checklist |
| [`.cursor/`](./.cursor/) | Cursor rules, commands, agents ([README](./.cursor/README.md)) |

---

## Local Setup

### Prerequisites

- Node.js 24 (`.nvmrc`)
- A [Supabase](https://supabase.com) project (free tier is fine)

### Steps

```bash
# 1. Clone
git clone <repository-url>
cd biography-library

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env.local
# Edit .env.local with your Supabase and Infomaniak credentials (see .env.example)

# 4. Create the database schema: the snapshot in supabase/baseline/, then the
#    migrations after 20261022000000 (see DEPLOYMENT.md, "Database migrations")

# 5. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

Copy [`.env.example`](./.env.example) to **`.env.local`** (never commit this file). Next.js loads `.env.local` automatically in development.

Required for local dev:

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `INFOMANIAK_AI_ENDPOINT`, `INFOMANIAK_AI_TOKEN`, and the `AGENT_MODEL_*` / `INFOMANIAK_AI_MODEL_PRIMARY` keys listed in `.env.example`
- `NEXT_PUBLIC_APP_URL`

Most server routes also need `SUPABASE_SERVICE_ROLE_KEY` — see `.env.example`.

---

## Project Structure

```
app/                    # Next.js pages (App Router)
  biography/[id]/       # Editor and public view
  admin/                # Moderation, users, AI stats
  api/review/submit/    # Publication API route
components/
  editor/               # Section editor, AI panel, export dialogs
  admin/                # Moderation UI
  dashboard/            # Dashboard cards
lib/
  ai/                   # Grammar check, rate limits, token ledger and caps
  i18n/                 # Translation strings and context
  moderation/           # Moderation actions and types
  pdf-export.ts         # PDF generation
supabase/
  functions/            # Edge Functions (audio-transcription, log-error, email)
  migrations/           # Ordered SQL migrations
```

---

## Useful Scripts

```bash
npm run dev         # Start dev server
npm run check       # Every CI check except the build
npm run build       # Production build
```

---

## How to Contribute

See [`CONTRIBUTING.md`](./CONTRIBUTING.md). All contributions are subject to the AGPL v3 license.

For questions, open a GitHub issue or contact the maintainers at [biographylibrary.org](https://biographylibrary.org).
