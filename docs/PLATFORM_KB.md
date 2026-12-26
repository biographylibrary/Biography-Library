# Biography Library — Platform Knowledge Base

Version: 1.39 — 2026-12-27

<!-- internal -->
Reference language: English. Echo, Help, and platform assistants answer in the user's language using these facts. Update this file whenever product rules or UX change, then run `npm run kb:sync`.
<!-- /internal -->

## account_and_biography_model
<!-- public-title: One account, one biography -->

Each user account manages exactly one biography project: either an autobiography (your own life story) or a memorial biography (about a deceased person). You choose the type once during the introduction wizard at `/onboarding`; you cannot add a second biography to the same account or switch type by creating another biography on that account.

Common scenarios:
- Your autobiography and a memorial for your father: create two separate accounts with different email addresses.
- Memorial biographies for multiple deceased relatives (e.g. father and mother): one account per person.
- Two siblings writing about the same deceased parent: two separate accounts; each biography is an independent perspective (they may be linked on the profile in the future).
- You started a memorial but later want your own autobiography: register a new account and complete onboarding as autobiography.

Why one biography per account: keeps a single narrative focus, clear legal declarations per project, and simpler moderation and AI coaching.

If unsure which account to use, contact support at https://biographylibrary.org/contacts.

Deleting. When you delete a biography or your account, the text, photos, files and the copies kept in the archive are removed. Only an index without text or personal data remains, and the UM identifier keeps answering that it was issued. Backups are erased within 30 days. After deleting a biography you can create a new one with the introduction, also a memorial.

## platform_intro
<!-- public-title: What Biography Library is -->

Biography Library is a permanent, open-source, non-profit digital archive run by an association in Lugano. The application and AI writing inference run in Switzerland (Infomaniak). The database and sign-in are on Supabase, in Switzerland. If you use spoken voice replies, those may be generated in the European Union. Users write autobiographies or biographies of deceased direct family members. It is not a social network or commercial data business. The platform and its assistants do not give legal, medical, tax or psychological advice. When uncertain, contact https://biographylibrary.org/contacts.

<!-- internal -->
Assistants explain how the platform works in clear, simple language. They do not give legal, medical, tax or psychological advice. When uncertain, direct users to https://biographylibrary.org/contacts.
<!-- /internal -->

## manifesto
<!-- public-title: Principles -->

Key principles: (1) Every life deserves memory. (2) Only your own autobiography or a deceased direct family member's biography. (3) Open source AGPL v3. (4) Ethical open-source AI for writing help (Infomaniak in Switzerland); AI helps writing, never replaces the author’s voice; can be disabled. Spoken voice may use a separate EU provider. (5) Identity declared at registration, 18+. (6) Privacy: private, link-only or public visibility; data never sold. (7) Strict moderation for illegal/harmful content. (8) No ads or data sales. (9) Long-term preservation commitment. (10) Non-profit association governance in Lugano.

## registration_and_onboarding
<!-- public-title: Registration and introduction -->

Registration needs first name, last name, email, password. Must be 18+. New accounts join a waitlist: the public home `/` is the waitlist landing; sign-in is at `/login`. After email confirmation you see only your registration date, never a queue position. The association enables access when your turn comes; you then complete the introduction wizard at `/onboarding` (not Home) to create your one biography: choose type (autobiography or memorial of a deceased direct family member), confirm legal declarations, enter title or protagonist/writer names, and pick visibility. There is no choice between guided chapters, import, or a finished text. You arrive on one blank page. Home only shows your existing biography; it does not offer memorial setup. The public catalogue and UM resolver stay public without an account.

<!-- internal -->
New accounts have `account_status = waitlist`. Access is granted by staff.
<!-- /internal -->

Long sign-in: tick «Stay signed in on this device» at login, or turn it on in Settings, Connected devices. It lasts 12 months and is renewed each time the app is used; it suits a phone prepared by a family member for someone who tells their story. On iPhone and iPad, first add the app to the Home Screen, then sign in from there. In Settings you can disconnect a lost phone (it may stay open for up to one hour) or sign out on all devices. Signing out closes only the device in use. Changing the password disconnects every device.

