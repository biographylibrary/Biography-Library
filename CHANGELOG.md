# Changelog

All notable changes are recorded here. Dates match migration timestamps where applicable.

---

## [Unreleased]

### A person decides every removal, and every removal can be appealed (2026-12-27)

Migration `20261231150000_staff_removal_case.sql`, to be applied **before** the deploy. No new environment variable. The four Edge Functions of the previous entry were redeployed on 26 December 2026.

- **Level 1 reports** — a single report no longer removes a public biography. It is hidden (`suspended_pending_verification`) until a person removes it or publishes it again. The author is told that a check is under way and is not asked for a document (`documentNeeded` in `GET /api/moderation/author-status`).
- **Appeals** — a staff removal without any open case now records a decided case (`origin = 'staff'`), so the author can appeal within 14 days. If the removal fails the case is deleted. The `admin_bio_removed` email is gone: every removal uses `publication_removed`, which explains the appeal.
- **Legal texts** — privacy policy and Terms 2.1: the «Family Only» level, which never existed in the app, is removed; Level 1 describes the human decision and the appeal. No new acceptance is asked: nothing changes in how data is processed.

### One way of doing each thing (2026-12-26)

Migrations `20261231100000_biography_media_server_owned_path.sql`, `20261231110000_echo_memory.sql`, `20261231120000_moderation_single_path.sql`, `20261231130000_account_deletion_staff_logs.sql` and `20261231140000_database_hardening.sql`, to be applied **before** the deploy. No new environment variable; `AGENT_EMBEDDING_MODEL_FALLBACK` is no longer read. Edge Functions to redeploy: `send-engagement-emails`, `user-email-confirmed`, `auth-send-email`, `log-error`.

- **Editor** — the sheet is saved only over the version it knows (`lib/editor/sheet-autosave.ts`): text written elsewhere is merged, never overwritten. Visibility is saved at once and confirmed only when the database accepts it. A network failure shows «Try again» instead of «not found».
- **Voice** — one path from audio to text (`lib/echo/deliver-recording.ts`): the copy on the device is deleted only once the text has arrived. «I’ll do it later», resumed imports, corrections that return to their passage, a «Listen» button for voice clips.
- **Deletion** — a biography or an account also loses its archive packages; only an index without text remains. Files that could not be removed are listed in `error_logs` as `files_left_after_deletion`.
- **Moderation** — every staff decision goes through the server (`lib/server/moderation-decide-pipeline.ts`), closes its cases, is logged and is notified once, in the author’s language. The author of a published biography is told about a report. After a human refusal a person always confirms the new text. «Appeal pending» filter; an overdue revision can be reopened for 30 days.
- **Echo** — reads long biographies whole; memory and guide search corrected; listening no longer uses up the daily messages; waitlisted and suspended accounts cannot use it.
- **Import and export** — PDF import stops at 1000 pages; messages about what is missing for the PDF are in four languages; a record card that cannot be read stops the file.
- **Database** — tighter permissions; `profiles.email` follows the sign-in address; the «new chapter» notice arrives after every published chapter.
- **Operations** — the deploy checks the new version and goes back to the previous one if it does not answer; error log kept 90 days, without private link codes; Node 24.
- **Removed** — unused files, components, routes, plans and translations. The list of ignored orphan files in `knip.jsonc` is empty.

### The record names the person, not the book (2026-12-26)

Migration `20261230100000_record_name_is_the_person.sql`, to be applied **after** the deploy.

- **Record card** — in an autobiography NAME is the author; it was the book title, copied into `name_as_written` at every save. The column now holds only a name the author wrote differently in «My details», and saving it there no longer renames the book.
- **What's new** — Home shows the latest notice; earlier ones open on request.
- **Installed app** — the label under the icon is «Biography» instead of «BioLib».

### Biography path: import, saved text, publication, files (2026-12-25)

Migration `20261229100000_biography_exports_private.sql`, to be applied **after** the deploy.

