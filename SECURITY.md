# Security

## Reporting a vulnerability

Do not open a public GitHub issue for security bugs.

Write to support@biographylibrary.org describing the issue, steps to reproduce, and potential impact. Include "SECURITY" in the subject line. You will receive an acknowledgement within 48 hours and a resolution timeline within 5 business days.

---

## Threat model

This application stores biographical data — personal life stories, photos, and notes. The primary risks are:

| Threat | Mitigation |
|---|---|
| User reads another user's biography content | Supabase RLS: all biography/section queries check `auth.uid() = user_id` |
| Anon visitor accesses private biography via share token | Share-token path uses a signed RPC (`get_biography_by_share_token`); `link_only` visibility excluded from general anon SELECT |
| Privilege escalation (user → admin/reviewer) | Role stored in `profiles.role`; only `super_admin` may change it; role changes are logged in `role_change_log` |
| AI endpoint abuse / prompt injection | Limits enforced by the server routes: grammar in `lib/ai/grammar-limits.ts`, Echo in `lib/agents/thread-service.ts`, token caps per day, week and month in `lib/ai/token-caps.ts`; transcription limits itself in its Edge Function. Content passed to AI is user-owned text only |
| Mass scraping of published biographies | `increment_view_count` only bumps rows with `status = 'published'`; no rate-limit on public reads — treat published content as public |
| Anon executes housekeeping / trigger RPCs | Migration `20261024100000`: `cleanup_ai_rate_limits_30d` is `service_role` only; trigger-only functions revoke EXECUTE from `anon`/`authenticated`; `get_ai_usage` requires `p_user_id = auth.uid()` (or `service_role`) and revokes `anon` |
| Spoofed `userId` on client error reports | Edge Function `log-error` ignores body `userId`; sets `user_id` only from a verified session JWT (not the anon key); global 60/min and per-user 20/min caps |
| Secrets of private links left in the error log | Client and `log-error` drop query string and fragment from the address; rows are deleted after 90 days |
| Service-role key exposure | Key is never exposed to the client; used only inside Edge Functions and server-side API routes |
| Frozen/moderated biography edits | `is_frozen = true` blocks UPDATE via RLS policy (`add_frozen_update_block_policy` migration) |
| Admin action accountability | Staff actions on biographies, reports and accounts are written to `admin_action_log` by the server, together with the action |

---

## Row Level Security basics

Every table has RLS enabled. The general pattern:

- **SELECT** — `auth.uid() = user_id` (or membership check for shared resources).
- **INSERT** — `WITH CHECK (auth.uid() = user_id)`.
- **UPDATE / DELETE** — both `USING` and `WITH CHECK` where appropriate.
- Policies never use `USING (true)` for authenticated data.
- Anonymous access is limited to: public/published biographies. `moderation_reports` has no INSERT policy: reports go through the server route, which requires a session.

The `profiles` table uses a `SECURITY DEFINER` helper function to avoid RLS recursion when checking roles. Do not query `profiles` directly inside RLS policies — use the helper.

---

## Author text shown as HTML

The public reading page shows author text with `dangerouslySetInnerHTML`. The defence is `storedToSafeHtml` (`lib/archive-markdown.ts`), which rebuilds the HTML from archive Markdown with a closed list of tags. Any `dangerouslySetInnerHTML` that receives text written by a person must go through it.

---

## What is NOT in scope for the current threat model

- DDoS / volumetric attacks (handled at infrastructure level by Infomaniak).
- Supabase platform security (Supabase's responsibility).

---

## Adding new tables or endpoints

Before shipping any new table or API route:

1. Enable RLS immediately: `ALTER TABLE t ENABLE ROW LEVEL SECURITY;`
2. Write the minimum necessary policies — no catch-all `USING (true)`.
3. If the route calls the Infomaniak AI API, it must go through `lib/agents/infomaniak-client.ts` (the only client: it records every call in `ai_token_usage`) and pass the rate limits and token cap of its purpose. Never call the API directly from client code.
3b. Columns that only the server may write (publication status, screening result, freeze, dates, role, account status) are protected by `BEFORE INSERT OR UPDATE` triggers that check `current_user`, not the JWT. Do not make those trigger functions `SECURITY DEFINER`, and write those columns only with the service role (see migration `20260930120000_server_only_columns_and_reports.sql`).
3c. Text is writable only in the closed list of working states (`draft`, `sections_complete`, `final_version`, `pdf_draft`, `revision_requested`): triggers `a01_*` on `biographies` and on the child tables that reach the public page, the PDF and the archive (`biography_sections`, `biography_book_structure`, `person_events`, `person_relations`, `biography_media`). They do not stop the service role, so any server route that writes author text with the service role must check the status itself (`canAuthorWriteText` in `lib/publication-state.ts`). Migration `20260930120150_author_text_whitelist.sql`.
3d. Any server path that sets `status = 'published'` goes through `gatedPublish` (fingerprint of the public text compared with what the screening examined, trace in `publication_records`). A test fails if a new path does not. See ARCHITECTURE.md §6b.
3e. Emergency exit for the security migrations: `supabase/rollback/20260930_security_rollback.sql` (never applied automatically). Use it only if production breaks; it reopens the direct writes the guards stop.
4. Never log request bodies that may contain biography text or auth tokens.
