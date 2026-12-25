# Deployment Guide

How to run the project locally and how it is deployed to production.

Related docs: [`README.md`](README.md) · [`PRD.md`](PRD.md) · [`SPEC.md`](SPEC.md) · [`docs/BETA_RELEASE_CHECKLIST.md`](docs/BETA_RELEASE_CHECKLIST.md) · [`docs/migrate/CUTOVER-RUNBOOK.md`](docs/migrate/CUTOVER-RUNBOOK.md) · [`.cursor/`](.cursor/)

**Supabase production:** project `frycyhvhuifznxzamenn` (Zurich, `eu-central-2`). Schema snapshot for emergency rebuild: [`supabase/baseline/`](supabase/baseline/). The Ireland project `gckmusbozgbclokvbnwx` is **paused** (keep ≥30 days for rollback only); its ref remains in `scripts/migrate/` and historical docs, not as the active app database. Cutover day log: [`docs/migrate/CUTOVER-RUNBOOK.md`](docs/migrate/CUTOVER-RUNBOOK.md). Schema freeze closed: [`docs/migrate/SCHEMA-FREEZE.md`](docs/migrate/SCHEMA-FREEZE.md).

---

## Stack at a glance


| Layer                            | Service                                                                 |
| -------------------------------- | ----------------------------------------------------------------------- |
| Frontend + API routes            | Next.js 15 (App Router), hosted on Infomaniak Jelastic (Node container) |
| Database + Auth + Edge Functions | Supabase (managed Postgres + Deno runtime)                              |
| AI provider                      | Infomaniak AI Services (OpenAI-compatible, hosted in CH)                 |
| Development environment          | Bolt (browser-based IDE) → GitHub                                       |
| Static asset CDN                 | Supabase Storage (biography media / photos)                             |


---

## Local development

### Prerequisites

- Node.js 18+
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

# 4. Apply all migrations to your Supabase project
# Use the Supabase MCP tool or the dashboard SQL editor.
# Migrations are in supabase/migrations/ — apply in filename order.

# 5. Deploy Edge Functions
# Use the Supabase MCP deploy_edge_function tool for each function:
#   audio-transcription, log-error
# Then set Edge Function secrets in the Supabase dashboard:
#   INFOMANIAK_AI_TOKEN, INFOMANIAK_AI_ENDPOINT (audio-transcription)
# (the grammar check now runs in Next.js: INFOMANIAK_AI_MODEL_* and AI_*_LIMIT
#  are read from the app's .env, not from Supabase secrets)

# 6. Start the dev server
npm run dev
```

The app runs on `http://localhost:3000`. Hot reload is active. Edge Functions run on the remote Supabase project even in local dev — there is no local Supabase CLI setup in this workflow.

### Useful dev commands

```bash
npm run build      # Production build (catches type errors missed by the dev server)
npm run typecheck  # tsc --noEmit without emitting files
npm run lint       # ESLint
npm run kb:sync    # Regenerate KB from docs/PLATFORM_KB.md + .it/.fr/.de (Echo/Help RAG)
npm run kb:sync:check  # Fail if generated KB files are out of date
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

### 1. Development in Bolt

Active development happens in **Bolt** (bolt.new), a browser-based IDE that runs the Next.js dev server in a WebContainer. Changes are committed directly to the connected GitHub repository.

### 2. GitHub repository

The repository is the single source of truth. Branches: `main` is production. Two workflows run from it: `.github/workflows/ci.yml` on every pull request (env check, typecheck, lint, build) and `.github/workflows/deploy.yml` on every push to `main`, which deploys to Jelastic over SSH.

### 3. Supabase (database, auth, Edge Functions)

Supabase is managed separately from the application host.

**Schema changes** — Apply migrations on **Zurich** (`frycyhvhuifznxzamenn`) via the Supabase MCP tool (`apply_migration`) or the SQL editor. Migrations live in `supabase/migrations/` and must be applied in filename order (timestamps ensure ordering). Never modify already-applied migrations; always add a new file. Versions after `20261022000000` sit on top of the baseline snapshot in `supabase/baseline/`. Post-baseline examples: `20261023190000_drop_public_list_biography_exports.sql` (Storage listing); `20261024100000_security_anon_functions.sql` (REVOKE su RPC/trigger e controlli su `get_ai_usage` / `increment_view_count` — applicare con versione allineata a `20261024100000`); `20261025120000_biographies_anon_column_grants.sql` (SELECT a colonna per `anon` su `biographies`, REVOKE su `biography_flat` — dettagli e rollback in `docs/BIOGRAPHIES-ANON-COLUMN-GRANTS.md`).

**Edge Functions** — Deployed via the Supabase MCP `deploy_edge_function` tool or the Supabase dashboard. There is no CLI-based deploy in this workflow. After deploying, set or update secrets in the dashboard under Project Settings → Edge Functions → Secrets.

**Auth** — Email/password; **email confirmation** is enforced in Supabase (production). Auth emails (confirm signup, reset password) are sent via the **Send Email Hook** → Edge Function `auth-send-email` → **Resend API** (multilingual en/it/fr/de). Configure the hook in Supabase Dashboard → Authentication → Hooks. Set `AUTH_HOOK_SECRET` on the Edge Function and disable built-in SMTP templates once the hook is verified. **Password policy (Zurich `frycyhvhuifznxzamenn`)**: minimum 10 characters; at least one lowercase letter (`a-z`), one uppercase letter (`A-Z`), one digit (`0-9`), and one symbol (`!@#$%^&*()_+-=[]{};'\:"|<>?,./`~`); compromised-password rejection (HaveIBeenPwned) enabled. The client-side rules in `lib/password-policy.ts` must stay identical to these Supabase Auth settings.