Two ways to use the app: Home greets you and offers two large buttons each time you open it. “Tell” is the simplified mode: one question at a time in large letters, which you can also listen to, and a single main button to speak, with a pause. You then read your words back, and nothing enters the biography until you choose “That’s fine”. The path has nine topics with seven questions each; it is saved in your account and resumes where you left off. You can choose another question or topic. The nine topics become chapters: each story goes into its own chapter, whatever order you tell them in. “Read your biography” shows one chapter at a time or the whole biography and reads it aloud with Echo’s voice, in Italian, English, French and German. Echo’s voice is generated by a service in France, which receives the text to be read; for other languages, or if the service does not answer, the voices installed on your device are used. Under each passage, “Change this” lets you say what is wrong, even several things at once (for example “It was Locarno, not Lugano”), or say the sentence as it should be, add something, or, for a story, tell it again or delete it. A correction shows whole sentences before and after, with the new words underlined. With “Correct something else” you continue from the corrected text, and it is saved only if you choose “That’s fine”. “Write and tell” is the expert mode: the page, Echo, photos and publishing. To switch, go back to Home or, in “Tell”, open Settings, where you also find letter size and stronger contrast. “Tell” needs the AI features turned on and a text that can still be edited. For memorials it shows the name of the person remembered and asks other questions, meant for someone telling another person’s life. A story told on the phone is added to its chapter and is not erased by an editor left open on another device. While your words are being turned into text you can choose “I’ll do it later”: the recording stays on the device, and you pick it up again when you like. A correction or an addition that was interrupted goes back to the passage it was about.

App version: at the bottom of Settings you can see which version you are using and whether it is the latest. If the open app has fallen behind, a notice offers «Update». It never reloads by itself and does not appear while you are recording or while text is still unsaved.

Six months to finish: a biography that has never been published should be finished within 6 months. Home shows the date. In the last three months, and when the time is up, you choose there: publish it for everyone, share it only with people who have the link, or take 6 more months, once. We hope you will publish it, but the choice is always yours: nothing is shared or deleted automatically. If you do not choose, the biography is paused: you can read and download it, and editing resumes as soon as you choose. In case of illness or bereavement, write to support@biographylibrary.org. For people who already had an account, the 6 months start when they accept the updated texts.

Your voice: in Settings you can sign a written consent to keep up to 5 short clips of your voice, about 3 minutes in all, taken from recordings made in the app after you sign. It is optional. The clips are only kept, never published or used for anything else. You can listen to them, delete them or withdraw your consent, which deletes everything. Files recorded outside the app are not used.

Updated texts: when the privacy notice or the Terms change substantially, the app asks you to accept them. Without accepting you can still read and download your biography or delete your account.

<!-- internal -->
Completion deadline: `biographies.completion_due_at`, set by the database on insert or by `record_legal_acceptance`. `runCompletionDeadlines` (daily, `/api/cron/report-deadlines`) sends notices at three months, one month and expiry, then sets `is_frozen` with `frozen_reason = 'deadline'`. Link-only, published and translated biographies are exempt. Staff can grant 6 more months from Admin, Biographies. The invitation to donate appears at each new session only while `/support-us` is live, never in the editor or in «Tell», until staff marks the person as supporter in Admin, Users.
<!-- /internal -->

What’s new: when an important feature arrives, Home shows a notice that explains it. It stays until you choose “Got it”, on each device you use. If several are waiting, you see the latest one, and “See earlier news” opens the others.

<!-- internal -->
Not available for staff accounts.
<!-- /internal -->

## writing_modes
<!-- public-title: How writing works -->

One page, like a word processor. There are no fixed life chapters and no separate free-text mode. Chapters are the headings the author marks with Chapter title. They appear in the side list as anchors. If the text has no chapters, it stays whole; chapters are added later, not invented.

While you work on a biography, Echo keeps a private memory of your conversation: the chat history, a running summary, and short notes such as the people you mention, your preferences, the decisions you have made and the topics still open. It uses this memory only to help you pick up where you left off and to suggest questions when something seems to be missing. This memory is never part of the biography and is never shown to readers. It is erased when the biography is published, and deleted if you turn off AI features or delete the biography or your account. For how AI data is processed, see the Privacy Policy.

<!-- internal -->
Echo may suggest a shape, for example chronological, and must leave room for reflection, not a list of facts. Echo may privately remember broad life themes only to ask a question when something is missing. Those themes are never written as empty chapters and never shown as a required path.
<!-- /internal -->

