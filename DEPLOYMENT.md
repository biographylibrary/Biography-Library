# Deployment Guide

How to run the project locally and how it is deployed to production.

Related docs: [`README.md`](README.md) · [`PROGETTO.md`](PROGETTO.md) · [`TESTING.md`](TESTING.md) · [`docs/BETA_RELEASE_CHECKLIST.md`](docs/BETA_RELEASE_CHECKLIST.md) · [`docs/migrate/CUTOVER-RUNBOOK.md`](docs/migrate/CUTOVER-RUNBOOK.md) · [`.cursor/`](.cursor/)

**Supabase production:** project `frycyhvhuifznxzamenn` (Zurich, `eu-central-2`). Schema snapshot for emergency rebuild: [`supabase/baseline/`](supabase/baseline/). The Ireland project `gckmusbozgbclokvbnwx` is **paused** (keep ≥30 days for rollback only); its ref remains in `scripts/migrate/` and historical docs, not as the active app database. Cutover day log: [`docs/migrate/CUTOVER-RUNBOOK.md`](docs/migrate/CUTOVER-RUNBOOK.md).

---

## Stack at a glance


| Layer                            | Service                                                                 |
| -------------------------------- | ----------------------------------------------------------------------- |
| Frontend + API routes            | Next.js 15 (App Router), hosted on Infomaniak Jelastic (Node container) |
| Database + Auth + Edge Functions | Supabase (managed Postgres + Deno runtime)                              |
| AI provider                      | Infomaniak AI Services (OpenAI-compatible, hosted in CH)                 |
| Static asset CDN                 | Supabase Storage (biography media / photos)                             |


---

## Local development

### Prerequisites

- Node.js 24 (`.nvmrc`, the same version as CI and the Docker image)
- A Supabase project (free tier works)
- An Infomaniak AI Tools product ID and API token

### Setup

```bash
# 1. Clone the repository
git clone <repo-url>
cd biography-library

# 2. Install dependencies
npm install

# 3. Create your local env file
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
# INFOMANIAK_AI_ENDPOINT, INFOMANIAK_AI_TOKEN

# 4. Create the schema: snapshot first, then the migrations after it
#   see "Database migrations" below and supabase/baseline/README.md

# 5. Deploy the Edge Functions and set their secrets
#   see "Supabase Edge Functions" below

# 6. Start the dev server
npm run dev
```

The app runs on `http://localhost:3000`. Hot reload is active. Edge Functions run on the remote Supabase project even in local dev — there is no local Supabase CLI setup in this workflow.

### Useful dev commands

```bash
npm run check      # The CI checks except the build: env, unused files, KB, types, lint, tests
npm run build      # Production build
npm run kb:sync    # Regenerate KB from docs/PLATFORM_KB.md + .it/.fr/.de (Echo/Help RAG)
```

---

## Environment variables

`.env.example` is the single documented list of every variable the project reads. It is not a summary: `npm run check:env` compares it against the code and CI fails if the two diverge, so nothing is listed twice and nothing drifts.

**When you add, rename or remove a key, write it in all the places that need it:**

| # | Where | What it is |
| - | ----- | ---------- |
| 1 | `.env.local` | Your machine. Never committed. |
| 2 | `.env.example` | The documented list. Comment the key out if it is optional; a commented key still counts as documented. |
| 3 | `/opt/bl-app/.env` on Jelastic | Production. Set over SSH by hand, then redeploy. A `NEXT_PUBLIC_*` key needs a rebuild, not just a restart: Next.js inlines it at `next build` time, so `docker run --env-file` is too late for it. |
| 4 | Supabase Edge Function secrets | Only for keys read by `supabase/functions/*` (Project Settings → Edge Functions → Secrets). |
| 5 | `.github/workflows/ci.yml` | Only `NEXT_PUBLIC_*` keys the build needs, with placeholder values. |
| 6 | `Dockerfile` and `deploy.yml` | **`NEXT_PUBLIC_*` only**, as `ARG` plus `ENV` in the Dockerfile and as `--build-arg` in the deploy. `.dockerignore` keeps `.env` out of the build context, so a public key that does not pass through here ends up empty in the bundle, silently. `npm run check:env` checks this too. |
| 7 | GitHub Actions secrets in `.github/workflows/deploy.yml` | `JELASTIC_HOST`, `JELASTIC_USER`, `JELASTIC_SSH_KEY`, `JELASTIC_PORT`. SSH for deploy only. Not app env: **do not** list them in `.env.example`. |

