import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { leaveTimeForCorrections } from '@/lib/server/completion-deadline';
import { purgeAgentMemoryForBiography } from '@/lib/agents/purge-agent-memory';
import { runPublicationScreening } from '@/lib/agents/screening/run-publication-screening';
import { runPhotoScreening, type PhotoScreeningResult } from '@/lib/agents/screening/run-photo-screening';
import type { ScreeningPassage } from '@/lib/agents/screening/types';
import {
  canReturnToAuthor,
  clearAuthorCheck,
  readAuthorCheck,
  saveAuthorCheck,
} from '@/lib/server/author-check';
import { listPublicationPhotos } from '@/lib/server/photo-screening';
import {
  notifyAuthorPublicationEmail,
  notifyReviewerAssignedEmail,
  type ReviewCause,
} from '@/lib/server/email/publication-helpers';
import { NOTICES } from '@/lib/server/notifications';
import { pickReviewer } from '@/lib/server/reviewer-assignment';
import { resolveRecordLanguageTag } from '@/lib/record-language';
import {
  checkPublishGate,
  computePublicFingerprint,
  gatedPublish,
  recordScreening,
  type ScreeningVerdict,
} from '@/lib/server/publication-fingerprint';
import type {
  PreprintFeedback,
  PreprintRedFlag,
  PreprintSuggestion,
} from '@/lib/server/preprint-check';
import { STAFF_ROLES } from '@/lib/server/staff-roles';

export const SUBMIT_THROTTLE_WINDOW_SECS = 60;
export const SUBMIT_THROTTLE_MAX = 3;

/** Azioni distinte per `check_and_record_submit_attempt` (non si consumano a vicenda). */
export type SubmitThrottleAction =
  | 'review_submit'
  | 'approve_final_pdf'
  | 'approve_text'
  | 'preprint_check'
  | 'moderation_resubmit'
  | 'record_pdf_draft';

export { buildServiceClient, type AnyClient } from '@/lib/server/service-client';
import type { AnyClient } from '@/lib/server/service-client';

export async function checkPerUserThrottle(
  supabase: AnyClient,
  userId: string,
  action: SubmitThrottleAction = 'review_submit'
): Promise<boolean> {
  const { data, error } = await supabase.rpc('check_and_record_submit_attempt', {
    p_user_id: userId,
    p_window_secs: SUBMIT_THROTTLE_WINDOW_SECS,
    p_max_attempts: SUBMIT_THROTTLE_MAX,
    p_action: action,
  });
  if (error) {
    console.error('[review-submit-pipeline] Throttle RPC error:', error);
    return true;
  }
  return data === true;
}

interface RejectedPassage {
  section_key: string;
  ai_reason: string;
}

interface PreviousRejectionReport {
  id: string;
  rejectedPassages: RejectedPassage[];
}