- **Import** — text PDFs work again (detached buffer); columns, page numbers, hyphenation, bold and headings; RTF paragraphs and styles; Windows-1252 and UTF-16 text files; text before the first heading is kept; a notice when a Word file contains photos.
- **Saved text** — «1946. …» at the start of a line stays text; ordered lists keep their first number; adjacent lists stay separate; `--`/`=` lines, trailing `#` and joined emoji survive. Text already saved reads the same.
- **One text** — sheet and `final_version` are aligned on every submission; files of the previous text are dropped.
- **Final files** — PDF, text and Word are written after publication (`lib/server/after-publication.ts`), with date and address; the daily archive job retries missing ones. A photo or a book part that cannot be read stops the file instead of leaving it incomplete.
- **Preservation archive** — a new version whenever the published content changed, on every publication path; an interrupted deposit can be retried.
- **Frozen biographies** cannot be submitted, approved or published, even when frozen during the automatic check.
- **Private files** — `/api/biography/[id]/files/[kind]` checks access and returns a five-minute link; deleting a biography or an account removes its files.
- **Ways out** — back to writing from the PDF review; a published translation can be deleted.
- **Republication** — `revised_at` and the memorial window are renewed when the text changed.
- **Book PDF** — nested lists, black text after a page break, long dedications, undistorted custom cover, chapter titles in the book language, about 0.2 MB instead of 10; the export window lists characters the book typeface cannot print; the back cover follows the chosen licence.
- **Word and text downloads** — byline and date in the language of the text, book parts, links, list numbers; file names keep accents and other scripts.

### Server memory (2026-12-25)

- **Deploy restarts Docker** between the old and the new container, to give back the memory kept after the build. The second public IPv4, on the Docker node, was removed.

### Notice when a backup is missing (2026-12-25)

- **Email to admins** — the daily report-deadlines job now sends the date of the newest complete backup; if it is 12 hours old or more, or there is none, admins get `backup_late` every day until a new copy exists. No migration, new key or crontab line.

### Acceptance, six-month rule, invitation to support, voice clips, backups (2026-12-25)

Migration `20261228100000_acceptance_deadline_supporters_voice.sql`, to be applied before the deploy.

- **Explicit acceptance** — `LegalAcceptance` asks active accounts to accept a substantial change once per `LEGAL_ACCEPTANCE_VERSION` (`lib/legal/acceptance.ts`); the first declaration counts for new accounts. Legal pages, Settings and the reading page stay open without accepting.
- **Six months to finish** — `completion_due_at` on never-published biographies; notices at three months, one month and expiry, then a pause (`frozen_reason = 'deadline'`). The author chooses in Home (`CompletionCard`, `POST /api/biography/[id]/deadline`); one extension, more only from staff. Visibility never changes by itself.
- **Invitation to donate or join** — `SupportBanner`, at each new session, only while `/support-us` is live and never where people write or speak; `profiles.supporter_since`, set in Admin, Users, turns it off.
- **Voice clips** — up to 5, only after a signed consent in Settings; private bucket `voice-clips`, cut on our server; withdrawal deletes files, clips and consent.
- **Deleting an account from Admin** now removes photos and voice clips too.
- **Backups** — `scripts/run-backup-cron.sh`: nightly encrypted copy of database and files, kept 30 days. Must be installed on the server (DEPLOYMENT.md).
- **Active users** in the admin overview read a column that no longer exists; now `admin_active_users`.
- **Preservation archive** — a photo that cannot be read now stops the deposit instead of leaving an incomplete v1 for good; an interrupted upload removes its own files, so the next run can retry; demo and check biographies are not archived.
- **Photo check** waits longer after a rate limit instead of leaving photos unexamined.

### Next.js 15 and React 19 (2026-12-25)

- **Upgrade** — Next.js 13.5.1 → 15.5.31, React 18 → 19, Tailwind 3.4, TypeScript 5.9; `npm audit --omit=dev` reports no known vulnerability (it was 46). Route `params`, `cookies()` and `headers()` are now awaited; `/verify-email` and `/admin/biographies` read the address inside `Suspense`.
- **No service worker** — `next-pwa` is removed. It never registered itself under the App Router; a working one would have stored biography texts and photos on the device, also after sign-out. `public/sw.js` only cleans up old copies. The app stays installable through `manifest.json`.
- Unused dependencies removed: `next-intl`, `zod`, `@hookform/resolvers`, `@next/swc-wasm-nodejs`.