## ai_tools
<!-- public-title: AI writing tools -->

Grammar check sits inside the Echo bar under the page (next to the microphone and send buttons), not in a menu in the formatting bar. Select the passage to check, up to 4000 characters (for example one paragraph), and press Check Grammar: it checks only that excerpt (typos and syntax, meaning preserved) using Apertus. If nothing is selected, or the selection is too long, a notice appears and nothing is sent to the AI. The AI usage counter sits in the formatting bar, above the character count, at the height of the formatting buttons. It shows daily (40) and weekly (200) limits: each check counts as one. Echo’s messages and listening have limits of their own. Reset daily midnight UTC, weekly Monday UTC. AI never invents facts or publishes automatically. Echo and the grammar check fix your text without changing your voice: they do not add facts, images or emotion, and they do not make a plain fact dramatic. You always see a proposal before it goes into the page. In a translation there are no AI tools at all: no grammar check and no Echo.

## conversation_mode
<!-- public-title: Echo under the page -->

There is no separate Conversation Mode toggle. The biography is one page and always editable. Echo sits under the page: a black bar labelled “Echo — your writing assistant”, open by default. Drag the bar to choose the height, tap it to use the full height, or use the Enlarge and Close buttons; on a phone, Echo closes when you tap the page to write. Closing the bar hides the conversation, the writing field, and the microphone icons. Opening it shows the conversation, then the writing field. Echo proposes changes and asks questions. A draft is copied into the page only if you accept it (Insert in editor, or reply yes). The chat itself is not copied. Older messages stay saved; they stay hidden until you open Earlier conversations. There is no floating Echo button. Share memories in natural language. Useful when a blank page is intimidating. Voice: you can speak without interruptions for up to 60 minutes at a time. The app turns the story into text little by little while you speak, and Echo receives it all together when you stop. While it records, a red REC bar shows the time elapsed, and the button becomes a stop square. A warning appears 30 seconds before the end; at the limit the recording stops and is turned into text on its own. If the transcription fails, a retry button sends only the missing parts again. While you speak, the recording is also saved on your device. If the app closes or the connection drops, your story appears again above the message field, with buttons to turn it into text or delete it; it starts again on its own when the connection returns while the app is open. The copy is deleted as soon as the text arrives, or after 30 days. Keep the app open and the screen on while you speak. Speak in the language of the text, the one set in Tools, Text language: the language of the interface does not matter. In 24 hours you can record about 4 hours of speech, or 60 short messages. Echo's replies are not read aloud until you turn the voice on with the speaker button; the choice is remembered in this browser, and one more click turns it off.

Echo reads the whole biography, even a long one, and can look for a name or go to a chapter. Echo does not change the title, the visibility or the settings: it explains where to do it. In Help, “Ask Echo” appears only when Echo can really open: AI features on, access granted and a biography still being written. If the voice service does not answer, or the listening limit of the last 24 hours is reached, a voice installed on your device reads instead; if there is none, Echo does not read aloud.

## editor_interface
<!-- public-title: The editor -->

The editor has no top bar. In the left menu: the biography title (click to rename) and the author name, written at the same size as the chapter titles. Then the chapter list, which fills only when a chapter title is marked. At the bottom of that menu: save status (Saved / Saving), Import text or audio (always visible), then Export (always visible). A thin divider, then Tools. Inside Tools: Visibility (opens a window to choose between Private by default, Family, with a link to copy: anyone who has the link can read, without an account, and Public, with a licence choice: once published, the biography is in the catalogue), My details or Who this person was, notes, photos, book structure, and review and publication. On an original, the language of the text is chosen in Tools, Language of the text; the Language button next to the font size takes you there. On a phone or tablet the same menu opens from the hamburger on the left of the site header, not from a bar under the header. On a narrow screen the formatting buttons fold into a menu labelled Style (Stile, Style, Stil). The closed menu keeps showing the chosen style until it changes: Bold, Italic, Title, List •, List #, or Quote. Chapter title is a bordered button on a wide screen and an item in that menu on a narrow one.

<!-- internal -->
Admin is only inside the account menu on the right, at every screen size.
<!-- /internal -->

## um_identifier
<!-- public-title: The UM identifier -->