Steps 1, 2 and 5 are checked automatically. Step 6 (`NEXT_PUBLIC_*` in Dockerfile/deploy) is checked by `check:env`. Steps 3 and 4 are manual and silent when forgotten: a missing key there does not crash the app, it disables a feature. Step 7 is not an app variable. Run `npm run check:env` after any change to see the current list.

Note the split: the Next.js API route (`/api/review/submit`) reads AI credentials from host environment variables. The Supabase Edge Functions read them from Supabase secrets. Both need the same token and endpoint set in their respective locations.

---

## Production deploy flow

### 1. GitHub repository

The repository is the single source of truth. Branches: `main` is production. Two workflows run from it: `.github/workflows/ci.yml` on every pull request (the checks of `npm run check`, plus the build) and `.github/workflows/deploy.yml` on every push to `main`, which deploys to Jelastic over SSH.

### 2. Supabase (database, auth, Edge Functions)

Supabase is managed separately from the application host.

**Schema changes** — Apply migrations on **Zurich** (`frycyhvhuifznxzamenn`) via the Supabase MCP tool (`apply_migration`) or the SQL editor. Migrations live in `supabase/migrations/`. Never modify already-applied migrations; always add a new file. Procedure in [Database migrations](#database-migrations).

**Edge Functions** — Deployed via the Supabase MCP `deploy_edge_function` tool or the Supabase dashboard. There is no CLI-based deploy in this workflow. After deploying, set or update secrets in the dashboard under Project Settings → Edge Functions → Secrets.

**Auth** — Email/password; **email confirmation** is enforced in Supabase (production). Auth emails (confirm signup, reset password) are sent via the **Send Email Hook** → Edge Function `auth-send-email` → **Resend API** (multilingual en/it/fr/de). Configure the hook in Supabase Dashboard → Authentication → Hooks. Set `AUTH_HOOK_SECRET` on the Edge Function and disable built-in SMTP templates once the hook is verified. **Password policy (Zurich `frycyhvhuifznxzamenn`)**: minimum 10 characters; at least one lowercase letter (`a-z`), one uppercase letter (`A-Z`), one digit (`0-9`), and one symbol (`!@#$%^&*()_+-=[]{};'\:"|<>?,./`~`); compromised-password rejection (HaveIBeenPwned) enabled. The client-side rules in `lib/password-policy.ts` must stay identical to these Supabase Auth settings.

**Transactional email (Resend API)** — All app emails (welcome, publication, admin account, engagement G1/G2) use `lib/server/email/` and `shared/email/`. Required env on **Jelastic** and **Edge Function secrets**:

- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL` (e.g. `Biography Library <noreply@biographylibrary.org>`)
- `NEXT_PUBLIC_SITE_NAME`, `NEXT_PUBLIC_APP_URL` (or `NEXT_PUBLIC_SITE_URL`)
- `CRON_SECRET` (protects `send-engagement-emails`, `user-email-confirmed` webhooks, and the `/api/cron/*` routes: see [Scheduled jobs](#scheduled-jobs))
- `ENGAGEMENT_EMAILS_ENABLED=true` (optional, default on)
- `PDF_DRAFT_REMINDER_DAYS=7` (optional)

**Next.js — account lifecycle emails** (suspend / reinstate / delete from `/admin/users`): same `RESEND_*` vars; sends via unified email module.

### 3. Infomaniak Jelastic (Next.js host)

The Next.js application is hosted on an **Infomaniak Jelastic** Node.js container.

To deploy a new version:

1. Merge to `main` — GitHub Actions SSH deploy runs automatically (see `.github/workflows/deploy.yml`).
   Deploys run one at a time (`concurrency` group `deploy-jelastic` in the workflow). If two merges land within minutes, the second deploy waits for the first; if more than one is waiting, only the newest is kept (it contains the earlier commits), and the replaced runs show as "cancelled" in the Actions list. A deploy already running is never interrupted, because stopping it between `docker stop` and `docker run` would leave the app down. Before this rule, two merges 20 seconds apart (5 October 2026, run #94) started two deploys at once and the second failed with "container name /bl-app is already in use".
   After starting the new container the workflow asks `http://127.0.0.1/api/version` for about a minute. If the app does not answer, it puts back the image that was running before (`biography-library:previous`), saves the log of the failed one in `/var/log/bl-deploy-failed.log` and ends in error. Images are cleaned only after a good answer.
2. By hand, on the node, to go back to the previous version: `docker tag biography-library:previous biography-library`, then recreate the container. Revert the commit too: the next merge publishes `main` again.
   ```bash
   cd /opt/bl-app && docker rm -f bl-app
   docker run -d --name bl-app --restart unless-stopped -p 80:3000 --env-file .env biography-library
   ```
3. Verify env vars in `/opt/bl-app/.env` (also passed as `--env-file` to the container).
4. After deploy, check disk: `docker system df` (see Docker disk maintenance below).

The `next.config.js` has `images: { unoptimized: true }` because the Jelastic container does not run the Next.js image optimization server. All biography photos are served directly from Supabase Storage URLs.

**`sharp` in the image (photo processing).** File tracing may miss the native `sharp` binary, so the `Dockerfile` copies `node_modules/@img` from the build stage into the runtime image (see the comment there). Without that line the photo route answers 500 ("Could not load the sharp module") only in production. The workflow `.github/workflows/docker-image.yml` builds the image and checks that `sharp` loads in it; it runs on pull requests that touch the Dockerfile, `package.json`, `next.config.js` or the photo route, and on demand. If the build platform ever changes (for example to arm64), the `@img` copy keeps working because it copies the whole folder, but re-run that workflow.

**Request body size.** Photos are uploaded to `/api/biography/[id]/media` and can be up to 20 MB. If a reverse proxy (nginx on the Jelastic node) limits the body size, raise it to at least 21 MB; a rejected upload shows up as HTTP 413.

#### Docker disk maintenance

Every merge to `main` triggers `docker build` on the Jelastic node via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Without periodic cleanup, **BuildKit cache** can grow to tens of GB (roughly 1 GB of layers per deploy).

**Automatic (after each deploy):** the workflow runs `docker builder prune` and `docker image prune` to cap cache growth.

**Memory.** `dockerd` keeps the memory it used to build the image (1.3 GB measured, against 240 MB for the app) and Jelastic bills it by the hour, so the workflow restarts Docker between stopping the old container and starting the new one. If the node goes back above about 5 cloudlets at rest, run `systemctl restart docker` by hand: the app stops for a few seconds and comes back by itself.

**Public addresses.** Only the NGINX node has a public IPv4. The Docker node has none on purpose: NGINX reaches it on the internal network, the deploy enters through the Jelastic SSH gateway, and a public address would expose port 80 without HTTPS.

**Manual check (SSH on the node):**

```bash
docker system df
```

**If Build Cache exceeds ~10 GB or Jelastic reports disk usage above 80%:**

```bash
docker builder prune -af
docker system df
```

This is safe while `bl-app` is running — it does not remove the active container or its current image.

**Typical footprint after cleanup:** two images, the one online and the previous one, and Build Cache near 0–2 GB.

---

## Maintenance mode

Platform-wide maintenance is controlled from **Admin → Overview → Maintenance** (no Jelastic / env change required). The flag lives in Postgres (`site_settings` key `maintenance`), so it travels with a database dump.

**Turn on**

1. Sign in as `admin` or `super_admin`.
2. Open `/admin`, confirm the «Maintenance» toggle, and enable it.
3. Visitors (and non-admin APIs) receive HTTP 503 with a short multilingual page (`Retry-After: 3600`, `noindex`). Cron routes stay callable with `CRON_SECRET` but answer `{"skipped":"maintenance"}` without doing work.

**What admins see**

- `/admin` and `/api/admin/*` remain available.
- **With maintenance on, open `/admin` first** (after login), before browsing the rest of the site. That visit (or a call to `/api/admin/maintenance`) sets the HttpOnly signed bypass cookie (`bl_maint_bypass`). Without it, other pages return the same 503 as for visitors — the session in localStorage alone is not enough for the middleware.
- After the cookie is set, the admin can navigate the whole site normally (useful when testing after a Zurich database cutover).

**Turn off**

Use the same toggle in the admin overview. The site reopens for everyone as soon as the flag is cleared (middleware cache is ~10 seconds).

**Fail-open:** if the flag cannot be read within 1.5 seconds, the site stays open and the failure is logged; the read is tried again after 5 seconds. Only if the last value read was «on» does it stay on, for 5 minutes at most.

## Scheduled jobs

They live in the crontab of the Jelastic node, not in Docker. Times are UTC. Each script needs `CRON_SECRET` in `/opt/bl-app/.env` and writes one line with the outcome; in maintenance the routes answer `{"skipped":"maintenance"}`.

| When | Script (`/opt/bl-app/scripts/`) | Calls | What it does |
|---|---|---|---|
| `40 2 * * *` | `run-backup-cron.sh` | nothing | encrypted copy of database and files (see Backups) |
| `15 3 * * *` | `run-ai-rate-limits-cleanup-cron.sh` | `/api/cron/ai-rate-limits-cleanup` | deletes AI rate-limit rows after 30 days and error log rows after 90 |
| `0 8 * * *` | `run-engagement-cron.sh` | Edge Function `send-engagement-emails` | chapter and PDF draft reminders |
| `15 8 * * *` | `run-archive-package-cron.sh` | `/api/cron/archive-packages` | archive packages due, final files missing |
| `20 8 * * *` | `run-report-deadlines-cron.sh` | `/api/cron/report-deadlines` | report and completion deadlines, alert if the backup is late |
| `*/10 * * * *` | `run-analysis-jobs-cron.sh` | `/api/cron/analysis-jobs` | stuck screening jobs go to a person |

Crontab line: `<when> /opt/bl-app/scripts/<script> >> <log> 2>&1`; the exact line, with its log, is at the top of each script. Except the backup, the scripts share `scripts/cron-post.sh`; a new route in `app/api/cron/` uses `cronRoute` (`lib/server/cron-route.ts`) and gets a row here (a test checks both).

## Backups

Supabase keeps 7 days of database backups and none of the files. `scripts/run-backup-cron.sh` adds a nightly copy of both, encrypted, on the Jelastic node, and deletes copies after 30 days, as the privacy notice says.

**Once, on a trusted computer** (never on the server): create the key pair and keep `private.pem` in the password manager. Without it no copy can be opened.

```bash
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:4096 -aes256 -out private.pem
openssl pkey -in private.pem -pubout -out public.pem
```

**Once, on the node**: `mkdir -p /opt/bl-backup && chmod 700 /opt/bl-backup`, copy `public.pem` there and write `db.env` (mode 600) with `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` of the Supabase session pooler. Run the script by hand once, then add its crontab line (Scheduled jobs).

These files are not app variables and do not belong in `.env.example`.

**When a copy is missing**: `run-report-deadlines-cron.sh` (8:20 UTC) also sends the date of the newest complete copy. If it is 12 hours old or more, or there is none, admins get an email (`backup_late`) every day until a new copy exists (`lib/server/backup-check.ts`). It covers a copy that failed and one that never started. It does not cover a server or crontab that has stopped altogether, nor maintenance mode, when the job is skipped. The reason of a failure is in `/var/log/bl-backup.log`.

**Restore**: copy one folder of `/opt/bl-backup` to a trusted computer, run `scripts/open-backup.sh FOLDER private.pem OUT`, then `pg_restore` into a new project and check it before switching. Try it at least twice a year: a copy that was never opened is only a hope.

## Database migrations

Migrations are plain SQL files in `supabase/migrations/`, one timestamp prefix each. The files before `20261022000000` cannot be replayed (`docs/MIGRATION-INVENTORY.md`): a new database starts from the snapshot in `supabase/baseline/`, then takes the later files in order.

### Applying a migration (rule for every migration)

`apply_migration` takes only a name and records as `version` the moment it runs, not the prefix of the file. To keep production's history equal to the file names, **applying and aligning the version are one step**, for each migration, before starting the next:

1. Apply: `apply_migration` with `name` = the file name without the version prefix (for `20260930115700_publication_records.sql`: `publication_records`) and `query` = the file text.
2. Find the version it registered: `select version, name from supabase_migrations.schema_migrations where name = '<name>' order by version desc limit 1;`
3. Align it with the file:
   ```sql
   update supabase_migrations.schema_migrations
      set version = '<version of the file>'
    where name = '<name>' and version = '<version registered in step 2>';
   ```
   (exactly one row must change; the version is the primary key, so a clash fails loudly).
4. Verify with `list_migrations`: the last entries must show `<version of the file>` and `<name>`, in the same order as the file names.

To add a migration:

1. Create a new file: `supabase/migrations/<timestamp>_<description>.sql`
2. Write the SQL. Always use `IF EXISTS` / `IF NOT EXISTS` guards.
3. Enable RLS on any new table: `ALTER TABLE t ENABLE ROW LEVEL SECURITY;`
4. Add policies for every access pattern before shipping.
5. Apply via the Supabase MCP tool or dashboard SQL editor.
6. Commit the file to git.

Never use `DROP TABLE`, `DROP COLUMN`, or `TRUNCATE` in a migration without explicit confirmation, the platform stores real user biographical data.

**Trying writes without leaving traces.** `node scripts/build-dry-run.mjs --only= --owners-like=%@biographylibrary.test` prints a single `DO` block that tries the forbidden writes as `authenticated` on test accounts and always ends with an exception that cancels everything. It is rehearsed on the local bench (`lib/server/__tests__/db/dry-run.test.ts`). Emergency exit of the September 2026 guards: `supabase/rollback/20260930_security_rollback.sql` (never applied automatically).

---

## Supabase Edge Functions

They run on Deno and are deployed by hand, never by the app deploy: whoever merges a change under `supabase/functions/` must redeploy that function.

| Slug | Purpose | `verify_jwt` (expected) | Secrets it needs |
| --- | --- | --- | --- |
| `audio-transcription` | Audio → text through Infomaniak Whisper | on | `INFOMANIAK_AI_TOKEN`, `INFOMANIAK_AI_ENDPOINT` |
| `log-error` | Client errors → `error_logs` (no query string, no localhost, 60 rows a minute in all and 20 per user) | on | none |
| `auth-send-email` | Supabase Auth hook → Resend | off, signed with `AUTH_HOOK_SECRET` | `AUTH_HOOK_SECRET`, `RESEND_*`, `SITE_URL`, `SITE_NAME` |
| `user-email-confirmed` | Webhook on `auth.users` → welcome email | off, checks `CRON_SECRET` | `CRON_SECRET`, `RESEND_*`, `SITE_URL`, `SITE_NAME` |
| `send-engagement-emails` | Daily reminders | off, checks `CRON_SECRET` | `CRON_SECRET`, `RESEND_*`, `SITE_URL`, `SITE_NAME` |

The first two are deployed with the Supabase MCP tool or the dashboard; the three email functions also with `scripts/setup-supabase-email-production.mjs`, which sets their secrets.

---

## First-time production setup checklist

Per una **sequenza operativa** (merge → migrazioni prod → env → deploy → smoke test su 5 flussi), usare anche [`docs/BETA_RELEASE_CHECKLIST.md`](./docs/BETA_RELEASE_CHECKLIST.md).

- Supabase project created; URL and anon key copied to host env vars
- Schema created from the snapshot, then the later migrations
- The five Edge Functions deployed, with their secrets
- The six crontab lines installed (Scheduled jobs)
- Host environment variables set on Jelastic: check with `scripts/verify-jelastic-env.sh`
- `npm run build` passes without errors on the container
- First admin user created via Supabase Auth, then role set to `admin` directly in the `profiles` table
- Supabase Storage bucket created for biography media with appropriate public/private access policy

### Content-Security-Policy (CSP vincolante e rollback di emergenza)

L'applicazione invia l'intestazione vincolante `Content-Security-Policy` definita in `lib/security-headers.js` (registrata su `/:path*` in `next.config.js`):
- I caratteri `Noto Sans` e `Noto Serif` sono serviti localmente da `/fonts/` (`font-src 'self' data:`), senza chiamate verso Google Fonts.
- `frame-src 'self' blob: data:` consente l'anteprima PDF generata in memoria (`components/export/AdvancedExportDialog.tsx`).
- `script-src` mantiene per ora `'unsafe-inline'` e `'unsafe-eval'`: la loro riduzione tramite nonce/hash è un lavoro separato e non fa parte di questo rilascio.

**Come tornare indietro in emergenza:**
1. Annullare il commit che attiva la CSP vincolante (`git revert <sha-commit-csp>`) oppure, in `lib/security-headers.js`, rimettere la chiave dell'intestazione a `'Content-Security-Policy-Report-Only'`.
2. Fare push/merge su `main` per avviare il deploy automatico su Jelastic (oppure ricostruire e riavviare il container sul nodo Jelastic).

**Pagine e flussi da controllare in console dopo il rilascio (zero violazioni `Content Security Policy`):**
- Dashboard (`/dashboard`)
- Impostazioni (`/settings`)
- Editor di una biografia (`/biography/[id]/edit`), inclusa l'apertura di **Esporta testo → Anteprima PDF** (`blob:` in iframe)
- Catalogo pubblico (`/biographies`)
- Pagina di lettura di una biografia pubblica (`/biography/[id]/view`)
- Registrazione vocale con microfono in Echo (`audio-transcription` + `media-src`)
- Caricamento di una foto nella galleria (`POST /api/biography/[id]/media` + anteprima immagine da Supabase Storage)