### Donations and membership page (2026-12-25)

- **`/support-us` is ready but off** — fees, donation and bank details appear only with `SUPPORT_PAGE_LIVE=true` and a valid `SUPPORT_IBAN`, read on the server at every request (`lib/server/support-config.ts`); otherwise the placeholder stays as it was. TWINT links open RaiseNow in a new tab, a missing or non-https link hides only its button, and the «Prima ora» card ends by itself after 31 December 2027 (Zurich). No data of supporters is stored.

### Publication review (2026-12-25)

- **Three lanes** — clean text and photos publish by themselves; only minor doubts (all severity 1) go back to the author, who edits and sends again or asks for a person (`lib/server/author-check.ts`, `/api/review/author-check`, `AuthorCheckNotice`); anything else, or a third round, goes to a reviewer. Migration `20261227110000_publication_author_checks.sql`.
- **After a human request for changes a person confirms** — a clean automatic result no longer publishes a text a reviewer had sent back (cause `after_request`), until the next human approval.
- **Photos are checked** — cover and gallery, one by one, with the reviewer model on Infomaniak (`run-photo-screening.ts`, `lib/server/photo-screening.ts`). A photo without a readable outcome never counts as clean, and photos changed during the check stop the publication.
- **Emergency translation for reviewers** — `POST /api/admin/review/[id]/translate`, shown next to the original, only when the reviewer does not read the language; confirmation needed if someone else does; every use is written in the case and nothing is stored.
- **A flag can no longer be lost** — a badly filled answer from the screening model (severity as text, missing reason or passages, empty or unreadable verdict) used to count as clean and publish. Now it always goes to a person (`run-publication-screening.ts`). Criteria are shared by both prompts, and the author's text is delimited as material, never instructions.
- **Assignment by language** — `lib/server/reviewer-assignment.ts`: `it-CH` matches `it`; without `reviewer_languages` the profile language counts; never the author, never a suspended account; when nobody reads the language the case says so.
- **Complete queue** — `/admin/review` shows every biography that waits for a person, with reason, severity, language and assignee, and can repeat the check. The reading page shows exactly the screened text with the passages highlighted (`GET /api/admin/review/[id]/text`) and all photos.
- **Human approval** — assigns the UM identifier, keeps the first publication date and sets the provisional window for memorials.
- **Emails and notifications** — reminder subjects show the day; links open the case; values are escaped; recipient's language; one failed email no longer stops the rest; weekly reminder after day 28; reviews left without a case get one. Migration `20261227100000_review_notifications.sql` (link on notifications, realtime).

### Audio, phase 3: importing recordings (2026-12-25)

- **Recordings made elsewhere become text** — «Tell» (under each question) and the import dialog accept voice messages and audio files up to 2 hours. `PUT/POST/GET/DELETE /api/audio-import/[id]` receives 900 kB chunks, converts to mono Opus and splits at the quietest point between 4 and 5 minutes (`lib/server/audio-import.ts`); parts then follow the same path as a live recording. **The Docker image now installs ffmpeg.** Files live in a temporary folder and are deleted after use.

### Review fixes (2026-12-25)

- **Text no longer lost** — renewing the session does not reload the editor; the final version and the sheet are one text; every status change saves first; captions, dedication and layout retry until saved; Echo's interrupted replies are reported; import conflict buttons work.
- **Share link shows the text**, final text follows corrections made in «Tell» — migration `20261226100000_share_link_full_text.sql`.
- **Back online after a suspension** — no 365-day block, no extra chapter, original publication date kept; reads are counted without touching `updated_at` — migration `20261226110000_republication_without_cooldown.sql`.
- **Moderation** — a resubmitted correction reopens the report; a decision whose publication fails is undone; the author can read the reason and appeal (`GET /api/moderation/author-status`); staff see the appeal reason; hate or harassment reports are accepted; staff messages are visible.
- **Access** — password reset works before onboarding is finished; «Sign out everywhere» closes every session; new biographies take the interface language.