Each biography receives one permanent UM identifier when it is created. It is never replaced and never regenerated. The written form looks like UM-0000-XXXX-XXXX-XXXX: UM, a hyphen, the UM year with at least four digits, then the rest. Year 0 UM is Gregorian 2026. Hyphens and letter case do not change which identifier it is. Only Biography Library (Lugano, CHE-416.014.530) issues identifiers. Nobody else invents one. The public explanation is at /um-identifier. The canonical address is https://id.biographylibrary.org/ followed by the identifier. An issued identifier keeps answering. If the biography cannot be read, the page says the identifier exists and the content is not available. It does not answer as a missing page. The UM year is for archive dates (publication, credits, PDF colophon, site footer). It is never a birth year or a death year.

<!-- internal -->
Do not invent a UM identifier.
<!-- /internal -->

## publication_review
<!-- public-title: What happens when you publish -->

After you send a biography, an automatic check reads the whole text that will go online: chapters, book parts, captions, names. It also looks at the photos. If it finds nothing to report, the biography is published by itself. If it has only minor doubts, the biography comes back to you: you see which sentence or photo and why, and you can change it and send it again, or ask a person to read it as it is. If a person had already asked for changes, a person also confirms the correction. If there is something more serious, or if the check does not work or is not certain, a person reads the text and decides. In both cases nothing is published in the meantime. Hard memories told soberly, such as war, illness, grief or abuse suffered, are not a reason to stop a biography.

The case goes to a reviewer who reads the language of the text. You receive an email and a notification, in your language, when the review begins and when it ends. If changes are needed you see the reason, and the text can be edited again. If no one who reads the language is available, in an emergency the reviewer can have the text translated automatically, only to decide: the translation is not published.

From the PDF review you can go back to writing with “Back to writing”: the text stays as it is and the PDF review starts again from the beginning. A translation can also be deleted after it has been published; the original and its photos are not touched. A biography blocked by the platform cannot be sent or published until the block is removed.

Reports and appeals. When someone reports your published biography you receive a notice, without any detail about who reported it. If the report is very serious, the biography leaves the catalogue at once until a person decides: no report removes it on its own. If a person asks for changes or removes the biography, you see the reason and can appeal once, within 14 days of the decision. After such a decision a person always confirms the new text.

<!-- internal -->
Reviewer queue (/admin/review): every under_review biography is visible with the reason (flagged, minor doubts with a review requested by the author, photos not checked, check failed, text changed, incomplete), the assignee and a badge when no reviewer reads the language. "Repeat the check" screens the current text again and publishes it if it passes. Reviewer languages are set in Admin, Users; without a setting, the profile language counts. A case is never assigned to the author of the biography. Reminders on days 7, 21 and 28, then weekly. A review left without an open case for two hours gets one from the daily job.
Author lane: only severity 1, no human case before, at most two returns, then a person decides (table publication_author_checks, notice in the editor). Emergency translation: in the reading page, only for staff who do not read the language; if someone reads it, their names are shown and a confirmation is required; every use is written in the case.
Level 1 report: the biography becomes suspended_pending_verification and no document is asked for; a person removes it or publishes it again from the case. A staff removal without any report creates an already decided case (origin staff), so that the author can appeal.
Staff: /admin/moderation has the filter and label “Appeal pending”; pending appeals are recalled every week. Only administrators can take a case assigned to a colleague. A frozen biography must be unfrozen before it is approved. An overdue revision can be reopened from Admin, Biographies: the author gets 30 more days.
<!-- /internal -->

## memorial_review_window
<!-- public-title: The first 30 days for memorials -->

Memorial biographies only. After a memorial is first published, and again after a later accepted republication, it stays in the public catalogue for a 30-day window marked “In the first 30 days” (Italian: Nei primi 30 giorni). During that window, and forever after it, anyone can file a report. Autobiographies do not get this window. The full rules are in the Terms of Service (/terms-of-service) and the Privacy Policy (/privacy-policy).

<!-- internal -->
There is no status called provisional. The 30-day window is the date column provisional_until. First publication sets the window to 30 days after published_at. A later accepted republication sets revised_at and a new 30-day window from revised_at. It does not replace published_at. The first archive package of a memorial is deposited only after the current window has passed.
<!-- /internal -->