**Transactional email (Resend API)** — All app emails (welcome, publication, admin account, engagement G1/G2) use `lib/server/email/` and `shared/email/`. Required env on **Jelastic** and **Edge Function secrets**:

- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL` (e.g. `Biography Library <noreply@biographylibrary.org>`)
- `NEXT_PUBLIC_SITE_NAME`, `NEXT_PUBLIC_APP_URL` (or `NEXT_PUBLIC_SITE_URL`)
- `CRON_SECRET` (protects `send-engagement-emails`, `user-email-confirmed` webhooks, and Next.js cron routes `POST /api/cron/report-deadlines`, `POST /api/cron/analysis-jobs`)
- `ENGAGEMENT_EMAILS_ENABLED=true` (optional, default on)
- `PDF_DRAFT_REMINDER_DAYS=7` (optional)

**Edge Functions (email):**

| Function | Purpose |
|----------|---------|
| `auth-send-email` | Supabase Auth Hook → Resend (A1–A2) |
| `user-email-confirmed` | Database webhook on `auth.users` → welcome email (B1) |
| `send-engagement-emails` | Daily cron → chapter available (G1) + PDF draft reminder (G2) |

Schedule engagement job: call `POST /functions/v1/send-engagement-emails` daily with `Authorization: Bearer $CRON_SECRET` (Jelastic cron or Supabase pg_cron).

**Next.js — account lifecycle emails** (suspend / reinstate / delete from `/admin/users`): same `RESEND_*` vars; sends via unified email module.

### 4. Infomaniak Jelastic (Next.js host)

The Next.js application is hosted on an **Infomaniak Jelastic** Node.js container.

To deploy a new version:

1. Merge to `main` — GitHub Actions SSH deploy runs automatically (see `.github/workflows/deploy.yml`).
   Deploys run one at a time (`concurrency` group `deploy-jelastic` in the workflow). If two merges land within minutes, the second deploy waits for the first; if more than one is waiting, only the newest is kept (it contains the earlier commits), and the replaced runs show as "cancelled" in the Actions list. A deploy already running is never interrupted, because stopping it between `docker stop` and `docker run` would leave the app down. Before this rule, two merges 20 seconds apart (5 October 2026, run #94) started two deploys at once and the second failed with "container name /bl-app is already in use".
2. Or manually on the node: `cd /opt/bl-app`, `git pull`, `docker build` + `docker run` as in the workflow.
3. Verify env vars in `/opt/bl-app/.env` (also passed as `--env-file` to the container).
4. After deploy, check disk: `docker system df` (see Docker disk maintenance below).

The `next.config.js` has `images: { unoptimized: true }` because the Jelastic container does not run the Next.js image optimization server. All biography photos are served directly from Supabase Storage URLs.

**`sharp` in the image (photo processing).** File tracing may miss the native `sharp` binary, so the `Dockerfile` copies `node_modules/@img` from the build stage into the runtime image (see the comment there). Without that line the photo route answers 500 ("Could not load the sharp module") only in production. The workflow `.github/workflows/docker-image.yml` builds the image and checks that `sharp` loads in it; it runs on pull requests that touch the Dockerfile, `package.json`, `next.config.js` or the photo route, and on demand. If the build platform ever changes (for example to arm64), the `@img` copy keeps working because it copies the whole folder, but re-run that workflow.

**Request body size.** Photos are uploaded to `/api/biography/[id]/media` and can be up to 20 MB. If a reverse proxy (nginx on the Jelastic node) limits the body size, raise it to at least 21 MB; a rejected upload shows up as HTTP 413.

The `netlify.toml` file is present from an earlier hosting experiment and is not used in the current Jelastic setup. It can be ignored.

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

**Typical footprint after cleanup:** one production image (~500 MB with standalone `Dockerfile`, or ~3 GB with a full `node_modules` image) and Build Cache near 0–2 GB.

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

**Fail-open:** if the maintenance flag cannot be read from the database, the site stays open and the failure is logged.

## Backups

Supabase keeps 7 days of database backups and none of the files. `scripts/run-backup-cron.sh` adds a nightly copy of both, encrypted, on the Jelastic node, and deletes copies after 30 days, as the privacy notice says.

**Once, on a trusted computer** (never on the server): create the key pair and keep `private.pem` in the password manager. Without it no copy can be opened.

```bash
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:4096 -aes256 -out private.pem
openssl pkey -in private.pem -pubout -out public.pem
```

**Once, on the node**: `mkdir -p /opt/bl-backup && chmod 700 /opt/bl-backup`, copy `public.pem` there and write `db.env` (mode 600) with `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` of the Supabase session pooler. Run the script by hand once, then add the crontab line:

```cron
40 2 * * * /opt/bl-app/scripts/run-backup-cron.sh >> /var/log/bl-backup.log 2>&1
```

These files are not app variables and do not belong in `.env.example`.

**When a copy is missing**: `run-report-deadlines-cron.sh` (8:20 UTC) also sends the date of the newest complete copy. If it is 12 hours old or more, or there is none, admins get an email (`backup_late`) every day until a new copy exists (`lib/server/backup-check.ts`). It covers a copy that failed and one that never started. It does not cover a server or crontab that has stopped altogether, nor maintenance mode, when the job is skipped. The reason of a failure is in `/var/log/bl-backup.log`.

**Restore**: copy one folder of `/opt/bl-backup` to a trusted computer, run `scripts/open-backup.sh FOLDER private.pem OUT`, then `pg_restore` into a new project and check it before switching. Try it at least twice a year: a copy that was never opened is only a hope.

## Database migrations

Migrations are plain SQL files in `supabase/migrations/`. The filename prefix is a timestamp (e.g., `20260205184358_`). Apply them in order.

**Block 3b (async analysis jobs).** Before deploying the code that returns HTTP 202 for screening / preprint: apply `20261008220000_analysis_jobs.sql` (table `analysis_jobs`, service_role only). Optional local-only env (ignored when `NODE_ENV=production`): `ANALYSIS_JOB_STALE_MINUTES` (default 20) — minutes before a stuck `running` job is marked `interrupted`.

**Block 3c (fallen screening jobs).** After deploy, install the Jelastic crontab line that sweeps stale analysis jobs every 10 minutes (does not depend on anyone opening the editor). Script: `scripts/run-analysis-jobs-cron.sh` → `POST /api/cron/analysis-jobs` with `Authorization: Bearer $CRON_SECRET`. Failed or interrupted publication screening jobs are routed to the human queue (`routeScreeningFailureToManualReview`) the same way as an in-pipeline AI error.

```cron
*/10 * * * * /opt/bl-app/scripts/run-analysis-jobs-cron.sh >> /var/log/bl-analysis-jobs.log 2>&1
```

Ensure `CRON_SECRET` is set in `/opt/bl-app/.env` (same secret as report-deadlines and engagement). Copy the script into the deployed app tree if the image does not already ship `scripts/`.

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
5. Write the result in `docs/MIGRATION-INVENTORY.md` (section on the migrations of the block) if it is part of a documented release.

File versions are unique and their alphabetical order is the order of application (a test checks it for the block-1 migrations). The historical mismatches before 30 September 2026 (24 different versions, 11 migrations without an entry, 3 duplicated versions) are **not** corrected: they are listed in `docs/MIGRATION-INVENTORY.md`, which anyone rebuilding the database must read first.

To add a migration:

1. Create a new file: `supabase/migrations/<timestamp>_<description>.sql`
2. Write the SQL. Always use `IF EXISTS` / `IF NOT EXISTS` guards.
3. Enable RLS on any new table: `ALTER TABLE t ENABLE ROW LEVEL SECURITY;`
4. Add policies for every access pattern before shipping.
5. Apply via the Supabase MCP tool or dashboard SQL editor.
6. Commit the file to git.

Never use `DROP TABLE`, `DROP COLUMN`, or `TRUNCATE` in a migration without explicit confirmation, the platform stores real user biographical data.

**Release of block 1 (AI tools and security).** Eight new migrations. Apply them only after explicit confirmation, with `apply_migration` (one call per file, in this order). The order of the file names is the order of application, so a database rebuilt from the files gets the same sequence. **Migration history:** after each `apply_migration` the registered version is aligned with the file version in the same step (procedure "Applying a migration" above); the historical mismatches are in `docs/MIGRATION-INVENTORY.md`. The new code works both before and after the restrictive migrations (it writes server-only columns with the service role); the old code does not work after them, and the new code cannot publish without `publication_records`.

| # | Migration | When | What it does | Why there |
|---|---|---|---|---|
| 1 | `20260930115700_publication_records.sql` | **before the deploy** | adds the fingerprint log (service role only) | new table, the old code ignores it; the new code needs it to publish |
| 2 | `20260930115800_ai_token_usage.sql` | **before the deploy** | adds the usage ledger, the caps and their seed values | new tables and function; the new code writes to it, `audio-transcription` too |
| | *merge to `main` (deploy)* | | | |
| 3 | `20260930115900_align_biographies_profiles_triggers.sql` | **after the deploy** | recreates, identical, the triggers and functions production already has | no change in production (the dry run checks it byte for byte); it sits here because the next one relies on it |
| 4 | `20260930120000_server_only_columns_and_reports.sql` | **after the deploy** | restricts: server-only columns on `biographies` and `profiles`; drops three direct INSERT policies | the old code writes those columns from the browser and would break |
| 5 | `20260930120100_drop_biography_view_translations.sql` | **after the deploy** | deletes the reader-translation cache table (18 derived rows) | the old code still reads it; the new code does not |
| 6 | `20260930120150_author_text_whitelist.sql` | **after the deploy** | restricts: text writable only in the closed list of states, on `biographies` and five child tables | the new editor already respects it; the old one does not |
| 7 | `20260930120200_agent_threads_echo_only.sql` | **after the deploy** | deletes non-Echo threads (none in production) and restricts `agent_type` to `echo` | the old code can create other types |
| 8 | `20260930120300_helper_functions_search_path.sql` | **after the deploy** | fixes `search_path` to empty on the six constant-list helper functions (`ALTER FUNCTION ... SET`), so the Supabase security check stops flagging them | it needs migrations 4 and 6, which create them; body, owner and permissions do not change |

Before applying anything: the dry run, `node scripts/build-dry-run.mjs`, a single `DO` block that applies the eight migrations in this order, compares the catalogue, tries the forbidden writes as `authenticated` on existing biographies and always ends with an exception that cancels everything (no INSERT, so no sequence is consumed). It is rehearsed on the local bench (`lib/server/__tests__/db/dry-run.test.ts`). Run it in production only at an agreed time: it holds locks on `biographies`, `profiles` and `moderation_reports` for the duration of the block (well under a second of work; `lock_timeout` 3 s cancels it if it cannot get them).

**Tests only, on the migrated database.** `node scripts/build-dry-run.mjs --only= --owners-like=%@biographylibrary.test` builds the same block without applying any migration: it compares nothing, runs the write tests on the real triggers and ends with the same cancelling exception. `--owners-like` is a `LIKE` pattern on `profiles.email` that restricts the biographies used to accounts of that domain (the reserved `.test` TLD marks the test accounts); without it any active author with role `user` can be picked. If those accounts have no draft, a published biography is moved to `draft` inside the block (cancelled with everything else). Every reserved-column write it tries carries a value different from the current one, because the guard blocks changes, not rewrites of the same value (a screened biography already has `ai_screening_status = 'passed'`). Run on 1 October 2026 after migration 8: 54 tests out of 54, no difference in the catalogue, fingerprints of the test biographies, profiles and media identical before and after.

After the last migration: test account up to the PDF draft, stopping before publication (no UM identifier), then by hand in the Supabase dashboard: delete `ai-assistant` and `help-assistant`, unset `INFOMANIAK_AI_MODEL`, `INFOMANIAK_AI_MODEL_HELP_PRIMARY`, `INFOMANIAK_AI_MODEL_HELP_FALLBACK`; then redeploy `audio-transcription` and check that Echo, the grammar check and the voice answer and leave rows in `ai_token_usage`. Rollback of migrations 4 and 6: `supabase/rollback/20260930_security_rollback.sql` (never applied automatically). Full checklist: `docs/BETA_RELEASE_CHECKLIST.md`.

---

## Supabase Edge Functions

Two functions are deployed for AI transcription and error reporting. The `ai-assistant` function (and the undocumented `help-assistant`, version 29, whose deployed source is kept in `docs/legacy/help-assistant/`) were removed from the repository on 30 September 2026 and must be deleted from the Supabase project by hand after the release of block 1 (tools available to the agent cannot delete functions). The grammar check is `POST /api/biography/[id]/grammar`:


| Slug                  | Purpose                                                                 |
| --------------------- | ----------------------------------------------------------------------- |
| `audio-transcription` | Audio blob → transcript via Infomaniak Whisper endpoint                 |
| `log-error`           | Receives client-side error reports and writes to `error_logs` table     |


All functions require a valid Supabase JWT in the `Authorization` header (enforced by Supabase). The `log-error` function accepts the anon key when the user is signed out; when a session JWT is present it resolves `user_id` via `auth.getUser` and ignores any `userId` in the body. It also enforces a global cap of 60 inserts/minute and 20/minute per verified user. Redeploy `log-error` after pulling these changes (not done automatically by the app deploy).

To update a function: edit `supabase/functions/<slug>/index.ts` and redeploy via the MCP tool.

---

## First-time production setup checklist

Per una **sequenza operativa** (merge → migrazioni prod → env → deploy → smoke test su 5 flussi), usare anche `[docs/BETA_RELEASE_CHECKLIST.md](./docs/BETA_RELEASE_CHECKLIST.md)`.

- Supabase project created; URL and anon key copied to host env vars
- All migrations applied in order
- Edge Functions deployed (audio-transcription, log-error)
- Edge Function secrets set: `INFOMANIAK_AI_TOKEN`, `INFOMANIAK_AI_ENDPOINT`, model secrets per `DEPLOYMENT.md` (or unset secrets to use code defaults)
- Host environment variables set on Jelastic: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `INFOMANIAK_AI_ENDPOINT`, `INFOMANIAK_AI_TOKEN`, `AGENT_MODEL_*` / `INFOMANIAK_AI_MODEL_PRIMARY` as in `.env.example` (there is no `INFOMANIAK_AI_MODEL`), `UM_ID_BASE_URL`, `NEXT_PUBLIC_APP_URL`, `CRON_SECRET` (same value as Edge Function secret)
- After Zurich cutover: `NEXT_PUBLIC_SUPABASE_URL` must be `https://frycyhvhuifznxzamenn.supabase.co` (rebuild required for `NEXT_PUBLIC_*`); engagement cron defaults to that project (`scripts/run-engagement-cron.sh`)
- Whisper client sends `x-region: eu-central-2`; redeploy `audio-transcription` so CORS allows that header
- `npm run build` passes without errors on the container
- First admin user created via Supabase Auth, then role set to `admin` directly in the `profiles` table
- Supabase Storage bucket created for biography media with appropriate public/private access policy

### Cutover Irlanda → Zurigo

See **[`docs/migrate/CUTOVER-RUNBOOK.md`](docs/migrate/CUTOVER-RUNBOOK.md)** for the exact day-of commands, expected checks, and rollback (`rewrite-storage-urls --reverse` + restore Ireland env on Jelastic).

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