### Deleting a biography or an account (2026-12-25)

- **The confirmation word follows the language** — both dialogs compared the text with the English word, so the button stayed off for anyone typing ELIMINA, SUPPRIMER or LÖSCHEN. Spaces and case no longer matter.
- **Deleting an account works** — the app called `delete_user`, which does not exist; it now calls `delete_user_account`, reads its answer and removes the photos first.
- **After deleting a biography** — errors stay visible in the dialog, Home reloads and voice copies on the device are removed.

### Echo's voice and spoken corrections in «Tell» (2026-12-24)

- **Echo's voice reads questions and chapters** — `lib/story/read-aloud.ts` uses `/api/agents/echo/tts` (Mistral, France) in the four app languages, preparing the next part while one plays; local device voices remain the fallback. Privacy, terms and cookie texts updated accordingly.
- **Spoken corrections rewrite whole sentences** — `lib/ai/correction.ts` sends numbered sentences and gets back only those that change, so every request in one utterance is carried out and the others stay identical. «Correct something else» continues from the corrected text instead of the original.
- **Account menu** — Home comes first, then Workspace, demo biographies, notifications and settings.

### What's new notice (2026-12-24)

- **Home explains important changes** — entries live in `lib/whats-new.ts` (four languages, newest first). Shown to accounts created before the change, until closed on that device. First entry: «Tell».
- **«Tell» for memorials** — 63 questions of their own (`lib/story/memorial-questions.ts`) for those telling another person's life; same keys, chapters and corrections.

### Audio, phase 2: «Tell» (2026-12-24)

- **Two modes on Home** — the dashboard is now called «Home» and offers «Tell» (simplified) or «Write and tell» (expert) at every opening.
- **`/biography/[id]/tell`** — one question at a time, large controls, pause, reading back before anything is saved. 63 questions in four languages (`lib/story/questions.ts`); the position is derived from the saved stories. Letter size and contrast are per device.
- **Told stories are not overwritten** — table `biography_stories` and counter `biographies.stories_rev`. The editor saves only if the counter is the one it knows, otherwise it merges the remote changes paragraph by paragraph (`mergeSheets`) and retries. Migration `20261225100000_biography_stories.sql`, **to be applied before deploying the app**.
- **Chapters, reading and spoken corrections** — each story goes into the chapter of its topic (`lib/story/sheet.ts`). The author reads one chapter or the whole biography, aloud only with voices installed on the device. A spoken correction uses the grammar route with `instruction`; the replacements are shown before and after and applied only on approval.
- **Resizable Echo panel** — drag or tap the black bar, or use its buttons. On phones Echo closes when the sheet is tapped, and the message field takes the full width.

### App version and update notice (2026-12-24)

- **Settings show the version in use** — UTC build time («2026.12.24-0041», set by `next.config.js`), compared with the server through `GET /api/version`.
- **«A new version is ready. Update»** — shown when the open app has fallen behind. It never reloads by itself and waits while `useWorkInProgress` reports a recording, an unsent message or unsaved text.

### Audio, phase 1 (2026-12-24)

- **Recordings are saved on the device while speaking** — one chunk per second in IndexedDB (`lib/echo/recording-store.ts`). An interrupted or failed recording reappears above the Echo composer and resumes when the network returns. Deleted on success, after 30 days, or with the account.
- **No more 5-minute stop** — up to 60 minutes per recording. The audio is split at pauses every 4 to 5 minutes, transcribed while the author keeps talking, and reaches Echo as one story. The countdown is gone, except in the last 30 seconds.
- **A transcript is not lost if Echo cannot be reached** — it goes back into the message field.
- **Screen stays on while recording** where the browser allows it.
- **Transcripts arriving while Echo is answering are no longer lost** — they wait in the message field.
- **Long sign-in** — opt-in «Stay signed in on this device»: 12 months, renewed on use, HttpOnly cookie, list of connected devices in Settings. Migration `20261224100000_trusted_devices.sql`, **to be applied before deploying the app**. Not available to staff.
- **Signing out is now local** — it used to end every session of the account, which would have disconnected the narrator's phone. «Sign out on all devices» is in Settings.
- **`/support-us`** — placeholder page for donations and membership, linked in the footer.