## book_structure_photos
<!-- public-title: Book structure and photos -->

Book Structure panel (left sidebar): optional front matter (Dedication, Epigraph, Preface) and back matter (Epilogue, Acknowledgements, Credits) for PDF export. Notes & To-Do: private notepad, not exported. Photos: upload JPG/PNG/WEBP up to 20 MB each (the server resizes and compresses them, and removes the location and other hidden data), max 15 gallery photos, captions, reorder by drag; included in online reader and PDF gallery after last chapter.

## import_export
<!-- public-title: Import and export -->

Import text or audio is always visible, just above Export. Paste or upload .txt, .rtf, or .docx onto the one page; a .txt, .rtf, or .docx file can be up to 5 MB. A digital PDF whose text can be selected is also accepted, up to 30 MB and 1000 pages. The platform asks whether to keep the original cover. If yes, that picture is page 1 of the generated PDF. When its shape differs from the book page (176×250 mm), it is not stretched: it is centered on a beige border, the same color as the back cover. If the shape already matches, it fills the page. Bold, italics, and titles are kept only when the PDF font still records them. Headings become chapters in the side list. Text without headings stays whole; chapters are not invented. The inside is set again as text, not copied as a photograph of the pages. If the PDF is only a photograph or a scan, the platform says so clearly and does not promise handwriting recognition. If the page already has text, a question asks whether to replace it or add the new text at the end. Nothing is chosen in advance. Export is PDF, Word, and plain text of the whole page. Print-ready B5 PDF uses the cover and an optional photo gallery. Pre-flight check is available before the final PDF. Exported PDF and text are yours to print, share, or publish elsewhere.

The import keeps the text before the first heading, line breaks, accented letters in older text files, and bold, italics and headings from .rtf files. Photos inside a Word file are not imported, and a notice says so: add them in Photos. The PDF and Word files carry the dedication, preface and other parts of the book that are switched on, and dates in the language of the text. The book's typeface has no emoji and no non-Latin scripts such as Japanese or Arabic: before you create the PDF, the window lists the characters that will be missing; they stay online and in the Word and text files. If a photo cannot be downloaded, the book is not created and a message says why. The back cover shows the licence you chose, or “All rights reserved” if you chose none.

“Choose an audio recording” takes a voice message or a recording made outside the app: the most common phone formats (M4A, MP3, WAV, OGG, AMR and others), up to 2 hours and 300 MB, one at a time. A long recording is divided at the pauses, turned into text and shown as a preview before you add it to the page. In “Tell”, under each question, “Use a recording I already have” does the same and the text goes into that topic. Our server in Switzerland converts the file and deletes it straight afterwards; Infomaniak turns it into text. AI features must be on. If the import is interrupted after the conversion, you can resume it from the import window without choosing the file again.

Files of a published biography. The final PDF, the text file and the Word file are created just after publication, because only then do they have a date and a permanent address: they can take a few minutes. They open only for people who can read the biography. When the biography becomes private, goes back to draft or is deleted, the link no longer opens them.

The name in the record. The last page of the book and the preserved files carry a record with the person’s name. In an autobiography it is the author’s name; in a memorial it is the person remembered. To write your own name differently, open Tools, My details: the title of the book does not change.

<!-- internal -->
Ask first whether to keep the original cover. Do not stretch mismatched covers. If the PDF is only a photograph or a scan, say so clearly and do not promise handwriting recognition. Do not invent chapters.
<!-- /internal -->

## translations
<!-- public-title: Translations -->

An author can translate a published biography into any other language. The translation is written by the author, or by someone the author trusts: Biography Library has no automatic translation and does not correct or rewrite translated text. A translation can be started only when the original story is published, and a story can have one translation per language.

To start one, open the Tools menu and choose Translate into another language. The language field starts empty: type a language name or code and choose it. Then choose how to start: import a file that is already translated and proofread (the normal way, same as the normal import), start from a copy of the original to rewrite paragraph by paragraph, or start from a blank page. A translation that is still identical to the original cannot be sent for review.

A translation is a second edition of the same story. It is edited in the same editor, with the formatting bar and the chapters, but there is no grammar check and no Echo: only the author works on the translated text. The bar at the top of the editor says which story and language you are translating and links to the original; each time you open a translation, a message recalls these rules and flags what needs attention (book-structure parts still to translate, a revised original, an unpublished original, sections still identical to the original). Visibility and licence are always those of the original and cannot be changed on the translation. If the original is revised after the translation was last checked, a notice asks the author to check the translation and confirm that it is aligned.