async function fetchPreviousRejectionReport(
  supabase: AnyClient,
  biographyId: string
): Promise<PreviousRejectionReport | null> {
  const { data: report } = await supabase
    .from('moderation_reports')
    .select('id, moderator_notes')
    .eq('biography_id', biographyId)
    .eq('status', 'decided')
    .eq('decision', 'request_edit')
    .order('decided_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!report?.moderator_notes) return null;

  const notes = report.moderator_notes as { rejectedPassages?: RejectedPassage[] };
  if (Array.isArray(notes.rejectedPassages) && notes.rejectedPassages.length > 0) {
    return {
      id: report.id as string,
      rejectedPassages: notes.rejectedPassages,
    };
  }

  return null;
}

/**
 * L'ultima decisione di una persona è stata «da correggere»? Allora la correzione la conferma una
 * persona: il filtro non sa che cosa era stato chiesto, e potrebbe trovare pulito un testo rifiutato
 * per un motivo che non vede, anche reinviato identico. Vale fino alla decisione successiva.
 */
async function fetchPendingHumanRequest(
  client: AnyClient,
  biographyId: string
): Promise<{ reviewerId: string | null } | null> {
  const { data, error } = await client
    .from('moderation_reports')
    .select('decision, assigned_to, reviewed_by')
    .eq('biography_id', biographyId)
    .eq('origin', 'screening')
    .eq('status', 'decided')
    .in('decision', ['request_edit', 'publish'])
    .order('decided_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  // Se non si può sapere, il chiamante si ferma e il caso passa a una persona.
  if (error) throw new Error(`last_decision_failed: ${error.message}`);
  const last = data as { decision?: string; assigned_to?: string | null; reviewed_by?: string | null } | null;
  if (last?.decision !== 'request_edit') return null;
  return { reviewerId: last.reviewed_by ?? last.assigned_to ?? null };
}

/**
 * Quando uno screening nuovo sostituisce il precedente, chiude il rapporto aperto
 * più recente: passaggi segnalati, oppure rapporto da errore
 * del lavoro/modello (`origin: screening`, passaggi vuoti). Non dipende da
 * `ai_screening_status` (le rotte lo rimettono a `pending` prima del lavoro).
 * Accetta `under_review` e `locked_pending_screening`. Non tocca altre origini
 * né rapporti già decisi.
 */
export async function fetchOpenAiFlaggedReportForRescreen(
  supabase: AnyClient,
  biographyId: string
): Promise<{ id: string } | null> {
  const { data: bio } = await supabase
    .from('biographies')
    .select('status')
    .eq('id', biographyId)
    .maybeSingle();

  const status = (bio as { status?: string } | null)?.status;
  if (status !== 'under_review' && status !== 'locked_pending_screening') {
    return null;
  }

  const { data: report } = await supabase
    .from('moderation_reports')
    .select('id, origin, ai_analysis')
    .eq('biography_id', biographyId)
    .in('status', ['unassigned', 'assigned', 'in_review'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!report?.id) return null;

  const raw = (report.ai_analysis as { flagged_passages?: unknown } | null)?.flagged_passages;
  const hasFlagged = Array.isArray(raw) && raw.length > 0;
  if (hasFlagged) {
    return { id: report.id as string };
  }

  if ((report as { origin?: string }).origin === 'screening') {
    return { id: report.id as string };
  }

  return null;
}

/**
 * Testo che lo screening di pubblicazione legge: tutto il testo pubblico
 * (corpo, titoli/nomi, parti del libro, didascalie, eventi, relazioni).
 * Costruzione unica in `fetchScreeningPublicText` (scope `publication`).
 * `sourceChars` = lunghezza del testo completo così costruito.
 */
export async function fetchBiographyContent(
  supabase: AnyClient,
  biographyId: string
): Promise<{ text: string; authorId: string; contentLanguage: string; sourceChars: number }> {
  const { fetchScreeningPublicText } = await import('@/lib/server/screening-public-text');
  return fetchScreeningPublicText(supabase, biographyId, 'publication');
}

/** @deprecated Alias: il controllo finale è `runPreprintCheck` / `PreprintFeedback`. */
export type DraftAiSuggestion = PreprintSuggestion;
/** @deprecated Alias: il controllo finale è `runPreprintCheck` / `PreprintFeedback`. */
export type DraftAiRedFlag = PreprintRedFlag;
/** @deprecated Alias: il controllo finale è `runPreprintCheck` / `PreprintFeedback`. */
export type DraftAiFeedback = PreprintFeedback;

export async function generateAndStoreExports(supabase: AnyClient, biographyId: string): Promise<void> {
  try {
    const { generateAndStorePermanenceTextExports } = await import(
      '@/lib/server/permanence-stored-exports'
    );
    await generateAndStorePermanenceTextExports(supabase, biographyId);
  } catch (err) {
    console.error('[review-submit-pipeline] Auto-export failed (non-blocking):', err);
  }
}

async function fetchBiographyStatus(supabase: AnyClient, biographyId: string): Promise<string | null> {
  const { data } = await supabase.from('biographies').select('status').eq('id', biographyId).maybeSingle();
  return (data as any)?.status ?? null;
}

export type ReviewSubmitPipelineResult =
  | { result: 'published'; screeningStatus: 'passed'; isRescreen: boolean }
  | { result: 'held_for_original'; screeningStatus: 'passed'; isRescreen: boolean }
  | { result: 'author_check'; returnedTo: 'draft' | 'final_version'; isRescreen: boolean; flagCount: number }
  | {
      result: 'under_review';
      message?: string;
      isRescreen: boolean;
      screeningDetail?: 'parse_error' | 'ai_error' | 'flagged' | 'text_changed' | 'incomplete' | 'photos_unchecked';
      flagCount?: number;
    };

const REVIEW_CAUSES: Record<ManualReviewArgs['screeningDetail'], ReviewCause> = {
  parse_error: 'check_failed',
  ai_error: 'check_failed',
  text_changed: 'text_changed',
  incomplete: 'incomplete',
  photos_unchecked: 'photos_unchecked',
};

interface ManualReviewArgs {
  serviceClient: AnyClient;
  biographyId: string;
  authorId: string;
  contentLanguage: string;
  priorStatus: string | null;
  previousReviewerId: string | null;
  previousReportId: string | null;
  isRescreen: boolean;
  aiScreeningStatus: 'parse_error' | 'ai_error' | 'pending';
  reportDescription: string;
  reportSummary: string;
  screeningDetail: 'parse_error' | 'ai_error' | 'text_changed' | 'incomplete' | 'photos_unchecked';
  message: string;
  /** Ciò che il controllo ha comunque trovato prima di fermarsi. */
  flaggedPassages?: ReviewScreeningOutcome['flaggedPassages'];
  /** Solo per "testo cambiato": lascia nel registro il fatto che l'impronta esaminata non è più quella attuale. */
  recordTextChanged?: { fingerprint: string; examinedChars: number; sourceChars: number };
}

/**
 * Rapporto di moderazione, revisore e avvisi: l'unica porta verso la coda umana dopo uno
 * screening che non pubblica. Se il rapporto non si scrive, solleva: una biografia in
 * revisione senza rapporto non avviserebbe nessuno.
 */
export async function openScreeningReport(args: {
  serviceClient: AnyClient;
  biographyId: string;
  authorId: string;
  contentLanguage: string;
  previousReviewerId: string | null;
  /** Rapporto dello screening precedente, che questo sostituisce. */
  previousReportId?: string | null;
  cause: ReviewCause;
  description: string;
  summary: string;
  flaggedPassages?: ReviewScreeningOutcome['flaggedPassages'];
  severity?: number;
  notifyAuthor?: boolean;
}): Promise<{ reportId: string; reviewerId: string | null }> {
  const { serviceClient, biographyId, authorId, contentLanguage, cause } = args;
  const { reviewerId, languageMatch } = await pickReviewer(serviceClient, {
    contentLanguage,
    authorId,
    preferredReviewerId: args.previousReviewerId,
  });
  if (!reviewerId) console.error('[review-submit-pipeline] no reviewer available', { biographyId });

  const { data: report, error } = await serviceClient
    .from('moderation_reports')
    .insert({
      biography_id: biographyId,
      reporter_id: null,
      report_type: 'level2_content',
      origin: 'screening',
      description: args.description,
      status: reviewerId ? 'assigned' : 'unassigned',
      ...(reviewerId
        ? { assigned_to: reviewerId, assigned_moderator_id: reviewerId, assigned_at: new Date().toISOString() }
        : {}),
      ai_analysis: {
        summary: args.summary,
        flagged_passages: args.flaggedPassages ?? [],
        cause,
        content_language: contentLanguage,
        language_match: languageMatch,
      },
      ai_violation_level: args.severity ?? 0,
    })
    .select('id')
    .maybeSingle();
  const reportId = (report as { id?: string } | null)?.id;
  if (error || !reportId) throw new Error(`moderation_report_failed: ${error?.message ?? 'no row'}`);
  // Da qui decide una persona: i dubbi rimandati all'autore non valgono più.
  await clearAuthorCheck(serviceClient, biographyId);

  if (args.previousReportId) {
    await serviceClient
      .from('moderation_reports')
      .update({ status: 'decided', decision: 'no_action', decided_at: new Date().toISOString() })
      .eq('id', args.previousReportId);
  }

  if (reviewerId) {
    await notifyReviewerAssignedEmail({
      client: serviceClient,
      reviewerId,
      biographyId,
      reportId,
      contentLanguage,
      languageMatch,
      cause,
    });
  }
  if (authorId && args.notifyAuthor !== false) {
    await notifyAuthorPublicationEmail({
      client: serviceClient,
      authorId,
      biographyId,
      templateId: 'publication_under_review',
      notificationMessage: NOTICES.underReview,
    });
  }
  return { reportId, reviewerId };
}

/**
 * La scheda non si pubblica da sola: passa alla revisione umana (errore del
 * modello, risposta illeggibile, oppure testo cambiato durante lo screening).
 */
async function routeToManualReview(args: ManualReviewArgs): Promise<ReviewSubmitPipelineResult> {
  const { serviceClient, biographyId, authorId, contentLanguage } = args;

  if (args.recordTextChanged) {
    await recordScreening(serviceClient, {
      biographyId,
      fingerprint: args.recordTextChanged.fingerprint,
      verdict: 'text_changed',
      scope: 'full',
      examinedChars: args.recordTextChanged.examinedChars,
      sourceChars: args.recordTextChanged.sourceChars,
    });
  }

  const patch: Record<string, unknown> = { ai_screening_status: args.aiScreeningStatus };
  if (args.priorStatus === 'locked_pending_screening') {
    patch.status = 'under_review';
  }
  await serviceClient.from('biographies').update(patch).eq('id', biographyId);

  await openScreeningReport({
    serviceClient,
    biographyId,
    authorId,
    contentLanguage,
    previousReviewerId: args.previousReviewerId,
    previousReportId: args.previousReportId,
    cause: REVIEW_CAUSES[args.screeningDetail],
    description: args.reportDescription,
    summary: args.reportSummary,
    flaggedPassages: args.flaggedPassages,
    severity: worstLevel(args.flaggedPassages ?? []),
  });

  return {
    result: 'under_review',
    message: args.message,
    isRescreen: args.isRescreen,
    screeningDetail: args.screeningDetail,
  };
}

export type ScreeningFailureCause = 'failed' | 'interrupted' | 'start_failed';

const SCREENING_FAILURE_CAUSE_LABEL: Record<ScreeningFailureCause, string> = {
  failed: 'failed',
  interrupted: 'interrupted',
  start_failed: 'could not start',
};

/**
 * Lavoro di screening caduto o interrotto → stessa coda umana di un errore AI
 * rilevato dalla pipeline. Presa atomica su `pending`; se la scheda è già uscita
 * da pending non fa nulla. Non lancia mai (fallimenti dopo la presa restano
 * `ai_error` e l'autore può usare «Riprova analisi»).
 */
export async function routeScreeningFailureToManualReview(
  client: AnyClient,
  biographyId: string,
  cause: ScreeningFailureCause
): Promise<void> {
  try {
    const { data: claimed } = await client
      .from('biographies')
      .update({ ai_screening_status: 'ai_error' })
      .eq('id', biographyId)
      .eq('ai_screening_status', 'pending')
      .in('status', ['under_review', 'locked_pending_screening'])
      .select('id, status, user_id, record_language_tag');

    const rows = (Array.isArray(claimed) ? claimed : claimed ? [claimed] : []) as Array<{
      id?: string;
      status?: string;
      user_id?: string;
      record_language_tag?: string | null;
    }>;
    const row = rows[0];
    if (!row?.id) return;

    const priorStatus = row.status ?? null;
    if (priorStatus === 'locked_pending_screening') {
      await client
        .from('biographies')
        .update({ status: 'under_review' })
        .eq('id', biographyId)
        .eq('status', 'locked_pending_screening');
    }

    const authorId = row.user_id ?? '';
    const contentLanguage = resolveRecordLanguageTag(row);
    const causeLabel = SCREENING_FAILURE_CAUSE_LABEL[cause];

    const previous = await fetchOpenAiFlaggedReportForRescreen(client, biographyId);
    await openScreeningReport({
      serviceClient: client,
      biographyId,
      authorId,
      contentLanguage,
      previousReviewerId: null,
      previousReportId: previous?.id ?? null,
      cause: 'check_failed',
      description: `Screening job did not complete (${causeLabel}) — routed to manual review`,
      summary: `The screening job did not finish (${causeLabel}). Manual review required.`,
    });
  } catch (err) {
    console.error('[routeScreeningFailureToManualReview]', { biographyId, cause, err });
  }
}

interface ScreeningPass {
  authorId: string;
  contentLanguage: string;
  /** Testo di origine (interamente spezzato in pezzi dallo screening). */
  text: string;
  /** Caratteri esaminati (somma dei body dei pezzi con verdetto). */
  examinedChars: number;
  /** Lunghezza del testo di partenza. */
  sourceChars: number;
  /** Impronta del testo pubblico nel momento in cui lo screening lo legge. */
  fingerprint: string;
  screening: Awaited<ReturnType<typeof runPublicationScreening>>;
  /** Segnalazioni di testo e foto insieme, le più gravi comprese. */
  passages: ScreeningPassage[];
  overallSeverity: number;
  photos: PhotoScreeningResult;
  /** File delle foto esaminate: devono essere gli stessi al momento di pubblicare. */
  photosKey: string;
  verdict: ScreeningVerdict;
}

/**
 * Un esame: impronta del testo pubblico, lettura del testo a pezzi, traccia nel
 * registro. Non cambia lo stato della scheda. Esame sempre del testo intero.
 */
async function runScreeningPass(serviceClient: AnyClient, biographyId: string): Promise<ScreeningPass> {
  const fingerprint = await computePublicFingerprint(serviceClient, biographyId);
  const { text, authorId, contentLanguage, sourceChars } = await fetchBiographyContent(
    serviceClient,
    biographyId
  );
  if (!authorId || !fingerprint) {
    throw new Error('Biography not found');
  }

  const owner = { userId: authorId, biographyId };
  const listed = await listPublicationPhotos(serviceClient, biographyId);
  const [screening, photos] = await Promise.all([
    runPublicationScreening(text, undefined, owner),
    runPhotoScreening(listed.photos, contentLanguage, owner),
  ]);
  const passages = [...screening.passages, ...photos.passages];

  const examinedChars = screening.aiError
    ? (screening.examinedChars ?? 0)
    : (screening.examinedChars ?? text.length);

  const verdict: ScreeningVerdict = screening.aiError
    ? screening.parseError
      ? 'parse_error'
      : 'ai_error'
    : passages.length > 0
      ? 'flagged'
      : photos.unexamined.length > 0
        ? 'ai_error'
        : 'passed';

  await recordScreening(serviceClient, {
    biographyId,
    fingerprint,
    verdict,
    scope: 'full',
    examinedChars,
    sourceChars,
  });

  return {
    authorId,
    contentLanguage,
    text,
    examinedChars,
    sourceChars,
    fingerprint,
    screening,
    passages,
    overallSeverity: passages.reduce((max, p) => Math.max(max, p.severity), screening.overall_severity ?? 0),
    photos,
    photosKey: listed.key,
    verdict,
  };
}

export interface ReviewScreeningOutcome {
  verdict: ScreeningVerdict;
  fingerprint: string;
  examinedChars: number;
  sourceChars: number;
  /** Vero se examined_chars < source_chars: la persona deve leggere il testo per intero. */
  partial: boolean;
  /** Foto senza un esito leggibile: vanno guardate da una persona. */
  unexaminedPhotos: number;
  overallSeverity: number;
  flaggedPassages: Array<{
    text: string;
    section_key: string | null;
    reason: string;
    level: number;
    chunk_index?: number;
    chunk_start?: number;
    chunk_end?: number;
    part_title?: string | null;
    media_id?: string;
  }>;
}

const worstLevel = (passages: ReviewScreeningOutcome['flaggedPassages']) =>
  passages.reduce((max, p) => Math.max(max, p.level), 0);

/** Passaggi come li legge il revisore, con la posizione del pezzo in cui sono stati trovati. */
function reportPassages(passages: ScreeningPassage[]): ReviewScreeningOutcome['flaggedPassages'] {
  return passages.map((p) => ({
    text: p.text,
    section_key: p.section_key ?? null,
    reason: p.reason,
    level: p.severity,
    chunk_index: p.chunk_index,
    chunk_start: p.chunk_start,
    chunk_end: p.chunk_end,
    part_title: p.part_title,
    ...(p.media_id ? { media_id: p.media_id } : {}),
  }));
}

/**
 * Screening senza pubblicazione: per una correzione inviata dopo una revisione
 * richiesta. Registra l'esame (impronta e esito) e restituisce l'esito da allegare
 * alla scheda; la decisione resta al revisore, e `gatedPublish` pubblicherà solo se
 * l'impronta del testo coincide con quella registrata qui.
 */
export async function runScreeningForReview(
  serviceClient: AnyClient,
  biographyId: string
): Promise<ReviewScreeningOutcome> {
  const pass = await runScreeningPass(serviceClient, biographyId);
  return {
    verdict: pass.verdict,
    fingerprint: pass.fingerprint,
    examinedChars: pass.examinedChars,
    sourceChars: pass.sourceChars,
    partial: pass.examinedChars < pass.sourceChars,
    unexaminedPhotos: pass.photos.unexamined.length,
    overallSeverity: pass.overallSeverity,
    flaggedPassages: reportPassages(pass.passages),
  };
}

/**
 * Rimette la biografia nelle mani dell'autore. Torna alla versione finale solo se è identica al
 * foglio: altrimenti l'autore correggerebbe un testo e ne pubblicherebbe un altro.
 * `null` se nel frattempo lo stato è cambiato: allora decide una persona.
 */
async function returnToAuthor(
  client: AnyClient,
  biographyId: string
): Promise<'draft' | 'final_version' | null> {
  const { data } = await client
    .from('biographies')
    .select('final_version, content_freeflow')
    .eq('id', biographyId)
    .maybeSingle();
  const row = data as { final_version?: string | null; content_freeflow?: string | null } | null;
  const final = row?.final_version?.trim() ?? '';
  const returnedTo = final.length >= 50 && final === (row?.content_freeflow?.trim() ?? '') ? 'final_version' : 'draft';
  const { data: updated, error } = await client
    .from('biographies')
    .update({ status: returnedTo, ai_screening_status: null })
    .eq('id', biographyId)
    .in('status', ['under_review', 'locked_pending_screening'])
    .select('id')
    .maybeSingle();
  if (error) throw new Error(`return_to_author_failed: ${error.message}`);
  return updated ? returnedTo : null;
}

/**
 * Runs AI screening and applies biography / moderation side-effects.
 * Caller is responsible for auth, throttle, and cover checks.
 */
export async function runReviewSubmitScreening(
  serviceClient: AnyClient,
  biographyId: string
): Promise<ReviewSubmitPipelineResult> {
  const moderatorRejection = await fetchPreviousRejectionReport(serviceClient, biographyId);
  const aiRescreen = !moderatorRejection
    ? await fetchOpenAiFlaggedReportForRescreen(serviceClient, biographyId)
    : null;

  // Un nuovo screening chiude il rapporto precedente (vale per il testo intero).
  const previousReportId: string | null = moderatorRejection?.id ?? aiRescreen?.id ?? null;
  const isRescreen = previousReportId !== null;

  let previousReviewerId: string | null = null;
  if (previousReportId) {
    const { data: prevReport } = await serviceClient
      .from('moderation_reports')
      .select('assigned_to')
      .eq('id', previousReportId)
      .maybeSingle();
    previousReviewerId = (prevReport as { assigned_to?: string } | null)?.assigned_to ?? null;
  }

  const humanRequest = await fetchPendingHumanRequest(serviceClient, biographyId);
  previousReviewerId = previousReviewerId ?? humanRequest?.reviewerId ?? null;

  const {
    authorId,
    contentLanguage,
    examinedChars,
    sourceChars,
    fingerprint: examinedFingerprint,
    screening,
    passages,
    overallSeverity,
    photos,
    photosKey,
  } = await runScreeningPass(serviceClient, biographyId);

  const priorStatus = await fetchBiographyStatus(serviceClient, biographyId);
  const flaggedPassages = reportPassages(passages);

  if (screening.aiError) {
    return routeToManualReview({
      serviceClient,
      biographyId,
      authorId,
      contentLanguage,
      priorStatus,
      previousReviewerId,
      previousReportId,
      isRescreen,
      aiScreeningStatus: screening.parseError ? 'parse_error' : 'ai_error',
      reportDescription: 'AI screening failed — routed to manual review',
      reportSummary: 'AI screening could not complete. Manual review required.',
      screeningDetail: screening.parseError ? 'parse_error' : 'ai_error',
      message: 'submitted for manual review',
      flaggedPassages,
    });
  }

  if (photos.unexamined.length > 0) {
    return routeToManualReview({
      serviceClient,
      biographyId,
      authorId,
      contentLanguage,
      priorStatus,
      previousReviewerId,
      previousReportId,
      isRescreen,
      aiScreeningStatus: 'ai_error',
      reportDescription: 'Some photos were not examined — routed to manual review',
      reportSummary: `The automatic check could not examine ${photos.unexamined.length} photo(s): ${photos.unexamined.join(', ')}. A person must look at all the photos.`,
      screeningDetail: 'photos_unchecked',
      message: 'photos_unchecked',
      flaggedPassages,
    });
  }

  if (passages.length === 0 && !humanRequest) {
    const textChanged = (message: string) =>
      routeToManualReview({
        serviceClient,
        biographyId,
        authorId,
        contentLanguage,
        priorStatus,
        previousReviewerId,
        previousReportId,
        isRescreen,
        aiScreeningStatus: 'pending',
        reportDescription: 'Text changed during screening — routed to manual review',
        reportSummary: message,
        screeningDetail: 'text_changed',
        message: 'text_changed_during_screening',
        recordTextChanged: {
          fingerprint: examinedFingerprint,
          examinedChars,
          sourceChars,
        },
      });

    // Ultima verifica: examined_chars deve coincidere con source_chars. Se no (pezzo
    // saltato o conteggio incoerente) è uno screening incompleto → coda umana.
    if (examinedChars < sourceChars) {
      return routeToManualReview({
        serviceClient,
        biographyId,
        authorId,
        contentLanguage,
        priorStatus,
        previousReviewerId,
        previousReportId,
        isRescreen,
        aiScreeningStatus: 'pending',
        reportDescription: 'Incomplete screening — routed to manual review',
        reportSummary: `Screening covered ${examinedChars} of ${sourceChars} characters; automatic publication requires every character to have been examined. A person must review the whole text.`,
        screeningDetail: 'incomplete',
        message: 'screening_incomplete',
      });
    }

    // Prima dell'identificativo UM (permanente): se il testo è cambiato, niente UM.
    const precheck = await checkPublishGate(serviceClient, {
      biographyId,
      mode: 'auto',
      expectedFingerprint: examinedFingerprint,
    });
    if (!precheck.ok) return textChanged(precheck.message);
    if ((await listPublicationPhotos(serviceClient, biographyId)).key !== photosKey) {
      return textChanged('The photos changed while the automatic check was examining them.');
    }

    const { data: priorBio } = await serviceClient
      .from('biographies')
      .select('biography_type, published_at, provisional_until, translation_of')
      .eq('id', biographyId)
      .maybeSingle();
    const prior = priorBio as {
      biography_type?: string | null;
      published_at?: string | null;
      provisional_until?: string | null;
      translation_of?: string | null;
    } | null;
    // Valori prima della pubblicazione: il client finto muta la riga in loco.
    const priorPublishedAt = prior?.published_at ?? null;
    const priorTranslationOf =
      typeof prior?.translation_of === 'string' && prior.translation_of.trim()
        ? prior.translation_of
        : null;

    if (prior?.translation_of) {
      const { editionMayPublish } = await import('@/lib/server/edition-publish');
      const { data: original } = await serviceClient
        .from('biographies')
        .select('status')
        .eq('id', prior.translation_of)
        .maybeSingle();
      if (!editionMayPublish({
        translationOf: prior.translation_of,
        originalStatus: (original as { status?: string } | null)?.status ?? null,
      })) {
        const { data: held, error: holdError } = await serviceClient
          .from('biographies')
          .update({ status: 'final_version', ai_screening_status: null })
          .eq('id', biographyId)
          .eq('status', 'locked_pending_screening')
          .select('id')
          .maybeSingle();
        if (holdError) throw new Error(`hold_for_original_failed: ${holdError.message}`);
        if (held) {
          return {
            result: 'held_for_original',
            screeningStatus: 'passed',
            isRescreen,
          };
        }
      }
    } else {
      const { ensureUmIdFor } = await import('@/lib/server/um-id-registry');
      await ensureUmIdFor(serviceClient, biographyId);
    }
    const publishedAt = prior?.published_at ?? new Date().toISOString();
    const publishPatch: Record<string, string> = {
      status: 'published',
      ai_screening_status: 'passed',
    };
    if (!prior?.published_at) publishPatch.published_at = publishedAt;
    if (!prior?.translation_of && prior?.biography_type === 'memorial' && !prior.provisional_until && !prior.published_at) {
      const { provisionalUntilOnFirstPublish } = await import('@/lib/provisional-window');
      const until = provisionalUntilOnFirstPublish('memorial', publishedAt);
      if (until) publishPatch.provisional_until = until;
    }

    const published = await gatedPublish(
      serviceClient,
      { biographyId, mode: 'auto', actorId: null, expectedFingerprint: examinedFingerprint },
      async () => {
        const { error: publishError } = await serviceClient
          .from('biographies')
          .update(publishPatch)
          .eq('id', biographyId);
        return publishError ? publishError.message : null;
      }
    );
    if (!published.ok && published.blocked) return textChanged(published.message);
    if (!published.ok) {
      // Pubblicazione non riuscita (per esempio attesa fra capitoli): niente notifiche,
      // niente cancellazione della memoria di Echo, niente risposta "pubblicata".
      console.error('[review-submit-pipeline] publish update failed:', published.error);
      throw new Error(`publish_failed: ${published.error}`);
    }

    if (!priorTranslationOf) {
      try {
        const { syncArchivePackage } = await import('@/lib/server/archive-package-store');
        await syncArchivePackage(serviceClient, biographyId, 'publication');
      } catch (err) {
        console.error('[review-submit-pipeline] archive package failed (non-blocking):', err);
      }
    } else if (!priorPublishedAt) {
      // Prima pubblicazione automatica di un'edizione: nuova versione del pacchetto dell'originale.
      try {
        const { syncArchivePackage } = await import('@/lib/server/archive-package-store');
        await syncArchivePackage(serviceClient, priorTranslationOf, 'edition_published');
      } catch (err) {
        console.error('[review-submit-pipeline] archive package failed (non-blocking):', err);
      }
    }

    await clearAuthorCheck(serviceClient, biographyId);

    if (isRescreen && previousReportId) {
      await serviceClient
        .from('moderation_reports')
        .update({
          status: 'decided',
          decision: 'publish',
          decided_at: new Date().toISOString(),
        })
        .eq('id', previousReportId);
    }

    await notifyAuthorPublicationEmail({
      client: serviceClient,
      authorId,
      biographyId,
      templateId: 'publication_auto_published',
      notificationMessage: NOTICES.autoPublished,
    });

    try {
      await purgeAgentMemoryForBiography(serviceClient, biographyId);
    } catch (purgeErr) {
      console.error('[review-submit] purgeAgentMemory failed:', purgeErr);
    }

    return { result: 'published', screeningStatus: 'passed', isRescreen };
  }

  const previousRounds = (await readAuthorCheck(serviceClient, biographyId))?.rounds ?? 0;
  if (canReturnToAuthor({ passages: flaggedPassages, overallSeverity, humanCaseExists: isRescreen || humanRequest !== null, previousRounds })) {
    await saveAuthorCheck(serviceClient, biographyId, {
      fingerprint: examinedFingerprint,
      photosKey,
      passages: flaggedPassages,
      rounds: previousRounds + 1,
    });
    const returnedTo = await returnToAuthor(serviceClient, biographyId);
    if (returnedTo) {
      await leaveTimeForCorrections(serviceClient, biographyId);
      await notifyAuthorPublicationEmail({
        client: serviceClient,
        authorId,
        biographyId,
        templateId: 'publication_author_check',
        notificationMessage: NOTICES.authorCheck,
      });
      return { result: 'author_check', returnedTo, isRescreen, flagCount: flaggedPassages.length };
    }
  }

  const flaggedPatch: Record<string, unknown> = { ai_screening_status: 'flagged' };
  if (priorStatus === 'locked_pending_screening') {
    flaggedPatch.status = 'under_review';
  }
  await serviceClient.from('biographies').update(flaggedPatch).eq('id', biographyId);

  await openScreeningReport({
    serviceClient,
    biographyId,
    authorId,
    contentLanguage,
    previousReviewerId,
    previousReportId,
    cause: passages.length > 0 ? 'flagged' : 'after_request',
    description: isRescreen
      ? 'Automated AI re-screening of revised sections'
      : 'Automated AI content screening',
    summary: screening.summary || `${flaggedPassages.length} passage(s) flagged by AI screening`,
    flaggedPassages,
    severity: overallSeverity,
  });

  return {
    result: 'under_review',
    flagCount: flaggedPassages.length,
    isRescreen,
    screeningDetail: 'flagged',
  };
}

export { STAFF_ROLES };