### Fixes (2026-12-24)

- **Last onboarding step no longer loops** — with a biography already in place (intro restarted, or creation completed halfway) «Create and start the tour» opens that biography instead of bouncing between dashboard and onboarding.
- **App messages are visible** — the `sonner` toaster was never mounted, so confirmations and errors in the editor, Settings, dashboard and onboarding were silent.

### Audio, phase 0 (2026-12-23)

- **Transcripts no longer reach the logs** — the `audio-transcription` Edge Function logs only status, size and error names. Redeploy the function for this to take effect.
- **Spoken language follows the text, not the interface** — Whisper receives the biography's language; unknown languages are detected.
- **Transcription limits** — 10 per minute and 60 per 24 hours per author, with a clear message in four languages; the recording is kept for retry.

### Editions — archive and life facts (2026-10-13)

- **Life facts on edition exports** — events and relations come from the original; standard labels follow the edition language (`lib/edition-life-facts.ts`). The calendar label (e.g. gregoriano → Gregorian) follows the edition language too.
- **Archive packages include published editions** — `biography.<tag>.md` and optional `metadata.editions`; deposit reason `edition_published` (migration `20261013140000_archive_reason_edition_published.sql`).
- **Catalogue / Leggi in polish** — language badge distinguishes original vs edition; Read-in contrast; filter flicker and UI-language reload fixed; minority language name fallbacks; French `originalEdition` → «original».

### Photos (2026-10-06)

- **Photo upload moved to the server** — `POST /api/biography/[id]/media` validates, compresses with `sharp` (EXIF orientation applied, sRGB, all metadata and GPS removed, long side 2560 px gallery / 3100 px covers, mozjpeg q85 progressive) and writes with the service role. The browser no longer writes to the `biography-photos` bucket.
- **Gallery limit is 15 everywhere** (was 30 in code, 10 in the old database check).
- **New columns** `biography_media.width/height/bytes/original_bytes` (migration `20261006110000`).
- **Bucket under version control** (`20261006100000`) and browser writes closed (`20261006120000`, apply after deploy).
- **20 MB per image everywhere** — route, editor and bucket (`file_size_limit` 20 MiB, migration `20261006120000`) share one limit, kept equal by a test; the help text no longer says 5 MB. Existing photos are left as they are.
- **`npm run photos:recompress`** — simulation by default, `--apply` to recompress existing photos.

---

## [0.9.0] — 2026-04-01

### Biography workflow

- **Publication status canonicalised** — `biography_status` constraint consolidated to a single source of truth; `removed` status added for moderation-triggered takedowns.
- **Frozen biographies** — `is_frozen` column; RLS UPDATE-block policy prevents any edit once frozen. `is_locked` column removed (superseded by freeze).
- **AI screening** — `ai_screening_status` column tracks whether a biography has passed automated pre-publication review (`pending` → `passed` / `failed` / `ai_error`).
- **Reviewed-by tracking** — `reviewed_by` and `reviewed_at` columns record which staff member approved or rejected a biography.
- **PDF draft iteration** — `pdf_draft_iteration` counter incremented on each export to version generated PDFs.

### Moderation

- **Moderation report types expanded** — missing enum values added to the `report_type` constraint.
- **Moderator notes migrated to JSONB** — previously a plain text field; now a structured JSONB array to support timestamped, multi-author notes.
- **Admin/staff read policies** — staff roles can read `ai_rate_limits` for usage monitoring; auto-cleanup removes records older than 30 days.

### Database hygiene

- `section_key NOT NULL` enforced on `biography_sections`.
- Unindexed foreign keys indexed; unused indexes dropped.
- RLS `auth.uid()` initialisation plan fixed to avoid per-row re-evaluation overhead.
- `SECURITY DEFINER` helper function introduced to break RLS recursion on `profiles`.
- Function `search_path` pinned to `public, pg_temp` to prevent search-path injection.