Dedication, epigraph, preface, epilogue, acknowledgements, credits and the author copyright page of a translation are written in its own Book Structure panel. Reminders for book-structure parts still to translate and for photo captions still to translate appear in the message that opens with the translation, not in a bar at the top. The translation uses the cover and the photos of the original, with the translated title and text. Photo captions of a translation are written in Tools, Photos: above the photos you see the cover of the original, the same in the translation and without a caption; for each gallery photo of the original you see the original caption and write the translated one; a photo without a translated caption is shown without any caption, and the original's caption is never used in its place.

A translation goes through the same checks as the original: it is sent for review, the whole text is screened, and then it appears next to the original; it cannot be sent while the original is not published. A translation does not get a UM identifier of its own: the identifier written in a translation's files (PDF header and colophon, exported texts) is the original's. Deleting a translation (Tools, Delete this translation) does not touch the original or its photos.

Readers find translations in two places. In the public catalogue a story that has translations is shown once, as a single card, with the languages it is available in (for example EN, IT, FR). The language filter lists the languages that really exist in the catalogue, not a fixed list, and the search also finds the title of a translation: in that case the card shows that translation's title and opens it. On the reading page of a story that has published translations, a line "Read in" lists every available language, each written in its own language (for example Deutsch, français), with the original marked; the version being read is shown in bold and the others are links. Nothing changes language by itself: the address you share always opens the version it points to, and the choice of language belongs to the reader. Each language version also tells search engines about the others, so that a search in French can lead to the French text.

The record card in the files of a translation (PDF header, exported TXT and DOCX, archive Markdown) carries the identifier of the work, the language and the publication date of the translation, and the life facts of the original: birth, death, places of life and relations belong only to the original, so the card of a translation reads them from there. The fixed labels of the card (event, date, place, source, and the standard names of events, sources, relations and the calendar) are written in the translation's language; what the author wrote in their own words, such as a relation labelled "paternal grandmother", names, places and dates as given, stays exactly as written. When a translation is published, the archive copy of the story is deposited again as a new version that contains the original and one file for each published translation (biography.<language>.md); a translation never has a package of its own, and earlier versions are never rewritten.

## rights_chapters
<!-- public-title: Rights and later chapters -->

Author keeps full copyright; platform is custodian only. No commercial AI training on private or link-only biographies. Autobiography chapters: after first publish, new chapter allowed after minimum 365 days; published chapters are immutable. After author's death, autobiography frozen; family may write separate linked biographies using their own accounts. Deceased-person biographies: only direct family. Memorials have a 30-day window after publication (see “The first 30 days for memorials”); a report remains possible after that window, forever. Details: Terms of Service (/terms-of-service).

<!-- internal -->
See memorial_review_window: 30 days via provisional_until, not a provisional status.
<!-- /internal -->

## faq
<!-- public-title: Frequently asked questions -->

FAQ: One account = one biography (autobiography OR memorial). Need another biography? Use a separate account with another email. New accounts wait on the waitlist and see only their registration date, never a queue number. Cannot write a biography of a living friend (only your own or a deceased direct family member). Notes and to-dos are private and not exported. The biography is one page. Echo sits under it; closing the black bar hides the chat. There are no fixed life chapters and no free-text mode. Import text or audio is always visible, just above Export, and accepts Word or PDF; headings become chapters. Export stays visible at the bottom of the side menu and includes the whole page. Review blocks only if the page is empty, not because a life theme is missing. After death your autobiography is frozen; family writes separate biographies on separate accounts. Each biography has one permanent UM identifier. Memorials show “In the first 30 days” while that window is still open; they stay in the public catalogue. Commercial AI does not train on the archive.

<!-- internal -->
Memorials show “In the first 30 days” while provisional_until is still in the future.
<!-- /internal -->

## offline_manual
<!-- public-title: Using this manual offline -->

You can download this manual from Help in the site footer or in the editor menu. The file is a Markdown document you can open on your computer or load into any AI assistant. It describes how Biography Library works. It is not a substitute for the Privacy Policy or the Terms of Service.
