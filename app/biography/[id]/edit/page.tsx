'use client';

import { AuthorCheckNotice } from '@/components/editor/AuthorCheckNotice';
import { photoLabel } from '@/lib/review/highlight';
import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { ReportDeadlineBanner } from '@/components/editor/ReportDeadlineBanner';
import { fetchAuthorModerationStatus } from '@/lib/client/moderation-status';
import { SectionSidebar } from '@/components/editor/section-sidebar';
import { GuidedSectionWorkspace } from '@/components/echo/GuidedSectionWorkspace';
import { EchoShell } from '@/components/echo/EchoShell';
import { OnboardingTourProvider } from '@/components/onboarding/OnboardingTourProvider';
import { useOnboardingGate } from '@/components/onboarding/OnboardingGateProvider';
import {
  EDITOR_SIDEBAR_STATE_EVENT,
  EDITOR_SIDEBAR_TOGGLE_EVENT,
  OPEN_ECHO_PANEL_EVENT,
  isMobileEditorLayout,
} from '@/lib/onboarding/tour-mobile';
import type { WritingPath } from '@/lib/onboarding/types';
import { GlobalNotesPanel } from '@/components/editor/GlobalNotesPanel';
import { BookStructureDialog } from '@/components/editor/BookStructureDialog';
import { AiSuggestionsDialog } from '@/components/editor/ai-suggestions-panel';
import { VisibilityDialog } from '@/components/editor/VisibilityDialog';
import { PhotoGalleryDialog } from '@/components/editor/PhotoGalleryDialog';
import { EditionPhotoCaptionsDialog } from '@/components/editor/EditionPhotoCaptionsDialog';
import { AdvancedExportDialog, ImportTextDialog } from '@/components/editor/lazy-dialogs';
import { TranslateDialog } from '@/components/editor/translate-dialog';
import { EditionBanner } from '@/components/editor/edition-banner';
import { EditionNoticeDialog } from '@/components/editor/edition-notice-dialog';
import { GALLERY_PHOTO_LAYOUTS } from '@/lib/biography-media-constants';
import { editionCaptionProgress } from '@/lib/edition-photo-captions';
import { ReviewPublicationDialog } from '@/components/editor/ReviewPublicationDialog';
import { TextLanguageDialog } from '@/components/editor/TextLanguageDialog';
import { textLanguageIdentity, textLanguageLabels } from '@/lib/text-languages';
import {
  dispatchOpenEditorTools,
  openLanguageTools,
} from '@/lib/editor/open-language-tools';
import { countIdenticalSections } from '@/lib/edition-text-compare';
import { originalIsNewerThanEditionAlignment } from '@/lib/edition-drift';
import { aiWritingToolsAvailableForBiography } from '@/lib/edition-ai';
import {
  missingBookStructurePartsComparedToOriginal,
  type BookStructureReminderSnapshot,
} from '@/lib/edition-book-structure-reminder';
import { deleteBiography } from '@/lib/biographies';
import { isPdfScriptCovered } from '@/lib/pdf/covered-scripts';
import { FinalVersionEditor } from '@/components/editor/FinalVersionEditor';
import { SubmitForReviewDialog } from '@/components/editor/SubmitForReviewDialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import {
  type BiographyContent,
  getEmptyContent,
} from '@/lib/editor-constants';
import {
  appendChapter,
  composeSingleDocument,
  listChapterAnchors,
} from '@/lib/editor/single-document';
import { INITIAL_AI_STATE, type AiPanelState } from '@/lib/ai-constants';
import { checkGrammar, AiLimitError } from '@/lib/grammar-service';
import {
  GRAMMAR_MAX_CHARS,
  grammarLanguageForTag,
  grammarSelectionProblem,
  pickGrammarCheckExcerpt,
} from '@/lib/ai/grammar';
import {
  markSelectionForReplacement,
  readActiveEditorTarget,
  replaceInMarkedSelection,
} from '@/lib/editor/active-editor-selection';
import { resolveAiErrorMessage } from '@/lib/echo/ai-error-message';
import {
  buildEditorSavePayload,
  buildFinalVersionPayload,
  buildLicenseChoicePayload,
} from '@/lib/editor/write-payloads';
import { toast } from 'sonner';
import { postBiographyAction, type BiographyActionResponse } from '@/lib/editor/biography-api';
import { readSheet, storedSheet, writeSheet } from '@/lib/editor/sheet-store';
import { useSheetAutosave } from '@/lib/editor/use-sheet-autosave';
import { publicationErrorMessage } from '@/lib/publication-errors';
import { useAnalysisJob } from '@/hooks/use-analysis-job';
import {
  applyScreeningOutcome,
  mergePublishedBiographyFields,
  normalizeScreeningOutcome,
  outcomeFromFailedJob,
} from '@/lib/editor/analysis-job-outcomes';
import type { Biography } from '@/lib/biographies';
import { canAuthorWriteText, isAuthorFinalTextStatus, isBiographyPublicationStatus, isReviewOrScreeningLockStatus } from '@/lib/publication-state';
import { checkBiographyPdfReadiness, checkPdfPreflight, getPdfReadinessMessage } from '@/lib/pdf-readiness';
import { PermanenceDialog } from '@/components/editor/PermanenceDialog';
import { pausedForDeadline } from '@/lib/completion-deadline';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { LICENSE_BY_NC_SA_4, type ContentLicenseUri } from '@/lib/rights';
import { storedToArchiveMarkdown } from '@/lib/archive-markdown';
import { Loader as Loader2, Snowflake as SnowflakeIcon, TriangleAlert, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { visibilityOption, type BiographyVisibility } from '@/lib/visibility-options';
import { ChapterCooldownBanner } from '@/components/dashboard/ChapterCooldownBanner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { getChapterCooldownState } from '@/lib/biography-chapter-cooldown';

const BOOK_STRUCTURE_REMINDER_COLUMNS =
  'include_author_copyright_page, dedication_enabled, dedication_content, epigraph_enabled, epigraph_content, preface_enabled, preface_content, epilogue_enabled, epilogue_content, acknowledgements_enabled, acknowledgements_content, specific_credits_enabled, specific_credits_content';

async function loadBookStructureReminderSnapshot(
  biographyId: string
): Promise<BookStructureReminderSnapshot | null> {
  const { data } = await supabase
    .from('biography_book_structure')
    .select(BOOK_STRUCTURE_REMINDER_COLUMNS)
    .eq('biography_id', biographyId)
    .maybeSingle();
  return (data as BookStructureReminderSnapshot | null) ?? null;
}

async function loadEditionCaptionReminderSnapshot(
  originalId: string,
  editionId: string
): Promise<{ missing: number; total: number } | null> {
  const [{ data: photos }, { data: captions }] = await Promise.all([
    supabase
      .from('biography_media')
      .select('id, caption, layout')
      .eq('biography_id', originalId)
      .in('layout', [...GALLERY_PHOTO_LAYOUTS])
      .order('display_order', { ascending: true }),
    supabase
      .from('biography_edition_captions')
      .select('media_id, caption')
      .eq('biography_id', editionId),
  ]);
  const progress = editionCaptionProgress(
    (photos as { id: string; caption?: string | null }[] | null) ?? [],
    (captions as { media_id: string; caption?: string | null }[] | null) ?? []
  );
  if (progress.total === 0 || progress.missingMediaIds.length === 0) return null;
  return { missing: progress.missingMediaIds.length, total: progress.total };
}

const AI_ENABLED_KEY = 'biography-ai-enabled';

/** La riga di `biographies` aperta: è l'unica copia di stato, blocco e visibilità. */
type EditorBiography = Biography & {
  draft_ai_feedback?: { ready_for_publication?: boolean } | null;
};

export default function BiographyEditorPage() {
  const { user, session, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { t, language } = useTranslation();
  const { onboardingState, refreshOnboarding } = useOnboardingGate();
  const id = params.id as string;

  const tourActive =
    searchParams?.get('tour') === '1' || onboardingState?.onboarding_phase === 'tour';
  const tourWritingPath: WritingPath =
    (onboardingState?.onboarding_writing_path as WritingPath | null) ?? 'sections';

  const handleTourFinished = useCallback(() => {
    void refreshOnboarding();
    const next = new URLSearchParams(searchParams?.toString() ?? '');
    next.delete('tour');
    const q = next.toString();
    router.replace(q ? `/biography/${id}/edit?${q}` : `/biography/${id}/edit`);
  }, [id, refreshOnboarding, router, searchParams]);

  const [biography, setBiography] = useState<EditorBiography | null>(null);
  /** Sempre aggiornato, anche prima del prossimo disegno: lo leggono i salvataggi. */
  const biographyRef = useRef<EditorBiography | null>(null);
  const patchBiography = useCallback((fields: Partial<EditorBiography>) => {
    if (!biographyRef.current) return;
    biographyRef.current = { ...biographyRef.current, ...fields };
    setBiography(biographyRef.current);
  }, []);
  const biographyStatus = biography?.status ?? 'draft';
  const isFrozen = Boolean(biography?.is_frozen);
  const pausedForTime = biography !== null && pausedForDeadline(biography);
  const privacy = biography?.visibility ?? 'private';
  const biographyType = biography?.biography_type ?? 'autobiography';
  const finalVersion = biography?.final_version ?? '';
  const pdfDraftIteration = biography?.pdf_draft_iteration ?? null;
  const aiScreeningResult = biography?.ai_screening_status ?? null;
  /**
   * Il testo si scrive solo negli stati di lavoro (elenco chiuso, lo stesso del database:
   * lib/publication-state.ts) e mai in una biografia bloccata: il database rifiuterebbe comunque.
   */
  const readOnly = !canAuthorWriteText(biographyStatus, isFrozen);
  const [showReopenDialog, setShowReopenDialog] = useState(false);
  const [reopenLoading, setReopenLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [title, setTitle] = useState('');
  const [rightsStatementUri, setRightsStatementUri] = useState<string | null>(null);
  const [recordLanguageTag, setRecordLanguageTag] = useState<string | null>(null);
  const [recordScript, setRecordScript] = useState<string | null>('Latn');
  const [textPublishConfirmed, setTextPublishConfirmed] = useState(false);
  const [licenseView, setLicenseView] = useState<null | 'initial' | 'upgrade'>(null);
  const [licenseBusy, setLicenseBusy] = useState(false);
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  useEffect(() => {
    const onToggle = () => setShowMobileSidebar((open) => !open);
    // «Chiedi a Echo» dall'Aiuto: sul telefono il cassetto resterebbe davanti al pannello.
    const close = () => setShowMobileSidebar(false);
    window.addEventListener(EDITOR_SIDEBAR_TOGGLE_EVENT, onToggle);
    window.addEventListener(OPEN_ECHO_PANEL_EVENT, close);
    return () => {
      window.removeEventListener(EDITOR_SIDEBAR_TOGGLE_EVENT, onToggle);
      window.removeEventListener(OPEN_ECHO_PANEL_EVENT, close);
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(EDITOR_SIDEBAR_STATE_EVENT, { detail: showMobileSidebar }));
  }, [showMobileSidebar]);
  const [showGlobalNotesPanel, setShowGlobalNotesPanel] = useState(false);
  const [showPhotosPanel, setShowPhotosPanel] = useState(false);
  const [showTextLanguagePanel, setShowTextLanguagePanel] = useState(false);
  const languageToolsHighlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showBookStructurePanel, setShowBookStructurePanel] = useState(false);
  const [showPermanencePanel, setShowPermanencePanel] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(() => searchParams?.get('import') === '1');
  const [showTranslateDialog, setShowTranslateDialog] = useState(false);
  const [showDeleteEditionDialog, setShowDeleteEditionDialog] = useState(false);
  const [deleteEditionBusy, setDeleteEditionBusy] = useState(false);
  const [showEditionNoticeDialog, setShowEditionNoticeDialog] = useState(false);
  const editionNoticeShownForIdRef = useRef<string | null>(null);
  const [editionExtrasReady, setEditionExtrasReady] = useState(false);
  const [translationOf, setTranslationOf] = useState<string | null>(null);
  const [originalVersionAt, setOriginalVersionAt] = useState<string | null>(null);
  const [originalMeta, setOriginalMeta] = useState<{
    title: string;
    status: string | null;
    revised_at: string | null;
    published_at: string | null;
    content: BiographyContent | null;
  } | null>(null);
  const [identicalSectionCount, setIdenticalSectionCount] = useState(0);
  const [originalBookStructure, setOriginalBookStructure] =
    useState<BookStructureReminderSnapshot | null>(null);
  const [editionBookStructure, setEditionBookStructure] =
    useState<BookStructureReminderSnapshot | null>(null);
  const [missingPhotoCaptionsReminder, setMissingPhotoCaptionsReminder] = useState<{
    missing: number;
    total: number;
  } | null>(null);
  const coverPhotoWarning = translationOf
    ? t.translate.coverMissingOnOriginal
    : t.exportDialog.noCoverPhotoWarning;
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [revisedAt, setRevisedAt] = useState<string | null>(null);
  const [globalNotesCount, setGlobalNotesCount] = useState(0);
  const [globalTodosCount, setGlobalTodosCount] = useState(0);
  const [editorFontSize, setEditorFontSize] = useState<number>(15);

  /** `null` finché non arriva `profiles.ai_features_enabled` (evita lampeggio del pannello). */
  const [aiEnabled, setAiEnabled] = useState<boolean | null>(null);
  const [aiState, setAiState] = useState<AiPanelState>(INITIAL_AI_STATE);

  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showReviewPublicationDialog, setShowReviewPublicationDialog] = useState(false);
  const [publicationActionLoading, setPublicationActionLoading] = useState<
    'start' | 'approve' | 'prepare' | 'cancel' | null
  >(null);
  const [publicationActionError, setPublicationActionError] = useState<string | null>(null);
  const [showSubmitForReviewDialog, setShowSubmitForReviewDialog] = useState(false);
  const [isSubmittingForReview, setIsSubmittingForReview] = useState(false);
  const [submitReadinessError, setSubmitReadinessError] = useState<string | null>(null);
  const [submitPreflightError, setSubmitPreflightError] = useState<string | null>(null);
  const [isPreflightChecking, setIsPreflightChecking] = useState(false);
  const [aiLimitError, setAiLimitError] = useState<AiLimitError | null>(null);
  /** Avviso del controllo grammaticale: niente testo selezionato, oppure selezione troppo lunga. */
  const [grammarSelectionNotice, setGrammarSelectionNotice] = useState<
    { kind: 'none' } | { kind: 'too_long'; count: number } | null
  >(null);
  const [aiUsageRefresh, setAiUsageRefresh] = useState(0);
  const [echoChangeHighlight, setEchoChangeHighlight] = useState<{ id: number; text: string } | null>(null);
  const [undoSheet, setUndoSheet] = useState<string | null>(null);
  const [authorName, setAuthorName] = useState<string>('');
  const [revisionPassages, setRevisionPassages] = useState<Array<{ section_key: string; ai_reason: string }>>([]);
  const [revisionNote, setRevisionNote] = useState<string | null>(null);
  /** Una biografia rimossa non è leggibile dall'autore, che però può ancora fare ricorso. */
  const [removedByStaff, setRemovedByStaff] = useState(false);
  const [revisionBannerDismissed, setRevisionBannerDismissed] = useState(false);
  const titleRef = useRef('');
  const authorNameRef = useRef('');
  const { autosave, sheet: contentFreeflow, saveStatus } = useSheetAutosave({
    biographyId: id,
    canWrite: () => canAuthorWriteText(biographyRef.current?.status, biographyRef.current?.is_frozen),
    buildPayload: (sheet) => {
      const isMemorial = biographyRef.current?.biography_type === 'memorial';
      return buildEditorSavePayload({
        fields: {
          title: titleRef.current,
          subject_name: isMemorial ? titleRef.current : undefined,
          author_name: authorNameRef.current,
          content_freeflow: sheet,
        },
        isMemorial,
        isFinalText: isAuthorFinalTextStatus(biographyRef.current?.status),
      });
    },
    onSaved: (payload) => {
      if (typeof payload.final_version === 'string') patchBiography({ final_version: payload.final_version });
    },
  });

  /** Campi che la pubblicazione scrive in riga: senza ricaricare, il banner cooldown resta a 0. */
  const syncPublishedBiographyFields = useCallback(async () => {
    if (!id) return;
    const { data } = await supabase
      .from('biographies')
      .select(
        'published_at, last_chapter_published_at, next_chapter_available_at, chapters_count, final_pdf_url, listing_cover_url'
      )
      .eq('id', id)
      .maybeSingle();
    if (data && biographyRef.current) patchBiography(mergePublishedBiographyFields(biographyRef.current, data));
  }, [id, patchBiography]);

  const handleScreeningJobSettled = useCallback(
    async (job: {
      status: string;
      outcome: unknown;
    }) => {
      const outcome =
        job.status === 'failed' || job.status === 'interrupted'
          ? outcomeFromFailedJob()
          : normalizeScreeningOutcome(job.outcome);
      if (!outcome) return;
      if (outcome.result === 'status_changed') {
        const { data } = await supabase
          .from('biographies')
          .select('status, ai_screening_status, is_frozen')
          .eq('id', id)
          .maybeSingle();
        if (data) patchBiography(data);
        // Una biografia rimossa non è più leggibile dall'autore, che però può fare ricorso.
        else if ((await fetchAuthorModerationStatus(id))?.status === 'removed') {
          setRemovedByStaff(true);
          setBiography(null);
        }
        return;
      }

      const effects = applyScreeningOutcome(outcome);
      const published = effects.biographyStatus === 'published';
      patchBiography({
        status: effects.biographyStatus,
        ai_screening_status: effects.aiScreeningResult ?? undefined,
        pdf_draft_iteration: null,
        draft_ai_feedback: null,
        ...(published ? { published_at: new Date().toISOString() } : {}),
      });
      if (effects.toast?.key === 'text_changed') toast.error(t.editor.screeningTextChanged);
      else if (effects.toast?.key === 'incomplete') toast.info(t.editor.screeningTooLong);
      else if (effects.toast?.key === 'held_for_original') toast.info(t.textLanguage.heldForOriginal);
      else if (effects.toast?.key === 'author_check') toast.info(t.editor.authorCheck.title);
      if (published) {
        await syncPublishedBiographyFields();
        toast.success(t.editor.publishedAfterScreening);
      }
    },
    [id, t, patchBiography, syncPublishedBiographyFields]
  );

  const { job: screeningJob, watch: watchScreeningJob } = useAnalysisJob({
    biographyId: id,
    kind: 'screening',
    enabled: Boolean(id),
    onSettled: handleScreeningJobSettled,
  });

  // Dopo un riavvio la GET può già restituire interrupted/failed (bonifica):
  // se la UI è ancora in pending, applica ai_error. Non tocca schede già uscite da pending.
  const appliedTerminalJobRef = useRef<string | null>(null);
  useEffect(() => {
    if (!screeningJob || screeningJob.status === 'none' || screeningJob.status === 'running') {
      return;
    }
    if (screeningJob.status !== 'failed' && screeningJob.status !== 'interrupted') {
      return;
    }
    const showingPending =
      aiScreeningResult === 'pending' &&
      (biographyStatus === 'under_review' || biographyStatus === 'locked_pending_screening');
    if (!showingPending) return;
    if (appliedTerminalJobRef.current === screeningJob.jobId) return;
    appliedTerminalJobRef.current = screeningJob.jobId;
    void handleScreeningJobSettled(screeningJob);
  }, [screeningJob, aiScreeningResult, biographyStatus, handleScreeningJobSettled]);

  useEffect(() => {
    const loadProfilePreferences = async () => {
      if (!user) return;

      const { data } = await supabase
        .from('profiles')
        .select('ai_features_enabled')
        .eq('id', user.id)
        .maybeSingle();

      if (data) {
        const enabled = Boolean(data.ai_features_enabled);
        setAiEnabled(enabled);
        localStorage.setItem(AI_ENABLED_KEY, String(enabled));
      } else {
        setAiEnabled(false);
      }
    };

    loadProfilePreferences();
  }, [user]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const userId = user?.id;
  useEffect(() => {
    if (!userId || !id) return;
    const load = async () => {
      setIsLoading(true);
      setLoadError(false);
      try {
        const { data, error } = await supabase
          .from('biographies')
          .select('*')
          .eq('id', id)
          .maybeSingle();
        if (error) throw error;
        if (!data) {
          setRemovedByStaff((await fetchAuthorModerationStatus(id))?.status === 'removed');
          return;
        }
        const record = {
          ...data,
          status: isBiographyPublicationStatus(data.status) ? data.status : 'draft',
        } as EditorBiography;
        biographyRef.current = record;
        setBiography(record);
        // In un memorial il titolo è il nome della persona, come alla creazione: vale quello del nome.
        titleRef.current =
          (record.biography_type === 'memorial' && record.subject_name?.trim()) || record.title;
        setTitle(titleRef.current);
        authorNameRef.current = record.author_name ?? '';
        setAuthorName(authorNameRef.current);
        setRightsStatementUri(
          typeof data.rights_statement_uri === 'string' ? data.rights_statement_uri : null
        );
        setRecordLanguageTag(
          typeof data.record_language_tag === 'string' ? data.record_language_tag : null
        );
        setRecordScript(
          typeof data.record_script === 'string' ? data.record_script : 'Latn'
        );
        const translationOfId =
          typeof (data as { translation_of?: string | null }).translation_of === 'string'
            ? (data as { translation_of: string }).translation_of
            : null;
        setTranslationOf(translationOfId);
        setOriginalVersionAt(
          typeof (data as { original_version_at?: string | null }).original_version_at === 'string'
            ? (data as { original_version_at: string }).original_version_at
            : null
        );
        setPublishedAt(
          typeof data.published_at === 'string' ? data.published_at : null
        );
        setRevisedAt(
          typeof (data as { revised_at?: string | null }).revised_at === 'string'
            ? (data as { revised_at: string }).revised_at
            : null
        );
        setShareToken(data.share_token || null);
        setEditorFontSize(data.editor_font_size || 15);
        const loadedContent = {
          ...getEmptyContent(),
          ...(record.content as BiographyContent | null),
        };
        const stored = storedSheet(data);
        // Le biografie scritte a capitoli si aprono come un foglio solo.
        const sheet = composeSingleDocument(loadedContent, stored.sheet, (key) => {
          return t.sectionTitles[key as keyof typeof t.sectionTitles] || key;
        });
        autosave.open(stored, sheet);
        if (sheet !== (data.content_freeflow || '') || data.biography_mode !== 'freeflow') {
          autosave.markDirty();
        }

        if (translationOfId) {
          setEditionExtrasReady(false);
          const { data: original } = await supabase
            .from('biographies')
            .select('title, status, revised_at, published_at, content, record_language_tag')
            .eq('id', translationOfId)
            .maybeSingle();
          if (original) {
            const o = original as {
              title?: string;
              status?: string | null;
              revised_at?: string | null;
              published_at?: string | null;
              content?: BiographyContent | null;
            };
            const originalContent =
              o.content && typeof o.content === 'object' ? (o.content as BiographyContent) : null;
            setOriginalMeta({
              title: o.title ?? '',
              status: o.status ?? null,
              revised_at: o.revised_at ?? null,
              published_at: o.published_at ?? null,
              content: originalContent,
            });
            setIdenticalSectionCount(countIdenticalSections(loadedContent, originalContent));
          } else {
            setOriginalMeta(null);
            setIdenticalSectionCount(0);
          }
          const [originalStructure, editionStructure, captionReminder] = await Promise.all([
            loadBookStructureReminderSnapshot(translationOfId),
            loadBookStructureReminderSnapshot(id),
            loadEditionCaptionReminderSnapshot(translationOfId, id),
          ]);
          setOriginalBookStructure(originalStructure);
          setEditionBookStructure(editionStructure);
          setMissingPhotoCaptionsReminder(captionReminder);
          setEditionExtrasReady(true);
        } else {
          setOriginalMeta(null);
          setIdenticalSectionCount(0);
          setOriginalBookStructure(null);
          setEditionBookStructure(null);
          setMissingPhotoCaptionsReminder(null);
          setEditionExtrasReady(false);
          editionNoticeShownForIdRef.current = null;
          setShowEditionNoticeDialog(false);
        }

        void loadWritingState(record);
      } catch (err) {
        console.error('Error loading biography:', err);
        setLoadError(true);
      } finally {
        setIsLoading(false);
      }
    };
    const loadWritingState = async (record: EditorBiography) => {
      if (record.status !== 'draft' && record.status !== 'revision_requested') return;
      const decision = await fetchAuthorModerationStatus(id);
      if (!decision) return;
      setRevisionPassages(decision.passages);
      setRevisionNote(decision.note);
    };
    void load();
    // Solo quando cambiano persona o biografia, o con «Riprova»: ricaricare coprirebbe il testo non salvato.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, id, loadAttempt]);

  const handleTitleChange = useCallback(
    (newTitle: string) => {
      titleRef.current = newTitle;
      setTitle(newTitle);
      autosave.markDirty();
    },
    [autosave]
  );

  const handleAuthorNameChange = useCallback(
    (newName: string) => {
      authorNameRef.current = newName;
      setAuthorName(newName);
      autosave.markDirty();
    },
    [autosave]
  );

  /** Si salva da sola, senza il testo: deve riuscire anche quando il testo è bloccato. */
  const visibilityBusyRef = useRef(false);
  const handlePrivacyChange = useCallback(
    async (newPrivacy: BiographyVisibility) => {
      if (visibilityBusyRef.current || newPrivacy === biographyRef.current?.visibility) return;
      if (newPrivacy === 'public' && !rightsStatementUri?.trim()) {
        setLicenseView('initial');
        setShareDialogOpen(true);
        return;
      }
      visibilityBusyRef.current = true;
      const { data, error } = await supabase
        .from('biographies')
        .update({ visibility: newPrivacy })
        .eq('id', id)
        .select('id');
      visibilityBusyRef.current = false;
      if (error || !data?.length) {
        toast.error(t.editor.visibilityUnchanged);
        return;
      }
      patchBiography({ visibility: newPrivacy });
      toast.success(`${t.biography.privacyLabel}: ${t.dashboard[visibilityOption(newPrivacy).labelKey]}`);
    },
    [id, patchBiography, rightsStatementUri, t]
  );

  const handleLicenseConfirm = useCallback(
    async (licenseUri: ContentLicenseUri) => {
      if (!id) return;
      setLicenseBusy(true);
      try {
        const now = new Date().toISOString();
        const isUpgrade = licenseView === 'upgrade';
        // One-way only: never write BY-NC-SA over an existing BY-SA
        if (
          isUpgrade &&
          rightsStatementUri &&
          rightsStatementUri !== LICENSE_BY_NC_SA_4
        ) {
          setLicenseView(null);
          return;
        }

        const update = buildLicenseChoicePayload({
          licenseUri,
          now,
          authorName: authorNameRef.current,
          isUpgrade,
        });

        const { data, error } = await supabase
          .from('biographies')
          .update(update)
          .eq('id', id)
          .select('id');
        if (error || !data?.length) {
          toast.error(isUpgrade ? t.toast.requestFailed : t.editor.visibilityUnchanged);
          return;
        }
        setRightsStatementUri(licenseUri);
        if (!isUpgrade) {
          patchBiography({ visibility: 'public' });
          toast.success(`${t.biography.privacyLabel}: ${t.dashboard.public}`);
        } else {
          toast.success(t.rightsChoice.optionBySaTitle);
        }
        setLicenseView(null);
      } finally {
        setLicenseBusy(false);
      }
    },
    [id, licenseView, patchBiography, rightsStatementUri, t]
  );

  const handleAddChapter = useCallback(() => {
    autosave.setSheet(appendChapter(autosave.sheet, t.editor.newChapterTitle));
  }, [autosave, t.editor.newChapterTitle]);

  const handleSelectChapter = useCallback((index: number) => {
    const root = document.querySelector('[data-tour-id="edit-section-btn"]');
    const heading = root?.querySelectorAll('h1')[index];
    heading?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleGrammarCheck = useCallback(async () => {
    if (!aiWritingToolsAvailableForBiography({ translationOf })) return;
    if (recordLanguageTag && !grammarLanguageForTag(recordLanguageTag)) return;
    // Solo il testo selezionato: senza selezione, o con una selezione troppo lunga, si avvisa
    // e non parte niente verso la IA (né costo, né analisi di un brano non scelto).
    const excerpt = pickGrammarCheckExcerpt(readActiveEditorTarget());
    const problem = grammarSelectionProblem(excerpt);
    if (problem === 'none') {
      setGrammarSelectionNotice({ kind: 'none' });
      return;
    }
    if (problem === 'too_long') {
      setGrammarSelectionNotice({ kind: 'too_long', count: excerpt.length });
      return;
    }
    // Le correzioni si applicheranno solo dentro questo brano, non altrove nel foglio.
    markSelectionForReplacement();
    const sectionTitle = titleRef.current.trim() || t.biography.untitled;

    if (!session) {
      setAiState({
        type: 'grammar',
        loading: false,
        suggestions: [],
        error: t.editor.signInForAi,
      });
      return;
    }

    setAiState({
      type: 'grammar',
      loading: true,
      suggestions: [],
      error: null,
    });

    try {
      const suggestions = await checkGrammar(
        id,
        sectionTitle,
        excerpt,
        recordLanguageTag ?? 'en',
        language
      );
      setAiUsageRefresh((n) => n + 1);
      setAiState((prev) => ({
        ...prev,
        loading: false,
        suggestions,
      }));
    } catch (err: any) {
      if (err instanceof AiLimitError) {
        setAiState(INITIAL_AI_STATE);
        setAiLimitError(err);
        return;
      }
      const message =
        err?.message === 'AI_TIMEOUT'
          ? t.biography.aiTimeout
          : resolveAiErrorMessage(err?.message || t.editor.failedGrammar, t.echo).message;
      setAiState((prev) => ({
        ...prev,
        loading: false,
        error: message,
      }));
    }
  }, [id, session, language, recordLanguageTag, translationOf, t]);

  const handleAcceptSuggestion = useCallback(
    (suggestionId: string) => {
      const accepted = aiState.suggestions.find((s) => s.id === suggestionId);
      if (!accepted || !accepted.original) return;
      // Si cambia dentro il brano che l'autore ha selezionato, nell'editor: prima si cercava la prima
      // occorrenza nel testo intero e si cambiava un punto non scelto (o niente, se c'era formattazione).
      const applied = replaceInMarkedSelection(accepted.original, accepted.suggestion);
      if (!applied) {
        toast.error(t.editor.grammarApplyFailed);
        return;
      }
      setAiState((prev) => ({
        ...prev,
        suggestions: prev.suggestions.map((s) =>
          s.id === suggestionId ? { ...s, status: 'accepted' as const } : s
        ),
      }));
    },
    [aiState.suggestions, t]
  );

  const handleRejectSuggestion = useCallback((suggestionId: string) => {
    setAiState((prev) => ({
      ...prev,
      suggestions: prev.suggestions.map((s) =>
        s.id === suggestionId ? { ...s, status: 'rejected' as const } : s
      ),
    }));
  }, []);

  const handleCloseAiPanel = useCallback(() => {
    setAiState(INITIAL_AI_STATE);
  }, []);

  /** Echo ha scritto sul server: la sua proposta entra nel foglio aperto senza perdere ciò che si è scritto intanto. */
  const handleCoachDraftApplied = useCallback(
    async (_sectionKey: string, change?: { text: string }) => {
      const previousSheet = autosave.sheet;
      if (!(await autosave.catchUp())) {
        // Non si sa che cosa c'è sul server: il salvataggio rilegge prima di scrivere.
        autosave.markDirty();
        return;
      }
      if (autosave.sheet !== previousSheet) setUndoSheet(previousSheet);
      if (change?.text) setEchoChangeHighlight({ id: Date.now(), text: change.text });
    },
    [autosave]
  );

  const handleUndoLastChange = useCallback(() => {
    if (undoSheet == null) return;
    autosave.setSheet(undoSheet);
    setUndoSheet(null);
    setEchoChangeHighlight(null);
    autosave.background();
  }, [undoSheet, autosave]);

  const handleDraftApplying = useCallback(() => autosave.hold(true), [autosave]);
  const handleDraftApplyFinished = useCallback(() => autosave.hold(false), [autosave]);

  /** Perché la biografia non si può mandare avanti: pausa dei sei mesi o blocco dello staff. */
  const frozenNotice = pausedForTime ? t.completion.pausedNotice : t.admin.frozenBannerMessage;

  /** Perché il testo non si può scrivere: lo si dice invece di lasciar fallire il salvataggio. */
  const lockedNotice = !readOnly
    ? null
    : isFrozen
      ? frozenNotice
      : biographyStatus === 'published'
        ? t.editor.finalVersionPublished
        : t.editor.textLockedForStatus;

  /** Esegue l'azione se la biografia si può scrivere, altrimenti dice perché no. */
  const ifWritable =
    <Args extends unknown[]>(action: (...args: Args) => void) =>
    (...args: Args) =>
      lockedNotice ? void toast.info(lockedNotice) : action(...args);

  const refusalMessage = useCallback(
    (response: BiographyActionResponse) =>
      publicationErrorMessage(response, t, { cover: coverPhotoWarning, frozen: frozenNotice }),
    [t, coverPhotoWarning, frozenNotice]
  );

  /** Il server può aver già cambiato stato prima dell'errore: vale quello scritto lì. */
  const refreshStatusAfterError = useCallback(async () => {
    const { data } = await supabase
      .from('biographies')
      .select('status, ai_screening_status')
      .eq('id', id)
      .maybeSingle();
    if (!data || !isBiographyPublicationStatus(data.status) || data.status === biographyRef.current?.status) return;
    patchBiography({
      status: data.status,
      ai_screening_status: data.ai_screening_status === 'ai_error' ? 'ai_error' : undefined,
    });
    setShowSubmitForReviewDialog(false);
    setShowReviewPublicationDialog(false);
  }, [id, patchBiography]);

  /**
   * Da `published` a `draft` per scrivere un nuovo capitolo: lo stato lo scrive il server
   * (POST /api/biography/reopen), che controlla anche i 365 giorni fra un capitolo e l'altro.
   */
  const handleReopenForNewChapter = useCallback(async () => {
    setReopenLoading(true);
    try {
      const response = await postBiographyAction('/api/biography/reopen', { biographyId: id });
      if (!response.ok) {
        toast.error(
          response.error === 'chapter_cooldown_active' ? t.editor.reopenCooldownToast : refusalMessage(response)
        );
        return;
      }
      patchBiography({ status: 'draft' });
      setShowReopenDialog(false);
      toast.success(t.editor.reopenDone);
    } catch (err) {
      console.error('Error reopening biography:', err);
      toast.error(t.toast.requestFailed);
    } finally {
      setReopenLoading(false);
    }
  }, [id, t, patchBiography, refusalMessage]);

  const handleRevertToDraft = useCallback(async () => {
    try {
      await autosave.flush();
      const { data, error } = await supabase
        .from('biographies')
        .update({ status: 'draft' })
        .eq('id', id)
        .select('id');
      if (error || !data?.length) throw new Error(error?.message ?? 'not_saved');
      patchBiography({ status: 'draft' });
    } catch (err) {
      console.error('Error reverting to draft:', err);
      toast.error(t.toast.requestFailed);
    }
  }, [id, t, autosave, patchBiography]);

  /** Dalla bozza PDF alla scrittura: questo stato lo cambia solo il server. */
  const handleCancelPdfDraft = useCallback(async () => {
    setPublicationActionLoading('cancel');
    setPublicationActionError(null);
    try {
      await autosave.flush();
      const response = await postBiographyAction('/api/publication/cancel-pdf-draft', { biographyId: id });
      if (!response.ok) {
        toast.error(refusalMessage(response));
        return;
      }
      patchBiography({ status: 'draft', pdf_draft_iteration: null, draft_ai_feedback: null });
      setShowReviewPublicationDialog(false);
      toast.success(t.editor.reviewPublication.backToWritingDone);
    } catch (err) {
      console.error('Error leaving the PDF draft:', err);
      toast.error(t.toast.requestFailed);
    } finally {
      setPublicationActionLoading(null);
    }
  }, [id, t, autosave, patchBiography, refusalMessage]);

  /** Il controllo del testo è partito: fino all'esito la biografia è in sola lettura. */
  const startScreening = useCallback(
    (fields: Partial<EditorBiography>) => {
      patchBiography({ ...fields, ai_screening_status: 'pending' });
      setRevisionPassages([]);
      setRevisionNote(null);
      setRevisionBannerDismissed(false);
      watchScreeningJob();
    },
    [patchBiography, watchScreeningJob]
  );

  const handleSubmitForReview = useCallback(async () => {
    if (!user?.id) return;
    setIsSubmittingForReview(true);
    setSubmitReadinessError(null);
    const previousStatus = biographyStatus;
    /** «Riprova analisi»: il testo è già stato inviato e la finestra di invio è chiusa. */
    const isRetry = previousStatus === 'under_review' || previousStatus === 'locked_pending_screening';
    const fail = (message: string) => {
      setSubmitReadinessError(message);
      toast.error(message);
    };
    try {
      await autosave.flush();
      const readiness = await checkBiographyPdfReadiness(id, true);
      const issues = readiness.issues.filter((issue) => !(isRetry && issue === 'unsupported-script'));
      if (!readiness.ok && issues.length) {
        fail(
          issues
            .map((issue) => getPdfReadinessMessage(issue, t, coverPhotoWarning))
            .join(' ')
        );
        return;
      }

      const response = await postBiographyAction('/api/review/submit', { biographyId: id });
      if (!response.ok || !response.jobId) {
        fail(refusalMessage(response));
        await refreshStatusAfterError();
        return;
      }
      setShowSubmitForReviewDialog(false);
      startScreening({
        status: 'under_review',
        // Il server controlla e pubblica il foglio appena inviato: è quello da mostrare nell'attesa.
        ...(isRetry ? {} : { final_version: storedToArchiveMarkdown(autosave.sheet) }),
      });
    } catch (err) {
      console.error('Error submitting for review:', err);
      fail(t.toast.requestFailed);
    } finally {
      setIsSubmittingForReview(false);
    }
  }, [id, user, t, biographyStatus, coverPhotoWarning, autosave, refusalMessage, refreshStatusAfterError, startScreening]);

  const handleOpenSubmitDialog = useCallback(async () => {
    setSubmitPreflightError(null);
    setIsPreflightChecking(true);
    try {
      const preflight = await checkPdfPreflight(id);
      if (!preflight.ready) {
        setSubmitPreflightError(coverPhotoWarning);
        return;
      }
      setSubmitReadinessError(null);
      setShowReviewPublicationDialog(false);
      setShowSubmitForReviewDialog(true);
    } catch (err) {
      console.error('Error checking the biography before review:', err);
      setSubmitPreflightError(t.toast.requestFailed);
      toast.error(t.toast.requestFailed);
    } finally {
      setIsPreflightChecking(false);
    }
  }, [id, coverPhotoWarning, t.toast.requestFailed]);

  const handlePrepareFreeflowFinal = useCallback(async () => {
    if (!storedToArchiveMarkdown(autosave.sheet)) return;
    setPublicationActionLoading('prepare');
    setPublicationActionError(null);
    try {
      await autosave.catchUp();
      await autosave.flush();
      const stored = await readSheet(id);
      const text = storedToArchiveMarkdown(stored?.sheet ?? '');
      if (!stored || !text || !(await writeSheet(id, buildFinalVersionPayload(text), stored, false))) {
        throw new Error('not_saved');
      }
      patchBiography({ final_version: text, status: 'final_version' });
      await autosave.catchUp();
      toast.success(t.editor.finalTextPrepared);
    } catch (e) {
      console.error(e);
      setPublicationActionError(t.toast.requestFailed);
      toast.error(t.toast.requestFailed);
    } finally {
      setPublicationActionLoading(null);
    }
  }, [id, t, autosave, patchBiography]);

  const handleStartPdfDraft = useCallback(async () => {
    setPublicationActionLoading('start');
    setPublicationActionError(null);
    try {
      await autosave.flush();
      const response = await postBiographyAction('/api/publication/start-pdf-draft', { biographyId: id });
      if (!response.ok) {
        const message = refusalMessage(response);
        setPublicationActionError(message);
        toast.error(message);
        return;
      }
      patchBiography({
        status: 'pdf_draft',
        ...(response.pdf_draft_started_at ? { pdf_draft_started_at: response.pdf_draft_started_at } : {}),
        pdf_draft_iteration: null,
        draft_ai_feedback: null,
      });
      setShowReviewPublicationDialog(false);
      setShowExportDialog(true);
      toast.success(t.editor.pdfReviewStarted);
    } catch (e) {
      console.error(e);
      setPublicationActionError(t.toast.requestFailed);
      toast.error(t.toast.requestFailed);
    } finally {
      setPublicationActionLoading(null);
    }
  }, [id, t, autosave, patchBiography, refusalMessage]);

  /** L'ultimo sì dell'autore, sul PDF o sul solo testo: da qui parte il controllo. */
  const approve = useCallback(
    async (path: string, confirmation: Record<string, unknown> = {}) => {
      setPublicationActionLoading('approve');
      setPublicationActionError(null);
      const fail = async (message: string) => {
        setPublicationActionError(message);
        toast.error(message);
        await refreshStatusAfterError();
      };
      try {
        await autosave.flush();
        const response = await postBiographyAction(path, { biographyId: id, ...confirmation });
        if (!response.ok || !response.jobId) {
          await fail(refusalMessage(response));
          return;
        }
        startScreening({
          status: 'locked_pending_screening',
          pdf_draft_iteration: null,
          draft_ai_feedback: null,
        });
      } catch (err) {
        console.error('Error approving the biography:', err);
        await fail(t.toast.requestFailed);
      } finally {
        setPublicationActionLoading(null);
      }
    },
    [id, t, autosave, refusalMessage, refreshStatusAfterError, startScreening]
  );
  const handleApproveFinalPdf = () => approve('/api/publication/approve-final-pdf');
  const handleApproveText = () => textPublishConfirmed && approve('/api/publication/approve-text', { confirmed: true });

  const handleTextLanguageChange = useCallback(async (tag: string) => {
    const identity = textLanguageIdentity(tag);
    if (!identity || readOnly) return;
    const { error } = await supabase
      .from('biographies')
      .update({
        record_language_tag: identity.tag,
        record_script: identity.script,
        record_direction: identity.direction,
        record_language_endonym: identity.endonym,
      })
      .eq('id', id);
    if (error) {
      toast.error(t.toast.requestFailed);
      return;
    }
    setRecordLanguageTag(identity.tag);
    setRecordScript(identity.script);
  }, [id, readOnly, t.toast.requestFailed]);

  const openLanguageToolsFromToolbar = useCallback(() => {
    if (languageToolsHighlightTimerRef.current) {
      clearTimeout(languageToolsHighlightTimerRef.current);
      languageToolsHighlightTimerRef.current = null;
    }
    const selectors = [
      '[data-tour-id="text-language-btn"]',
      '[data-tour-id="translate-btn"]',
    ];
    void openLanguageTools({
      isMobileLayout: isMobileEditorLayout(),
      openMobileSidebar: () => setShowMobileSidebar(true),
      expandTools: () => dispatchOpenEditorTools(),
      highlightSelectors: selectors,
      scrollIntoView: (selector) => {
        document.querySelector(selector)?.scrollIntoView({ block: 'nearest' });
      },
      highlight: (sels) => {
        const nodes = sels
          .map((s) => document.querySelector(s))
          .filter((n): n is Element => Boolean(n));
        const reduced =
          typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        for (const node of nodes) {
          node.classList.add('ring-2', 'ring-primary', 'ring-offset-2');
          if (!reduced) {
            node.classList.add('transition-shadow');
          }
        }
        languageToolsHighlightTimerRef.current = setTimeout(() => {
          for (const node of nodes) {
            node.classList.remove('ring-2', 'ring-primary', 'ring-offset-2', 'transition-shadow');
          }
          languageToolsHighlightTimerRef.current = null;
        }, 2000);
      },
    });
  }, []);

  useEffect(() => {
    if (!translationOf || !originalMeta || !editionExtrasReady) return;
    if (readOnly) return;
    if (editionNoticeShownForIdRef.current === id) return;
    editionNoticeShownForIdRef.current = id;
    setShowEditionNoticeDialog(true);
  }, [
    translationOf,
    originalMeta,
    editionExtrasReady,
    readOnly,
    id,
  ]);

  /** Che cosa ha chiesto di correggere il revisore. */
  const isRevisionMode =
    (revisionPassages.length > 0 || !!revisionNote) &&
    !revisionBannerDismissed &&
    (biographyStatus === 'draft' || biographyStatus === 'revision_requested');

  /** Serve almeno una bozza PDF; il controllo finale (preprint) è facoltativo e non blocca. */
  const canApproveFinalPdfFromDraftFeedback = (pdfDraftIteration ?? 0) >= 1;

  /** Il testo finale: quello aperto se si può ancora scrivere, altrimenti quello approvato. */
  const finalText = readOnly ? finalVersion || contentFreeflow : contentFreeflow;

  const showFinalVersionEditorLayout =
    biographyStatus === 'final_version' ||
    biographyStatus === 'published' ||
    biographyStatus === 'pdf_draft' ||
    biographyStatus === 'locked_pending_screening' ||
    (biographyStatus === 'under_review' && finalVersion.trim().length >= 50);

  // Echo avvolge tutto l'editor: finché non si sa se è acceso, montarlo farebbe perdere cursore e finestre.
  if (authLoading || !user || isLoading || aiEnabled === null) {
    return (
      <div className="h-full flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-background gap-4 px-4">
        <p role="alert" className="text-center text-muted-foreground">{t.editor.loadFailed}</p>
        <Button className="min-h-11" onClick={() => setLoadAttempt((n) => n + 1)}>
          {t.errors.tryAgain}
        </Button>
        <Button variant="outline" className="min-h-11" onClick={() => router.push('/dashboard')}>
          {t.biography.returnToDashboard}
        </Button>
      </div>
    );
  }

  if (!biography) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-background gap-4">
        {removedByStaff && <ReportDeadlineBanner biographyId={id} status="removed" />}
        {!removedByStaff && <p className="text-muted-foreground">{t.biography.notFound}</p>}
        <Button variant="outline" onClick={() => router.push('/dashboard')}>
          {t.biography.returnToDashboard}
        </Button>
      </div>
    );
  }

  const aiToolsOnThisSheet =
    aiEnabled === true && aiWritingToolsAvailableForBiography({ translationOf });
  /** Provider Echo solo con IA attiva e scheda originale (come già per le edizioni). */
  const echoChatActive = !translationOf && aiEnabled === true;
  const missingBookStructureParts = translationOf
    ? missingBookStructurePartsComparedToOriginal(originalBookStructure, editionBookStructure)
    : [];

  return (
    <EchoShell
      biographyId={echoChatActive ? id : undefined}
      onDraftApplied={handleCoachDraftApplied}
      onDraftApplying={handleDraftApplying}
      onDraftApplyFinished={handleDraftApplyFinished}
      onFlushEditorSave={autosave.flush}
    >
    <div className="h-full flex flex-col bg-background overflow-hidden">
      <ReportDeadlineBanner
        biographyId={id}
        status={biographyStatus}
        frozenNotice={frozenNotice}
        onBeforeResubmit={autosave.flush}
        onResubmitted={() =>
          patchBiography({
            status: 'revision_pending_review',
            final_version: storedToArchiveMarkdown(autosave.sheet),
          })
        }
      />

      {translationOf && originalMeta && (
        <EditionBanner
          languageTag={recordLanguageTag}
          originalId={translationOf}
          originalTitle={originalMeta.title}
        />
      )}

      {translationOf && originalMeta && (
        <EditionNoticeDialog
          open={showEditionNoticeDialog}
          onOpenChange={setShowEditionNoticeDialog}
          editionId={id}
          showDrift={originalIsNewerThanEditionAlignment({
            originalVersionAt,
            originalRevisedAt: originalMeta.revised_at,
            originalPublishedAt: originalMeta.published_at,
          })}
          identicalSectionCount={identicalSectionCount}
          originalStatus={originalMeta.status}
          missingBookStructureParts={missingBookStructureParts}
          missingPhotoCaptions={missingPhotoCaptionsReminder}
          onAligned={(at) => setOriginalVersionAt(at)}
          onOpenBookStructure={ifWritable(() => setShowBookStructurePanel(true))}
          onOpenPhotoCaptions={ifWritable(() => setShowPhotosPanel(true))}
        />
      )}

      {isFrozen && (
        <div className="shrink-0 notice-bar tone-info px-4 py-2 flex items-center gap-3">
          <SnowflakeIcon className="h-4 w-4 shrink-0" />
          <p className="text-xs">
            {frozenNotice}
          </p>
        </div>
      )}

      {publicationActionError && (
        <div className="shrink-0 notice-bar tone-danger px-4 py-2">
          <div className="max-w-5xl mx-auto">
            <p className="text-xs">{publicationActionError}</p>
          </div>
        </div>
      )}

      {biographyStatus === 'pdf_draft' && !isFrozen && (
        <div className="shrink-0 notice-bar tone-warning px-4 py-3">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm">
                {t.editor.publicationPdfDraftHint}
              </p>
              <p className="text-xs mt-1">
                {t.editor.reviewPublication.draftProgress.replace(
                  '{count}',
                  String(pdfDraftIteration ?? 0)
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={publicationActionLoading !== null}
                onClick={() => void handleCancelPdfDraft()}
              >
                {t.editor.reviewPublication.backToWriting}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={() => setShowExportDialog(true)}
              >
                {t.editor.publicationExportPdf}
              </Button>
              <Button
                type="button"
                size="sm"
                className="gap-1.5 bg-brand-wine hover:bg-brand-wine/90 text-white"
                disabled={publicationActionLoading !== null || !canApproveFinalPdfFromDraftFeedback}
                onClick={() => void handleApproveFinalPdf()}
              >
                {publicationActionLoading === 'approve' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : null}
                {t.editor.publicationApproveFinalButton}
              </Button>
            </div>
          </div>
        </div>
      )}

      {aiScreeningResult === 'pending' &&
        (biographyStatus === 'under_review' || biographyStatus === 'locked_pending_screening') && (
        <div className="shrink-0 notice-bar tone-info px-4 py-3">
          <div className="max-w-5xl mx-auto flex items-center gap-3">
            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
            <p className="text-sm">
              {t.editor.reviewPublication.screeningPendingHint}
            </p>
          </div>
        </div>
      )}

      {biographyStatus === 'published' && !isFrozen && biography && !translationOf && (
        <div className="shrink-0 border-b border-border bg-card px-4 py-3">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="min-w-0 flex-1">
              <ChapterCooldownBanner biography={biography} compact />
            </div>
            {getChapterCooldownState(biography)?.available && (
              <Button
                type="button"
                size="sm"
                className="shrink-0"
                disabled={reopenLoading}
                onClick={() => setShowReopenDialog(true)}
              >
                {t.editor.reopenForNewChapter}
              </Button>
            )}
          </div>
        </div>
      )}

      <AlertDialog
        open={grammarSelectionNotice !== null}
        onOpenChange={(open) => {
          if (!open) setGrammarSelectionNotice(null);
        }}
      >
        <AlertDialogContent data-testid="grammar-selection-notice">
          <AlertDialogHeader>
            <AlertDialogTitle>{t.editor.grammarSelectionTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {grammarSelectionNotice?.kind === 'too_long'
                ? t.editor.grammarSelectionTooLong
                    .replace('{count}', grammarSelectionNotice.count.toLocaleString(language))
                    .replace('{max}', GRAMMAR_MAX_CHARS.toLocaleString(language))
                : t.editor.selectParagraphForGrammar}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction>{t.editor.grammarSelectionGotIt}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showReopenDialog} onOpenChange={setShowReopenDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.editor.reopenDialogTitle}</AlertDialogTitle>
            <AlertDialogDescription>{t.editor.reopenDialogBody}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={reopenLoading}>{t.editor.reopenCancel}</AlertDialogCancel>
            <AlertDialogAction
              disabled={reopenLoading}
              onClick={(e) => {
                e.preventDefault();
                void handleReopenForNewChapter();
              }}
            >
              {reopenLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : t.editor.reopenConfirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {aiScreeningResult === 'flagged' &&
        (biographyStatus === 'under_review' || biographyStatus === 'locked_pending_screening') && (
        <div className="shrink-0 notice-bar tone-warning px-4 py-3">
          <div className="max-w-5xl mx-auto flex items-start gap-3">
            <TriangleAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <p className="text-sm">{t.editor.reviewPublication.revisionFlaggedHint}</p>
          </div>
        </div>
      )}

      {(aiScreeningResult === 'ai_error' || aiScreeningResult === 'parse_error') &&
        (biographyStatus === 'under_review' || biographyStatus === 'locked_pending_screening') && (
          <div className="shrink-0 notice-bar tone-danger px-4 py-3">
            <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div className="flex items-start gap-3">
                <TriangleAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm">
                    {aiScreeningResult === 'parse_error' ? t.editor.screeningUnreadable : t.editor.screeningUnavailable}
                  </p>
                  <p className="text-xs mt-1">
                    {t.editor.screeningRetryHint}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0"
                disabled={isSubmittingForReview || isFrozen}
                onClick={() => void handleSubmitForReview()}
              >
                {isSubmittingForReview ? <Loader2 className="h-4 w-4 animate-spin" /> : t.editor.screeningRetry}
              </Button>
            </div>
          </div>
        )}

      <AuthorCheckNotice
        biographyId={id}
        active={!readOnly}
        onBeforeAsk={autosave.flush}
        onResend={() => void handleOpenSubmitDialog()}
        onAsked={() => patchBiography({ status: 'under_review', ai_screening_status: 'flagged' })}
      />

      {isRevisionMode && (
        <div className="shrink-0 notice-bar tone-warning px-4 py-3">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-start gap-3">
              <TriangleAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm mb-2">
                  {t.editor.revisionRequired}
                </p>
                <ul className="space-y-1 mb-2">
                  {revisionPassages.map((p, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs">
                      <Lock className="h-3 w-3 shrink-0 mt-0.5" />
                      <span>
                        <span>
                          {photoLabel(p.section_key, { photo: t.editor.authorCheck.photo, cover: t.editor.authorCheck.cover }) ||
                            t.sectionTitles[p.section_key as keyof typeof t.sectionTitles] ||
                            t.admin.reviewBlocks[p.section_key] ||
                            p.section_key}
                        </span>
                        {': '}
                        {p.ai_reason}
                      </span>
                    </li>
                  ))}
                </ul>
                {revisionNote && (
                  <p className="text-xs">
                    <span>{t.editor.revisionReviewerNote}:</span>{' '}
                    {revisionNote}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setRevisionBannerDismissed(true)}
                  className="text-xs underline transition-colors opacity-90 hover:opacity-100"
                >
                  {t.editor.revisionDismiss}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex min-h-0 relative">
        {showMobileSidebar && (
          <div
            className="lg:hidden absolute inset-0 bg-black/50 z-30"
            onClick={() => setShowMobileSidebar(false)}
          />
        )}

        <aside
          data-tour-id="section-list"
          className={cn(
            'w-full lg:w-72 border-r border-border bg-card shrink-0 flex flex-col h-full',
            'absolute lg:relative inset-y-0 left-0 z-30 lg:top-0',
            'transition-transform duration-200',
            showMobileSidebar
              ? 'translate-x-0'
              : '-translate-x-full lg:translate-x-0'
          )}
        >
          <SectionSidebar
            globalNotesCount={globalNotesCount}
            globalTodosCount={globalTodosCount}
            onToggleNotesPanel={() => setShowGlobalNotesPanel(!showGlobalNotesPanel)}
            onTogglePhotosPanel={ifWritable(() => setShowPhotosPanel((v) => !v))}
            onToggleBookStructurePanel={ifWritable(() => setShowBookStructurePanel((v) => !v))}
            onTogglePermanencePanel={ifWritable(() => setShowPermanencePanel((v) => !v))}
            onToggleImportText={ifWritable(() => setShowImportDialog((v) => !v))}
            onToggleExportText={() => {
              if (isReviewOrScreeningLockStatus(biographyStatus)) return;
              setShowExportDialog(true);
            }}
            onToggleVisibilityPanel={() => {
              setShareDialogOpen((prev) => {
                const next = !prev;
                if (next) setLicenseView(null);
                return next;
              });
            }}
            showVisibilityPanel={shareDialogOpen}
            onToggleReviewPublication={() => {
              setShowReviewPublicationDialog((open) => {
                if (!open) setSubmitPreflightError(null);
                return !open;
              });
            }}
            showReviewPublicationDialog={showReviewPublicationDialog}
            exportDisabled={isReviewOrScreeningLockStatus(biographyStatus)}
            showNotesPanel={showGlobalNotesPanel}
            showPhotosPanel={showPhotosPanel}
            showBookStructurePanel={showBookStructurePanel}
            showPermanencePanel={showPermanencePanel}
            permanenceLabel={
              biographyType === 'autobiography' ? t.permanence.titleSelf : t.permanence.title
            }
            showImportDialog={showImportDialog}
            chapters={listChapterAnchors(contentFreeflow)}
            onSelectChapter={handleSelectChapter}
            onAddChapter={ifWritable(handleAddChapter)}
            biographyId={id}
            userId={user.id}
            title={title}
            onTitleChange={ifWritable(handleTitleChange)}
            authorName={authorName}
            onAuthorNameChange={ifWritable(handleAuthorNameChange)}
            biographyType={biographyType}
            isFrozen={isFrozen}
            saveStatus={saveStatus}
            privacy={privacy}
            isEdition={Boolean(translationOf)}
            canTranslate={!translationOf}
            onToggleTranslate={() => setShowTranslateDialog(true)}
            onToggleTextLanguage={
              !translationOf && !isFrozen
                ? () => setShowTextLanguagePanel(true)
                : undefined
            }
            showTextLanguagePanel={showTextLanguagePanel}
            canDeleteEdition={Boolean(translationOf) && !isFrozen}
            onDeleteEdition={() => setShowDeleteEditionDialog(true)}
          />
        </aside>

        <div className="flex-1 flex min-w-0 min-h-0">
          <div className="flex-1 flex flex-col min-w-0 min-h-0">
            <div data-tour-id="editor-main" className="flex-1 min-h-0 flex flex-col overflow-hidden">
              {showFinalVersionEditorLayout ? (
                <FinalVersionEditor
                  content={finalText}
                  onContentChange={autosave.setSheet}
                  biographyId={id}
                  lockedNotice={lockedNotice}
                  onStartPdf={biographyStatus === 'final_version' ? handleStartPdfDraft : undefined}
                  startPdfPending={publicationActionLoading === 'start'}
                  editorFontSize={editorFontSize}
                  onRevertToDraft={biographyStatus === 'final_version' ? handleRevertToDraft : undefined}
                  aiEnabled={aiToolsOnThisSheet}
                  aiUsageRefresh={aiUsageRefresh}
                />
              ) : (
                <GuidedSectionWorkspace
                  biographyId={id}
                  textLanguageTag={recordLanguageTag}
                  showEcho={!translationOf}
                  sectionText={contentFreeflow}
                  onSectionTextChange={autosave.setSheet}
                  editorFontSize={editorFontSize}
                  onEditorFontSizeChange={setEditorFontSize}
                  onOpenLanguage={
                    !translationOf && !isFrozen ? openLanguageToolsFromToolbar : undefined
                  }
                  textLanguageName={
                    recordLanguageTag
                      ? textLanguageLabels(recordLanguageTag, language).inUi
                      : undefined
                  }
                  isPublished={readOnly}
                  aiEnabled={translationOf ? false : aiEnabled}
                  aiUsageRefresh={aiUsageRefresh}
                  aiLoading={aiState.loading}
                  highlightChange={echoChangeHighlight}
                  undoLastChange={
                    undoSheet != null && !readOnly
                      ? {
                          label: t.echo.undoLastChange,
                          hint: t.echo.undoLastChangeHint,
                          onUndo: handleUndoLastChange,
                        }
                      : undefined
                  }
                  onGrammarCheck={handleGrammarCheck}
                  grammarUnavailable={
                    recordLanguageTag && !grammarLanguageForTag(recordLanguageTag)
                      ? t.editor.grammarUnavailableForLanguage
                      : null
                  }
                />
              )}
            </div>
          </div>

        </div>
      </div>

      <VisibilityDialog
        open={shareDialogOpen}
        onOpenChange={setShareDialogOpen}
        biographyId={id}
        visibility={privacy}
        onVisibilityChange={(next) => void handlePrivacyChange(next)}
        currentShareToken={shareToken}
        onTokenGenerated={setShareToken}
        rightsStatementUri={rightsStatementUri}
        onRequestLicenseUpgrade={() => setLicenseView('upgrade')}
        licenseBusy={licenseBusy}
        licenseView={licenseView}
        onLicenseConfirm={handleLicenseConfirm}
        onLicenseCancel={() => setLicenseView(null)}
      />

      <AiSuggestionsDialog
        open={!!aiState.type}
        onOpenChange={(open) => {
          if (!open) handleCloseAiPanel();
        }}
        state={aiState}
        onAcceptSuggestion={handleAcceptSuggestion}
        onRejectSuggestion={handleRejectSuggestion}
      />

      <AdvancedExportDialog
        open={showExportDialog}
        onOpenChange={(open) => {
          setShowExportDialog(open);
          if (!open && biographyStatus === 'pdf_draft' && id) {
            void (async () => {
              const { data } = await supabase
                .from('biographies')
                .select('pdf_draft_iteration, draft_ai_feedback')
                .eq('id', id)
                .maybeSingle();
              if (data) patchBiography(data);
            })();
          }
        }}
        biography={{
          id,
          title,
          author_name: authorName,
          subject_name: biographyType === 'memorial' ? title : null,
          biography_type: biographyType,
          content: biography.content as BiographyContent,
          content_freeflow: contentFreeflow,
          biography_mode: 'freeflow',
          narrative_order: biography.narrative_order,
          final_version: finalText,
          status: biographyStatus,
          created_at: biography.created_at,
          record_language_tag: recordLanguageTag,
        }}
        isPublished={biographyStatus === 'published'}
        biographyStatus={biographyStatus}
        isEdition={Boolean(translationOf)}
        originalId={translationOf}
      />

      <GlobalNotesPanel
        biographyId={id}
        open={showGlobalNotesPanel}
        onOpenChange={setShowGlobalNotesPanel}
        onCountsChange={(notes, todos) => {
          setGlobalNotesCount(notes);
          setGlobalTodosCount(todos);
        }}
      />

      <BookStructureDialog
        biographyId={id}
        userId={user.id}
        open={showBookStructurePanel}
        onOpenChange={(open) => {
          setShowBookStructurePanel(open);
          if (!open && translationOf) {
            void loadBookStructureReminderSnapshot(id).then(setEditionBookStructure);
          }
        }}
      />

      <PermanenceDialog
        biographyId={id}
        defaultName={biographyType === 'memorial' ? title : authorName}
        recordLanguageTag={recordLanguageTag}
        recordScript={recordScript}
        biographyType={biographyType}
        disabled={readOnly}
        open={showPermanencePanel}
        onOpenChange={setShowPermanencePanel}
        onNameSaved={
          biographyType === 'memorial' ? handleTitleChange : undefined
        }
      />

      {!translationOf ? (
        <PhotoGalleryDialog
          biographyId={id}
          userId={user.id}
          open={showPhotosPanel}
          onOpenChange={setShowPhotosPanel}
        />
      ) : (
        <EditionPhotoCaptionsDialog
          open={showPhotosPanel}
          onOpenChange={setShowPhotosPanel}
          editionId={id}
          originalId={translationOf}
          recordLanguageTag={recordLanguageTag}
          readOnly={readOnly}
          readOnlyReason={readOnly ? t.photos.editionCaptionsReadOnly : undefined}
        />
      )}

      {!translationOf && !isFrozen && (
        <TextLanguageDialog
          open={showTextLanguagePanel}
          onOpenChange={setShowTextLanguagePanel}
          value={recordLanguageTag ?? ''}
          disabled={readOnly}
          onChange={(tag) => void handleTextLanguageChange(tag)}
        />
      )}

      <ImportTextDialog
        open={showImportDialog && !readOnly}
        onOpenChange={setShowImportDialog}
        biographyId={id}
        currentFreeflowContent={contentFreeflow}
        speechLanguage={recordLanguageTag}
        variant={translationOf ? 'edition' : 'original'}
        onImportedToFreeflow={autosave.setSheet}
      />

      {!translationOf && (
        <TranslateDialog
          open={showTranslateDialog}
          onOpenChange={setShowTranslateDialog}
          originalId={id}
          originalStatus={biographyStatus}
          originalLanguageTag={recordLanguageTag}
          originalTitle={title}
          originalRevisedAt={revisedAt}
          originalPublishedAt={publishedAt}
        />
      )}

      <AlertDialog open={showDeleteEditionDialog} onOpenChange={setShowDeleteEditionDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.translate.deleteEditionConfirm}</AlertDialogTitle>
            <AlertDialogDescription>{t.translate.deleteEditionConfirmBody}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteEditionBusy}>{t.common.cancel}</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteEditionBusy || !user}
              className="bg-brand-wine hover:bg-brand-wine/90"
              onClick={(e) => {
                e.preventDefault();
                if (!user || !translationOf) return;
                setDeleteEditionBusy(true);
                void (async () => {
                  const { error } = await deleteBiography(id);
                  setDeleteEditionBusy(false);
                  if (error) {
                    toast.error(t.toast.requestFailed);
                    return;
                  }
                  setShowDeleteEditionDialog(false);
                  router.push(`/biography/${translationOf}/edit`);
                })();
              }}
            >
              {t.translate.deleteEdition}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ReviewPublicationDialog
        open={showReviewPublicationDialog}
        onOpenChange={(open) => {
          if (!open) setSubmitPreflightError(null);
          setShowReviewPublicationDialog(open);
        }}
        contentFreeflow={contentFreeflow}
        biographyStatus={biographyStatus}
        frozenNotice={isFrozen && biographyStatus !== 'published' ? frozenNotice : null}
        onBackToWriting={() => void handleCancelPdfDraft()}
        isPreflightChecking={isPreflightChecking}
        publicationActionLoading={publicationActionLoading}
        canApproveFinalPdf={canApproveFinalPdfFromDraftFeedback}
        pdfDraftIteration={pdfDraftIteration}
        draftAiHasSuggestions={biography.draft_ai_feedback?.ready_for_publication === false}
        submitPreflightError={submitPreflightError}
        publicationActionError={publicationActionError}
        aiScreeningResult={aiScreeningResult}
        onSubmitForReview={() => void handleOpenSubmitDialog()}
        onPrepareFreeflowFinal={() => void handlePrepareFreeflowFinal()}
        onStartPdfDraft={() => void handleStartPdfDraft()}
        onOpenExport={() => setShowExportDialog(true)}
        onApproveFinalPdf={() => void handleApproveFinalPdf()}
        textOnlyPublication={!isPdfScriptCovered(recordScript)}
        textConfirmed={textPublishConfirmed}
        onTextConfirmedChange={setTextPublishConfirmed}
        onApproveText={() => void handleApproveText()}
      />

      <SubmitForReviewDialog
        open={showSubmitForReviewDialog}
        onOpenChange={(val) => {
          if (!val) setSubmitReadinessError(null);
          setShowSubmitForReviewDialog(val);
        }}
        onConfirm={handleSubmitForReview}
        isSubmitting={isSubmittingForReview}
        readinessError={submitReadinessError}
      />

      <Dialog open={!!aiLimitError} onOpenChange={(open) => { if (!open) setAiLimitError(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {aiLimitError?.limitType === 'daily'
                ? t.aiUsage.dailyLimitReached
                : t.aiUsage.weeklyLimitReached}
            </DialogTitle>
            <DialogDescription className="pt-1">
              {aiLimitError?.limitType === 'daily'
                ? t.aiUsage.dailyLimitDetail
                : t.aiUsage.weeklyLimitDetail}
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-md px-3 py-2">
            <span>{t.aiUsage.resetsAt}:</span>
            <span className="text-foreground">
              {aiLimitError
                ? new Date(aiLimitError.resetAt).toLocaleString(undefined, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    timeZoneName: 'short',
                  })
                : ''}
            </span>
          </div>
          <DialogFooter>
            <Button onClick={() => setAiLimitError(null)}>
              {t.common.close}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <OnboardingTourProvider
        active={tourActive && !translationOf}
        writingPath={tourWritingPath}
        biographyMode="freeflow"
        biographyType={biographyType}
        onOpenMobileSidebar={() => setShowMobileSidebar(true)}
        onCloseMobileSidebar={() => setShowMobileSidebar(false)}
        onFinished={handleTourFinished}
      />
    </div>
    </EchoShell>
  );
}