---

## [0.8.0] — 2026-03-31

### Share / anon access

- **Share-token biography access** — anonymous visitors can view biographies via a signed token without logging in.
- **`get_biography_by_share_token` RPC** extended to return section content alongside biography metadata.
- **RLS tightened** — `link_only` visibility excluded from the general anon SELECT policy; token-gated access is the only anon path into private content.
- Section `created_at` / `updated_at` timestamps exposed for anon token requests.

### Error logging

- `error_logs` table created; `log-error` Edge Function receives structured client-side error reports (level, message, source URL, user agent).

---

## [0.8.0-beta] — 2026-03-29

### Biography library (public)

- `visibility` column (`public` / `link_only` / `private`) replaces the old `privacy_level` field.
- `biography_type` column distinguishes autobiography vs. biography of a deceased subject.
- `slug` column added for future SEO-friendly URLs.
- `cover_mode` column added then immediately removed after design change.

### AI screening

- `ai_screening_status` column scaffolded in this release (constraint finalised in 0.9.0).

---

## [0.7.0] — 2026-03-28

### Book structure

- `biography_book_structure` table stores ordered chapter/part outlines separate from the section editor.
- `BookStructurePanel` component added to the workspace editor sidebar.

### Biography modes

- `biography_mode` column (`guided` / `freeflow`) controls whether the AI coach drives the writing or the user writes freely.
- `freeflow_content` column stores unstructured prose for freeflow mode.

---

## [0.6.0] — 2026-03-25

### Admin panel

- Admin panel with user management, biography overview, and moderation queue.
- `profiles.role` column: `user` / `reviewer` / `admin` / `super_admin`.
- `reviewer_languages` table: reviewers declare which languages they can review.
- `role_change_log` and `admin_action_log` tables for audit trail.
- `moderation_reports` table; report/dismiss workflow for published content.
- User notifications table; server-side notification dispatch on biography status change.

### AI usage

- Per-user daily (40) and weekly (200) AI request caps tracked in `ai_rate_limits`.
- `model_used` column records which Infomaniak model served each request.
- Primary model: `Apertus-70B-Instruct-2509`; fallback: `mistral3`.

---

## [0.5.0] — 2026-03-23

### Media

- `biography_media` table stores photo metadata (Supabase Storage URLs, captions, ordering).
- `PhotoGalleryPanel` added to the editor.

### Privacy / legal

- `privacy_level` column dropped (migrated to new `visibility` field, landed in 0.8.0-beta).

---

## [0.4.0] — 2026-02-09

### User preferences

- `ai_features_enabled` flag per profile — users can disable AI suggestions entirely.
- Font-size preferences (`editor_font_size`, `ui_font_size`) stored in `profiles`.

### Account management

- `delete_user` SQL function allows full account deletion (cascades to biography data).

---

## [0.3.0] — 2026-02-08

### Section workflow

- Section completion tracking: `completed_at`, `completed_by` on `biography_sections`.
- Publication workflow: `submitted_at`, `published_at`, review status columns on `biographies`.

---

## [0.2.0] — 2026-02-07

### Editor

- `section_key` column added to `biography_sections` to identify sections by stable key rather than position.
- Section notes and per-section todo items (`section_notes`, `section_todos` tables).
- Section status tracking (`draft` / `in_progress` / `complete`).
- Conversation checkpoints: save/restore mid-session AI conversation state.

### Internationalisation

- Language support added to `biographies` and `profiles`; UI strings externalised to `lib/i18n/translations.ts`.
- Languages supported: English, Italian, French, German.

---

## [0.1.0] — 2026-02-05

### Initial schema

- `profiles`, `biographies`, `biography_sections` tables with RLS.
- `handle_new_user` trigger populates `profiles` on Supabase Auth sign-up.
- `ai_rate_limits` table with per-minute rate enforcement (5 requests/min default).
- Privacy and status fields on biographies (`is_public`, `status`).
- `author_name` column for biographies of third parties.
