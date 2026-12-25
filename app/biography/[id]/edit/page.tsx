'use client';

import { AuthorCheckNotice } from '@/components/editor/AuthorCheckNotice';
import { photoLabel } from '@/lib/review/highlight';
import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { ReportDeadlineBanner } from '@/components/editor/ReportDeadlineBanner';
import { fetchAuthorModerationStatus } from '@/lib/client/moderation-status';
import { SectionSidebar } from '@/components/editor/section-sidebar';
import { PathChangeDialog } from '@/components/echo/PathChangeDialog';
import { GuidedSectionWorkspace } from '@/components/echo/GuidedSectionWorkspace';
import { EchoShell } from '@/components/echo/EchoShell';
import { OnboardingTourProvider } from '@/components/onboarding/OnboardingTourProvider';
import { useOnboardingGate } from '@/components/onboarding/OnboardingGateProvider';
import {
  EDITOR_SIDEBAR_STATE_EVENT,
  EDITOR_SIDEBAR_TOGGLE_EVENT,
  isMobileEditorLayout,
} from '@/lib/onboarding/tour-mobile';
import type { WritingPath } from '@/lib/onboarding/types';
import { GlobalNotesPanel } from '@/components/editor/GlobalNotesPanel';
import { BookStructureDialog } from '@/components/editor/BookStructureDialog';
import { AiSuggestionsDialog } from '@/components/editor/ai-suggestions-panel';
import { VisibilityDialog } from '@/components/editor/VisibilityDialog';
import { PhotoGalleryDialog } from '@/components/editor/PhotoGalleryDialog';
import { EditionPhotoCaptionsDialog } from '@/components/editor/EditionPhotoCaptionsDialog';
import { ImportTextDialog } from '@/components/editor/import-text-dialog';
import { TranslateDialog } from '@/components/editor/translate-dialog';
import { EditionBanner } from '@/components/editor/edition-banner';
import { EditionNoticeDialog } from '@/components/editor/edition-notice-dialog';
import { GALLERY_PHOTO_LAYOUTS } from '@/lib/biography-media-constants';
import { editionCaptionProgress } from '@/lib/edition-photo-captions';
import { FinalReviewDialog } from '@/components/editor/FinalReviewDialog';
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
  BIOGRAPHY_SECTIONS,
  type BiographyContent,
  getEmptyContent,
  getSectionData,
  lastBiographyEditorModeStorageKey,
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
  REOPEN_SECTION_PAYLOAD,
  buildEditorSavePayload,
  buildFinalVersionPayload,
  buildLicenseChoicePayload,
  buildMarkCompletePayload,
} from '@/lib/editor/write-payloads';
import { toast } from 'sonner';
import { createSaveScheduler } from '@/lib/editor/save-scheduler';
import { useAnalysisJob } from '@/hooks/use-analysis-job';
import {
  applyApproveOutcome,
  applySubmitOutcome,
  mergePublishedBiographyFields,
  normalizeScreeningOutcome,
  outcomeFromFailedJob,
} from '@/lib/editor/analysis-job-outcomes';
import type { Biography, BiographyPublicationStatus } from '@/lib/biographies';
import { canAuthorWriteText, isAuthorFinalTextStatus, isBiographyPublicationStatus, isReviewOrScreeningLockStatus } from '@/lib/publication-state';
import { generateBiographyPDF, checkBiographyPdfReadiness, checkPdfPreflight, getPdfReadinessMessage } from '@/lib/pdf-export';
import { AdvancedExportDialog } from '@/components/export/AdvancedExportDialog';
import { PermanenceDialog } from '@/components/editor/PermanenceDialog';
import { mergeSheets } from '@/lib/story/sheet';
import { fetchSheetState } from '@/lib/story/stories';
import { useWorkInProgress } from '@/lib/work-in-progress';
import { pausedForDeadline } from '@/lib/completion-deadline';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { LICENSE_BY_NC_SA_4, type ContentLicenseUri } from '@/lib/rights';
import { storedToArchiveMarkdown } from '@/lib/archive-markdown';
import { Loader as Loader2, Sparkles, Snowflake as SnowflakeIcon, Send as SendIcon, TriangleAlert, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  markSectionComplete,
  markSectionIncomplete,
  getCompletedSections,
} from '@/lib/section-completion-service';
import { buildBiographyNarrativeContext } from '@/lib/biography-narrative-context';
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

type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error';

const AI_ENABLED_KEY = 'biography-ai-enabled';

function EditorOnboardingTour({
  active,
  writingPath,
  biographyMode,
  biographyType,
  onOpenMobileSidebar,
  onCloseMobileSidebar,
  onTourFinished,
}: {
  active: boolean;
  writingPath: WritingPath;
  biographyMode: 'sections' | 'freeflow';
  biographyType: 'autobiography' | 'memorial';
  onOpenMobileSidebar: () => void;
  onCloseMobileSidebar: () => void;
  onTourFinished: () => void;
}) {
  return (
    <OnboardingTourProvider
      active={active}
      writingPath={writingPath}
      biographyMode={biographyMode}
      biographyType={biographyType}
      onOpenMobileSidebar={onOpenMobileSidebar}
      onCloseMobileSidebar={onCloseMobileSidebar}
      onFinished={onTourFinished}
    />
  );
}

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

  const [biography, setBiography] = useState<Biography | null>(null);
  const [showReopenDialog, setShowReopenDialog] = useState(false);
  const [reopenLoading, setReopenLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [privacy, setPrivacy] = useState<'private' | 'link-only' | 'public'>(
    'private'
  );
  const [rightsStatementUri, setRightsStatementUri] = useState<string | null>(null);
  const [recordLanguageTag, setRecordLanguageTag] = useState<string | null>(null);
  const [recordScript, setRecordScript] = useState<string | null>('Latn');
  const [textPublishConfirmed, setTextPublishConfirmed] = useState(false);
  const [licenseView, setLicenseView] = useState<null | 'initial' | 'upgrade'>(null);
  const [licenseBusy, setLicenseBusy] = useState(false);
  const [status, setStatus] = useState<'draft' | 'sections_complete'>('draft');
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [content, setContent] = useState<BiographyContent>(getEmptyContent());
  const [activeSection, setActiveSection] = useState<string>(
    BIOGRAPHY_SECTIONS[0].key
  );
  /** Ultima versione del foglio conosciuta sul server: vedi writeSheet. */
  const storiesRevRef = useRef(0);
  const serverSheetRef = useRef('');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  useWorkInProgress(saveStatus !== 'saved');
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  useEffect(() => {
    const onToggle = () => setShowMobileSidebar((open) => !open);
    window.addEventListener(EDITOR_SIDEBAR_TOGGLE_EVENT, onToggle);
    return () => window.removeEventListener(EDITOR_SIDEBAR_TOGGLE_EVENT, onToggle);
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
  const [completedSections, setCompletedSections] = useState<string[]>([]);
  const [showFinalReview, setShowFinalReview] = useState(false);
  const [showReviewPublicationDialog, setShowReviewPublicationDialog] = useState(false);
  const [finalVersion, setFinalVersion] = useState<string>('');
  const [narrativeOrder, setNarrativeOrder] = useState<string[]>([]);
  const [biographyStatus, setBiographyStatus] = useState<BiographyPublicationStatus>('draft');
  const [pdfDraftIteration, setPdfDraftIteration] = useState<number | null>(null);
  const [draftAiFeedback, setDraftAiFeedback] = useState<{
    ready_for_publication?: boolean;
    red_flags?: Array<{ severity?: number }>;
    aiError?: boolean;
  } | null>(null);
  const [publicationActionLoading, setPublicationActionLoading] = useState<
    'start' | 'approve' | 'prepare' | 'cancel' | null
  >(null);
  const [publicationActionError, setPublicationActionError] = useState<string | null>(null);
  const [showSubmitForReviewDialog, setShowSubmitForReviewDialog] = useState(false);
  const [isSubmittingForReview, setIsSubmittingForReview] = useState(false);
  const [submitReadinessError, setSubmitReadinessError] = useState<string | null>(null);
  const [submitPreflightError, setSubmitPreflightError] = useState<string | null>(null);
  const [isPreflightChecking, setIsPreflightChecking] = useState(false);
  const [aiScreeningResult, setAiScreeningResult] = useState<
    'passed' | 'flagged' | 'pending' | 'ai_error' | 'parse_error' | null
  >(null);
  const [aiLimitError, setAiLimitError] = useState<AiLimitError | null>(null);
  /** Avviso del controllo grammaticale: niente testo selezionato, oppure selezione troppo lunga. */
  const [grammarSelectionNotice, setGrammarSelectionNotice] = useState<
    { kind: 'none' } | { kind: 'too_long'; count: number } | null
  >(null);
  const [aiUsageRefresh, setAiUsageRefresh] = useState(0);
  const [isFrozen, setIsFrozen] = useState(false);
  const [pausedForTime, setPausedForTime] = useState(false);
  const [biographyMode, setBiographyMode] = useState<'sections' | 'freeflow'>('sections');
  const [contentFreeflow, setContentFreeflow] = useState<string>('');
  const [echoChangeHighlight, setEchoChangeHighlight] = useState<{ id: number; text: string } | null>(null);
  const [undoSheet, setUndoSheet] = useState<string | null>(null);
  const [pendingModeSwitch, setPendingModeSwitch] = useState<'sections' | 'freeflow' | null>(null);
  const [authorName, setAuthorName] = useState<string>('');
  const [biographyType, setBiographyType] = useState<'autobiography' | 'memorial'>('autobiography');
  const [slug, setSlug] = useState<string | null>(null);
  const [revisionPassages, setRevisionPassages] = useState<Array<{ section_key: string; ai_reason: string }>>([]);
  const [revisionNote, setRevisionNote] = useState<string | null>(null);
  /** Una biografia rimossa non è leggibile dall'autore, che però può ancora fare ricorso. */
  const [removedByStaff, setRemovedByStaff] = useState(false);
  const [revisionBannerDismissed, setRevisionBannerDismissed] = useState(false);
  /** 'submit' | 'approve' — quale logica UI applicare quando il lavoro screening termina. */
  const screeningUiSourceRef = useRef<'submit' | 'approve'>('submit');

  const editorContainerRef = useRef<HTMLDivElement>(null);

  const loadFlaggedPassagesFromReport = useCallback(async () => {
    const { data: openReport } = await supabase
      .from('moderation_reports')
      .select('ai_analysis')
      .eq('biography_id', id)
      .in('status', ['unassigned', 'assigned'])
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    const raw = (openReport?.ai_analysis as { flagged_passages?: unknown } | null)?.flagged_passages;
    if (Array.isArray(raw) && raw.length > 0) {
      setRevisionPassages(
        raw.map((p: { section_key?: string; reason?: string }) => ({
          section_key: typeof p.section_key === 'string' ? p.section_key : 'unknown',
          ai_reason: typeof p.reason === 'string' ? p.reason : '',
        }))
      );
    }
  }, [id]);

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
    if (!data) return;
    setBiography((prev) =>
      prev ? (mergePublishedBiographyFields(prev, data) as Biography) : prev
    );
  }, [id]);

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

      if (screeningUiSourceRef.current === 'approve') {
        const effects = applyApproveOutcome(outcome);
        setBiographyStatus(effects.biographyStatus);
        setAiScreeningResult(effects.aiScreeningResult);
        setPdfDraftIteration(null);
        setDraftAiFeedback(null);
        setBiography((prev) =>
          prev
            ? ({
                ...prev,
                status: effects.biographyStatus,
                ai_screening_status: effects.ai_screening_status as
                  | 'passed'
                  | 'flagged'
                  | 'pending'
                  | 'ai_error'
                  | 'parse_error'
                  | null,
                pdf_draft_iteration: null,
                draft_ai_feedback: null,
                ...(effects.biographyStatus === 'published'
                  ? { published_at: new Date().toISOString() }
                  : {}),
              } as Biography)
            : prev
        );
        if (effects.toast?.key === 'text_changed') toast.error(t.editor.screeningTextChanged);
        else if (effects.toast?.key === 'incomplete') toast.info(t.editor.screeningTooLong);
        else if (effects.toast?.key === 'held_for_original') toast.info(t.textLanguage.heldForOriginal);
        else if (effects.toast?.key === 'author_check') toast.info(t.editor.authorCheck.title);
        if (effects.biographyStatus === 'published') {
          await syncPublishedBiographyFields();
          toast.success(
            language === 'it'
              ? 'Pubblicata dopo lo screening automatico.'
              : language === 'fr'
                ? 'Publiée après filtrage automatique.'
                : language === 'de'
                  ? 'Nach automatischem Screening veröffentlicht.'
                  : 'Published after automatic screening.'
          );
        }
        if (effects.loadFlaggedPassages) await loadFlaggedPassagesFromReport();
        return;
      }

      const effects = applySubmitOutcome(outcome);
      setBiographyStatus(effects.biographyStatus);
      setAiScreeningResult(effects.aiScreeningResult);
      setBiography((prev) =>
        prev
          ? ({
              ...prev,
              status: effects.biographyStatus,
              ai_screening_status: (effects.toast?.key === 'author_check'
                ? null
                : effects.aiScreeningResult ?? prev.ai_screening_status) as Biography['ai_screening_status'],
              ...(effects.biographyStatus === 'published'
                ? { published_at: new Date().toISOString() }
                : {}),
            } as Biography)
          : prev
      );
      if (effects.toast?.key === 'text_changed') toast.error(t.editor.screeningTextChanged);
      else if (effects.toast?.key === 'incomplete') toast.info(t.editor.screeningTooLong);
      else if (effects.toast?.key === 'held_for_original') toast.info(t.textLanguage.heldForOriginal);
      else if (effects.toast?.key === 'author_check') toast.info(t.editor.authorCheck.title);
      if (effects.biographyStatus === 'published') {
        await syncPublishedBiographyFields();
      }
    },
    [
      t.editor.screeningTextChanged,
      t.editor.screeningTooLong,
      t.textLanguage.heldForOriginal,
      t.editor.authorCheck.title,
      language,
      loadFlaggedPassagesFromReport,
      syncPublishedBiographyFields,
    ]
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

  const dirtyRef = useRef(false);
  const applyingEchoDraftRef = useRef(false);
  const contentRef = useRef(content);
  const titleRef = useRef(title);
  const privacyRef = useRef(privacy);
  const biographyModeRef = useRef(biographyMode);
  const contentFreeflowRef = useRef(contentFreeflow);
  const slugRef = useRef(slug);
  const authorNameRef = useRef(authorName);
  const biographyTypeRef = useRef(biographyType);
  const biographyStatusRef = useRef(biographyStatus);

  useEffect(() => {
    contentRef.current = content;
  }, [content]);
  useEffect(() => {
    titleRef.current = title;
  }, [title]);
  useEffect(() => {
    privacyRef.current = privacy;
  }, [privacy]);
  useEffect(() => {
    biographyModeRef.current = biographyMode;
  }, [biographyMode]);
  useEffect(() => {
    contentFreeflowRef.current = contentFreeflow;
  }, [contentFreeflow]);

  useEffect(() => {
    slugRef.current = slug;
  }, [slug]);

  useEffect(() => {
    authorNameRef.current = authorName;
  }, [authorName]);

  useEffect(() => {
    biographyTypeRef.current = biographyType;
  }, [biographyType]);

  useEffect(() => {
    biographyStatusRef.current = biographyStatus;
  }, [biographyStatus]);

  useEffect(() => {
    if (!id || !biographyMode) return;
    try {
      localStorage.setItem(lastBiographyEditorModeStorageKey(id), biographyMode);
    } catch {
      /* ignore quota / private mode */
    }
  }, [id, biographyMode]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const userId = user?.id;
  useEffect(() => {
    if (!userId || !id) return;
    const load = async () => {
      const { data } = await supabase
        .from('biographies')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (data) {
        setBiography(data);
        const loadedType = (data.biography_type as 'autobiography' | 'memorial') || 'autobiography';
        setBiographyType(loadedType);
        setTitle(
          loadedType === 'memorial'
            ? (data.subject_name as string | null)?.trim() || data.title
            : data.title
        );
        setPrivacy((data.visibility as 'private' | 'link-only' | 'public') ?? 'private');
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
        setStatus(data.status || 'draft');
        setBiographyStatus(
          isBiographyPublicationStatus(data.status) ? data.status : 'draft'
        );
        setPdfDraftIteration(
          typeof data.pdf_draft_iteration === 'number' ? data.pdf_draft_iteration : null
        );
        setDraftAiFeedback(
          (data.draft_ai_feedback as {
            ready_for_publication?: boolean;
            red_flags?: Array<{ severity?: number }>;
          } | null) ?? null
        );
        setIsFrozen(data.is_frozen || false);
        setPausedForTime(pausedForDeadline(data));
        setShareToken(data.share_token || null);
        setEditorFontSize(data.editor_font_size || 15);
        setFinalVersion(data.final_version || '');
        setNarrativeOrder((data.narrative_order as string[]) || []);
        const loadedContent =
          data.content && typeof data.content === 'object'
            ? { ...getEmptyContent(), ...(data.content as BiographyContent) }
            : getEmptyContent();
        // In versione finale e bozza PDF il foglio e il testo finale sono la stessa cosa.
        const storedFlow =
          (isAuthorFinalTextStatus(data.status) && data.final_version?.trim()
            ? data.final_version
            : data.content_freeflow) || '';
        const sheet = composeSingleDocument(loadedContent, storedFlow, (key) => {
          return t.sectionTitles[key as keyof typeof t.sectionTitles] || key;
        });
        setContent(loadedContent);
        contentRef.current = loadedContent;
        setContentFreeflow(sheet);
        contentFreeflowRef.current = sheet;
        storiesRevRef.current = typeof data.stories_rev === 'number' ? data.stories_rev : 0;
        serverSheetRef.current = sheet;
        setBiographyMode('freeflow');
        setActiveSection('freeflow');
        if (sheet !== (data.content_freeflow || '') || (data.biography_mode || 'sections') !== 'freeflow') {
          dirtyRef.current = true;
          setSaveStatus('unsaved');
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

        let resolvedAuthorName = data.author_name ?? '';
        if (!resolvedAuthorName.trim() && user) {
          const fallback =
            (user.user_metadata?.name as string | undefined)?.trim() ||
            (user.email ?? '').split('@')[0].trim();
          if (fallback) {
            resolvedAuthorName = fallback;
            await supabase
              .from('biographies')
              .update({ author_name: resolvedAuthorName })
              .eq('id', id);
          }
        }
        setAuthorName(resolvedAuthorName);

        if (data.slug) {
          setSlug(data.slug);
        } else {
          const authorPart = resolvedAuthorName;
          const combined = [authorPart, data.title].filter(Boolean).join(' ');
          const autoSlug = combined
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .replace(/-{2,}/g, '-');
          if (autoSlug) {
            await supabase.from('biographies').update({ slug: autoSlug }).eq('id', id);
            setSlug(autoSlug);
          }
        }
        const loaded = data.content as BiographyContent | null;
        if (loaded && typeof loaded === 'object') {
          setContent({ ...getEmptyContent(), ...loaded });
        }
      }
      if (!data) setRemovedByStaff((await fetchAuthorModerationStatus(id))?.status === 'removed');
      setIsLoading(false);

      const completed = await getCompletedSections(id);
      setCompletedSections(completed);

      if (data) {
        const screening = data.ai_screening_status as string | null | undefined;
        if (screening === 'passed') setAiScreeningResult('passed');
        else if (screening === 'flagged') setAiScreeningResult('flagged');
        else if (screening === 'pending') setAiScreeningResult('pending');
        else if (screening === 'ai_error') setAiScreeningResult('ai_error');
        else if (screening === 'parse_error') setAiScreeningResult('parse_error');
        else setAiScreeningResult(null);

        if (data.status === 'locked_pending_screening') {
          screeningUiSourceRef.current = 'approve';
        } else if (data.status === 'under_review') {
          screeningUiSourceRef.current = 'submit';
        }

        if (data.status === 'draft') {
          const decision = await fetchAuthorModerationStatus(id);
          if (decision) {
            setRevisionPassages(decision.passages);
            setRevisionNote(decision.note);
          }
        } else if (data.status === 'under_review' && screening === 'flagged') {
          const { data: openReport } = await supabase
            .from('moderation_reports')
            .select('ai_analysis')
            .eq('biography_id', id)
            .in('status', ['unassigned', 'assigned'])
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          const raw = (openReport?.ai_analysis as { flagged_passages?: unknown } | null)?.flagged_passages;
          if (Array.isArray(raw) && raw.length > 0) {
            setRevisionPassages(
              raw.map((p: { section_key?: string; reason?: string }) => ({
                section_key: typeof p.section_key === 'string' ? p.section_key : 'unknown',
                ai_reason: typeof p.reason === 'string' ? p.reason : '',
              }))
            );
          }
        }
      }
    };
    load();
    // Solo quando cambiano persona o biografia: ricaricare coprirebbe il testo non salvato.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, id]);

  /**
   * Scrive il foglio solo se nel frattempo «Racconta» non l'ha cambiato da un altro
   * dispositivo; se l'ha cambiato, porta le novità nel testo aperto e riprova.
   */
  const writeSheet = useCallback(async (): Promise<string | null> => {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      dirtyRef.current = false;
      const isMemorial = biographyTypeRef.current === 'memorial';
      const savePayload = buildEditorSavePayload({
        fields: {
          title: titleRef.current,
          subject_name: isMemorial ? titleRef.current : undefined,
          author_name: authorNameRef.current,
          content: contentRef.current,
          content_freeflow: contentFreeflowRef.current,
        },
        isMemorial,
        visibility: privacyRef.current,
        biographyMode: biographyModeRef.current,
        isFinalText: isAuthorFinalTextStatus(biographyStatusRef.current),
      });
      const { data, error } = await supabase
        .from('biographies')
        .update(savePayload)
        .eq('id', id)
        .eq('stories_rev', storiesRevRef.current)
        .select('id');
      if (error) return error.message;
      if (data?.length) {
        serverSheetRef.current = String(savePayload.content_freeflow ?? '');
        if (typeof savePayload.final_version === 'string') setFinalVersion(savePayload.final_version);
        return null;
      }

      const latest = await fetchSheetState(id).catch(() => null);
      if (!latest || latest.rev === storiesRevRef.current) return 'not_saved';
      const merged = mergeSheets(serverSheetRef.current, contentFreeflowRef.current, latest.sheet);
      storiesRevRef.current = latest.rev;
      serverSheetRef.current = latest.sheet;
      contentFreeflowRef.current = merged;
      setContentFreeflow(merged);
    }
    return 'not_saved';
  }, [id]);

  /** Al ritorno sull'app porta nel testo aperto ciò che è stato scritto altrove, senza toccare il resto. */
  const catchUpWithServer = useCallback(async () => {
    if (!id || applyingEchoDraftRef.current) return;
    const latest = await fetchSheetState(id).catch(() => null);
    if (!latest?.sheet.trim() || latest.sheet === serverSheetRef.current) return;
    const merged = mergeSheets(serverSheetRef.current, contentFreeflowRef.current, latest.sheet);
    storiesRevRef.current = latest.rev;
    serverSheetRef.current = latest.sheet;
    if (merged === contentFreeflowRef.current) return;
    contentFreeflowRef.current = merged;
    setContentFreeflow(merged);
  }, [id]);

  const flushEditorSave = useCallback(async () => {
    if (!id || !dirtyRef.current) return;
    setSaveStatus('saving');
    const failure = await writeSheet();
    if (failure) {
      setSaveStatus('error');
      dirtyRef.current = true;
      throw new Error(failure);
    }
    setSaveStatus(dirtyRef.current ? 'unsaved' : 'saved');
  }, [id, writeSheet]);

  const save = useCallback(async () => {
    if (applyingEchoDraftRef.current) return;
    // L'esito è già nello stato mostrato in alto.
    await flushEditorSave().catch(() => {});
  }, [flushEditorSave]);

  // Salva 2 secondi dopo l'ultima modifica; l'intervallo di 10 secondi resta come rete di sicurezza.
  const saveScheduler = useMemo(
    () =>
      createSaveScheduler(() => {
        if (dirtyRef.current) void save();
      }),
    [save]
  );

  useEffect(() => {
    const interval = setInterval(() => {
      if (dirtyRef.current) {
        save();
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [save]);

  useEffect(() => {
    const flush = () => {
      saveScheduler.cancel();
      if (dirtyRef.current) {
        save();
      }
    };
    // Scheda in secondo piano, chiusa o ricaricata: si salva subito, finché la pagina è ancora viva.
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
      else void catchUpWithServer().then(flush);
    };
    window.addEventListener('beforeunload', flush);
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('beforeunload', flush);
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', handleVisibility);
      flush();
    };
  }, [save, saveScheduler, catchUpWithServer]);

  const markDirty = useCallback(() => {
    dirtyRef.current = true;
    setSaveStatus('unsaved');
    saveScheduler.schedule();
  }, [saveScheduler]);

  const generateSlugFromTitle = (text: string): string =>
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/-{2,}/g, '-');

  const handleTitleChange = useCallback(
    async (newTitle: string) => {
      setTitle(newTitle);
      markDirty();
      if (!slugRef.current) {
        const authorPart = authorNameRef.current;
        const combined = [authorPart, newTitle].filter(Boolean).join(' ');
        const newSlug = generateSlugFromTitle(combined);
        if (newSlug) {
          const { error } = await supabase
            .from('biographies')
            .update({ slug: newSlug })
            .eq('id', id);
          if (!error) {
            setSlug(newSlug);
          }
        }
      }
    },
    [id, markDirty]
  );

  const handleAuthorNameChange = useCallback(
    (newName: string) => {
      setAuthorName(newName);
      markDirty();
    },
    [markDirty]
  );

  const handlePrivacyChange = useCallback(
    (newPrivacy: 'private' | 'link-only' | 'public') => {
      if (newPrivacy === 'public' && !rightsStatementUri?.trim()) {
        setLicenseView('initial');
        setShareDialogOpen(true);
        return;
      }
      setPrivacy(newPrivacy);
      markDirty();
      const privacyLabels: Record<'private' | 'link-only' | 'public', string> = {
        private: t.dashboard.private,
        'link-only': t.dashboard.family,
        public: t.dashboard.public,
      };
      toast.success(`${t.biography.privacyLabel}: ${privacyLabels[newPrivacy]}`);
    },
    [markDirty, rightsStatementUri, t]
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

        const { error } = await supabase
          .from('biographies')
          .update(update)
          .eq('id', id);
        if (error) {
          toast.error(error.message || t.toast.error);
          return;
        }
        setRightsStatementUri(licenseUri);
        if (!isUpgrade) {
          setPrivacy('public');
          toast.success(`${t.biography.privacyLabel}: ${t.dashboard.public}`);
        } else {
          toast.success(t.rightsChoice.optionBySaTitle);
        }
        setLicenseView(null);
      } finally {
        setLicenseBusy(false);
      }
    },
    [id, licenseView, rightsStatementUri, t]
  );

  const handleModeChange = useCallback(
    (mode: 'sections' | 'freeflow') => {
      setBiographyMode(mode);
      markDirty();
    },
    [markDirty]
  );

  const handleModeChangeRequest = useCallback(
    (mode: 'sections' | 'freeflow') => {
      if (mode === biographyMode) return;
      const hasContent = biographyMode === 'freeflow'
        ? (contentFreeflowRef.current?.trim().length ?? 0) > 0
        : Object.values(contentRef.current).some((s: any) => s?.text?.trim().length > 0);
      if (!hasContent) {
        setBiographyMode(mode);
        markDirty();
        return;
      }
      setPendingModeSwitch(mode);
    },
    [biographyMode, markDirty]
  );

  const handleModeSwitchConfirm = useCallback(async () => {
    if (!pendingModeSwitch || !id || !session?.access_token) return;
    const targetMode = pendingModeSwitch;

    const res = await fetch('/api/biography/convert-mode', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ biographyId: id, toMode: targetMode }),
    });

    if (!res.ok) {
      toast.error(t.echo.errorGeneric);
      return;
    }

    setBiographyMode(targetMode);
    biographyModeRef.current = targetMode;
    setPendingModeSwitch(null);
    toast.success(t.echo.pathChanged);

    const { data: bio } = await supabase
      .from('biographies')
      .select('content, content_freeflow, biography_mode')
      .eq('id', id)
      .maybeSingle();
    if (bio) {
      if (targetMode === 'freeflow') {
        setContentFreeflow((bio as { content_freeflow?: string }).content_freeflow ?? '');
      } else {
        setContent((bio as { content?: BiographyContent }).content ?? getEmptyContent());
      }
    }
  }, [pendingModeSwitch, id, session, t.echo.errorGeneric, t.echo.pathChanged]);

  const handleFreeflowChange = useCallback(
    (value: string) => {
      setContentFreeflow(value);
      markDirty();
    },
    [markDirty]
  );

  const handleAddChapter = useCallback(() => {
    setContentFreeflow((prev) => appendChapter(prev, t.editor.newChapterTitle));
    markDirty();
  }, [markDirty, t.editor.newChapterTitle]);

  const handleSelectChapter = useCallback((index: number) => {
    const root = document.querySelector('[data-tour-id="edit-section-btn"]');
    const heading = root?.querySelectorAll('h1')[index];
    heading?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleTextChange = useCallback(
    (text: string) => {
      setContent((prev) => ({
        ...prev,
        [activeSection]: { ...getSectionData(prev, activeSection), text },
      }));
      markDirty();
    },
    [activeSection, markDirty]
  );

  const handleTodoChange = useCallback(
    (todo: boolean) => {
      setContent((prev) => ({
        ...prev,
        [activeSection]: { ...getSectionData(prev, activeSection), todo },
      }));
      markDirty();
    },
    [activeSection, markDirty]
  );

  const handleAudioTranscriptChange = useCallback(
    (audioTranscript: string) => {
      setContent((prev) => ({
        ...prev,
        [activeSection]: {
          ...getSectionData(prev, activeSection),
          audioTranscript,
        },
      }));
      markDirty();
    },
    [activeSection, markDirty]
  );

  const handleSectionChange = useCallback((key: string) => {
    setActiveSection(key);
    setShowMobileSidebar(false);
    setAiState(INITIAL_AI_STATE);
    setTimeout(() => {
      editorContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  }, []);

  const handleExportPDF = useCallback(() => {
    if (!biography) return;
    setShowExportDialog(true);
  }, [biography]);

  const handleMarkComplete = useCallback(async () => {
    const markPayload = buildMarkCompletePayload(status, new Date().toISOString());
    const newStatus = markPayload.status;
    try {
      const { error } = await supabase
        .from('biographies')
        .update(markPayload)
        .eq('id', id);

      if (!error) {
        setStatus(newStatus);
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  }, [id, status]);

  const handleMarkSectionComplete = useCallback(async () => {
    if (!user?.id) return;

    const isCurrentlyCompleted = completedSections.includes(activeSection);

    try {
      if (isCurrentlyCompleted) {
        await markSectionIncomplete(id, activeSection);
        const nextCompleted = completedSections.filter((key) => key !== activeSection);
        setCompletedSections(nextCompleted);
        if (status === 'sections_complete' && !BIOGRAPHY_SECTIONS.every((s) => nextCompleted.includes(s.key))) {
          const { error } = await supabase
            .from('biographies')
            .update(REOPEN_SECTION_PAYLOAD)
            .eq('id', id);
          if (!error) setStatus('draft');
        }
      } else {
        await markSectionComplete(user.id, id, activeSection);
        setCompletedSections((prev) => [...prev, activeSection]);
      }
    } catch (err) {
      console.error('Error marking section complete:', err);
    }
  }, [user, id, activeSection, completedSections, status]);

  const handleMarkSectionCompleteByKey = useCallback(
    async (sectionKey: string) => {
      if (!user?.id || completedSections.includes(sectionKey)) return;
      try {
        await markSectionComplete(user.id, id, sectionKey);
        setCompletedSections((prev) => [...prev, sectionKey]);
      } catch (err) {
        console.error('Error marking section complete:', err);
      }
    },
    [user, id, completedSections]
  );

  const handleMarkSectionIncomplete = useCallback(
    async (sectionKey: string) => {
      if (!completedSections.includes(sectionKey)) return;
      try {
        await markSectionIncomplete(id, sectionKey);
        const nextCompleted = completedSections.filter((key) => key !== sectionKey);
        setCompletedSections(nextCompleted);
        if (status === 'sections_complete' && !BIOGRAPHY_SECTIONS.every((s) => nextCompleted.includes(s.key))) {
          const { error } = await supabase
            .from('biographies')
            .update(REOPEN_SECTION_PAYLOAD)
            .eq('id', id);
          if (!error) setStatus('draft');
        }
        setActiveSection(sectionKey);
      } catch (err) {
        console.error('Error marking section incomplete:', err);
      }
    },
    [id, completedSections, status]
  );

  const handleEchoSectionCompletion = useCallback(
    async (sectionKey: string, completed: boolean) => {
      if (!user?.id) return;
      try {
        if (completed) {
          if (completedSections.includes(sectionKey)) return;
          await markSectionComplete(user.id, id, sectionKey);
          setCompletedSections((prev) => [...prev, sectionKey]);
        } else {
          if (!completedSections.includes(sectionKey)) return;
          await markSectionIncomplete(id, sectionKey);
          const nextCompleted = completedSections.filter((key) => key !== sectionKey);
          setCompletedSections(nextCompleted);
          if (status === 'sections_complete' && !BIOGRAPHY_SECTIONS.every((s) => nextCompleted.includes(s.key))) {
            const { error } = await supabase
              .from('biographies')
              .update(REOPEN_SECTION_PAYLOAD)
              .eq('id', id);
            if (!error) setStatus('draft');
          }
        }
      } catch (err) {
        console.error('Error updating section completion from Echo:', err);
      }
    },
    [user, id, completedSections, status]
  );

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
    const onSheet = biographyModeRef.current === 'freeflow';
    const section = BIOGRAPHY_SECTIONS.find((s) => s.key === activeSection);
    const sectionTitle = onSheet
      ? titleRef.current.trim() || t.biography.untitled
      : section?.title;
    if (!sectionTitle) return;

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
  }, [id, activeSection, session, language, recordLanguageTag, translationOf, t]);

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

  const handleCoachDraftApplied = useCallback(
    async (sectionKey: string, change?: { text: string }) => {
      applyingEchoDraftRef.current = true;
      try {
        if (sectionKey === 'freeflow') {
          const previousSheet = contentFreeflowRef.current;
          const { data } = await supabase
            .from('biographies')
            .select('content_freeflow')
            .eq('id', id)
            .maybeSingle();
          if (data?.content_freeflow !== undefined) {
            const nextSheet = data.content_freeflow ?? '';
            if (nextSheet !== previousSheet) setUndoSheet(previousSheet);
            setContentFreeflow(nextSheet);
            contentFreeflowRef.current = nextSheet;
            serverSheetRef.current = nextSheet;
          }
          if (change?.text) {
            setEchoChangeHighlight({ id: Date.now(), text: change.text });
          }
          dirtyRef.current = false;
          setSaveStatus('saved');
          return;
        }

        const { data } = await supabase.from('biographies').select('content').eq('id', id).maybeSingle();
        if (data?.content) {
          const nextContent = data.content as BiographyContent;
          setContent(nextContent);
          contentRef.current = nextContent;
        }
        dirtyRef.current = false;
        setSaveStatus('saved');
        setActiveSection(sectionKey);
      } finally {
        applyingEchoDraftRef.current = false;
      }
    },
    [id]
  );

  const handleUndoLastChange = useCallback(() => {
    if (undoSheet == null) return;
    setContentFreeflow(undoSheet);
    contentFreeflowRef.current = undoSheet;
    setUndoSheet(null);
    setEchoChangeHighlight(null);
    markDirty();
    void save();
  }, [undoSheet, markDirty, save]);

  const handleDraftApplying = useCallback(() => {
    applyingEchoDraftRef.current = true;
  }, []);

  const handleDraftApplyFinished = useCallback(() => {
    applyingEchoDraftRef.current = false;
  }, []);

  const handleOpenEditorForDraft = useCallback((sectionKey: string) => {
    if (sectionKey === 'freeflow') {
      document.getElementById('echo-freeflow-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setActiveSection(sectionKey);
  }, []);


  const sectionsForReview = BIOGRAPHY_SECTIONS.map(section => ({
    key: section.key,
    title: t.sectionTitles[section.key as keyof typeof t.sectionTitles] || section.title,
    content: getSectionData(content, section.key).text,
  })).filter(s => s.content.trim().length > 50);

  const handleApplyStructure = useCallback(async (sectionOrder: string[], structureType: string, rationale: string) => {
    const combinedText = storedToArchiveMarkdown(
      sectionOrder
        .map((key) => {
          const sectionData = getSectionData(contentRef.current, key);
          const sectionInfo = BIOGRAPHY_SECTIONS.find((s) => s.key === key);
          const sectionTitle =
            t.sectionTitles[key as keyof typeof t.sectionTitles] || sectionInfo?.title || '';

          if (!sectionData.text.trim()) return '';

          return `## ${sectionTitle}\n\n${storedToArchiveMarkdown(sectionData.text)}`;
        })
        .filter((text) => text.length > 0)
        .join('\n\n')
    );

    const { error } = await supabase
      .from('biographies')
      .update(buildFinalVersionPayload(combinedText, sectionOrder))
      .eq('id', id);
    if (error) {
      console.error('Error saving final version:', error.message);
      toast.error(t.toast.requestFailed);
      return;
    }
    setNarrativeOrder(sectionOrder);
    setFinalVersion(combinedText);
    contentFreeflowRef.current = combinedText;
    serverSheetRef.current = combinedText;
    setContentFreeflow(combinedText);
    setBiographyStatus('final_version');
  }, [id, t]);

  /** Fuori dagli stati di lavoro il testo è in sola lettura: lo si dice invece di lasciar fallire il salvataggio. */
  const notifyTextLocked = useCallback(() => {
    toast.info(t.editor.textLockedForStatus);
  }, [t]);

  /** Perché la biografia non si può mandare avanti: pausa dei sei mesi o blocco dello staff. */
  const frozenNotice = pausedForTime ? t.completion.pausedNotice : t.admin.frozenBannerMessage;

  /**
   * Da `published` a `draft` per scrivere un nuovo capitolo: lo stato lo scrive il server
   * (POST /api/biography/reopen), che controlla anche i 365 giorni fra un capitolo e l'altro.
   */
  const handleReopenForNewChapter = useCallback(async () => {
    if (!id) return;
    setReopenLoading(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const res = await fetch('/api/biography/reopen', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ biographyId: id }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        toast.error(body.error === 'chapter_cooldown_active' ? t.editor.reopenCooldownToast : t.toast.requestFailed);
        return;
      }
      setBiographyStatus('draft');
      setStatus('draft');
      setBiography((prev) => (prev ? { ...prev, status: 'draft' } : prev));
      setShowReopenDialog(false);
      toast.success(t.editor.reopenDone);
    } catch (err) {
      console.error('Error reopening biography:', err);
      toast.error(t.toast.requestFailed);
    } finally {
      setReopenLoading(false);
    }
  }, [id, t]);

  const handleRevertToDraft = useCallback(async () => {
    try {
      await flushEditorSave();
      const { error } = await supabase
        .from('biographies')
        .update({ status: 'draft' })
        .eq('id', id);
      if (error) throw new Error(error.message);
      setBiographyStatus('draft');
    } catch (err) {
      console.error('Error reverting to draft:', err);
      toast.error(t.toast.requestFailed);
    }
  }, [id, t, flushEditorSave]);

  /** Dalla bozza PDF alla scrittura: questo stato lo cambia solo il server. */
  const handleCancelPdfDraft = useCallback(async () => {
    setPublicationActionLoading('cancel');
    setPublicationActionError(null);
    try {
      await flushEditorSave();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const res = await fetch('/api/publication/cancel-pdf-draft', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ biographyId: id }),
      });
      if (!res.ok) throw new Error(`cancel_pdf_draft_${res.status}`);
      setBiographyStatus('draft');
      setStatus('draft');
      setPdfDraftIteration(null);
      setDraftAiFeedback(null);
      setBiography((prev) => (prev ? { ...prev, status: 'draft', pdf_draft_iteration: null } : prev));
      setShowReviewPublicationDialog(false);
      toast.success(t.editor.reviewPublication.backToWritingDone);
    } catch (err) {
      console.error('Error leaving the PDF draft:', err);
      toast.error(t.toast.requestFailed);
    } finally {
      setPublicationActionLoading(null);
    }
  }, [id, t, flushEditorSave]);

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
      await flushEditorSave();
      const readiness = await checkBiographyPdfReadiness(id, true);
      const issues = readiness.issues.filter((issue) => !(isRetry && issue === 'unsupported-script'));
      if (!readiness.ok && issues.length) {
        fail(
          issues
            .map((issue) =>
              issue === 'unsupported-script'
                ? t.umId.unsupportedScript
                : getPdfReadinessMessage(issue, coverPhotoWarning)
            )
            .join(' ')
        );
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/review/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ biographyId: id }),
      });
      const apiResult = (await res.json().catch(() => ({}))) as { error?: string; jobId?: string };
      if (res.status !== 202 || typeof apiResult.jobId !== 'string') {
        fail(
          apiResult.error === 'original_not_published'
            ? t.textLanguage.originalNotPublished
            : apiResult.error === 'translation_identical_to_original'
              ? t.textLanguage.translationIdentical
              : apiResult.error === 'missing_cover'
                ? coverPhotoWarning
                : apiResult.error === 'frozen'
                  ? frozenNotice
                  : res.status === 429
                  ? t.toast.tooManyRequests
                  : t.toast.requestFailed
        );
        // Il server può averla già presa in carico prima dell'errore: vale lo stato scritto lì.
        const { data: current } = await supabase
          .from('biographies')
          .select('status, ai_screening_status')
          .eq('id', id)
          .maybeSingle();
        if (current && isBiographyPublicationStatus(current.status) && current.status !== previousStatus) {
          setBiographyStatus(current.status);
          setAiScreeningResult(current.ai_screening_status === 'ai_error' ? 'ai_error' : null);
          setShowSubmitForReviewDialog(false);
        }
        return;
      }
      setBiographyStatus('under_review');
      setShowSubmitForReviewDialog(false);
      setRevisionPassages([]);
      setRevisionNote(null);
      setRevisionBannerDismissed(false);
      setAiScreeningResult('pending');
      screeningUiSourceRef.current = 'submit';
      watchScreeningJob();
    } catch (err) {
      console.error('Error submitting for review:', err);
      fail(t.toast.requestFailed);
    } finally {
      setIsSubmittingForReview(false);
    }
  }, [id, user, t, biographyStatus, watchScreeningJob, coverPhotoWarning, frozenNotice, flushEditorSave]);

  const handleOpenSubmitDialog = useCallback(async () => {
    setSubmitPreflightError(null);
    setIsPreflightChecking(true);
    try {
      const preflight = await checkPdfPreflight(id);
      if (!preflight.ready) {
        setSubmitPreflightError(
          coverPhotoWarning ?? 'A cover photo is required before submission.'
        );
        return;
      }
      setSubmitReadinessError(null);
      setShowReviewPublicationDialog(false);
      setShowSubmitForReviewDialog(true);
    } finally {
      setIsPreflightChecking(false);
    }
  }, [id, coverPhotoWarning]);

  const handlePrepareFreeflowFinal = useCallback(async () => {
    if (!storedToArchiveMarkdown(contentFreeflowRef.current)) return;
    setPublicationActionLoading('prepare');
    setPublicationActionError(null);
    try {
      await catchUpWithServer();
      await flushEditorSave();
      const text = storedToArchiveMarkdown(contentFreeflowRef.current);
      const { data: saved, error } = await supabase
        .from('biographies')
        .update(buildFinalVersionPayload(text))
        .eq('id', id)
        .eq('stories_rev', storiesRevRef.current)
        .select('id');

      if (error || !saved?.length) {
        setPublicationActionError(t.toast.requestFailed);
        toast.error(t.toast.requestFailed);
        return;
      }

      setFinalVersion(text);
      serverSheetRef.current = text;
      setBiographyStatus('final_version');
      setBiography((prev) =>
        prev ? { ...prev, final_version: text, status: 'final_version' } : prev
      );
      toast.success(
        language === 'it'
          ? 'Testo finale preparato. Puoi avviare la revisione PDF.'
          : language === 'fr'
            ? 'Texte final préparé. Vous pouvez démarrer la révision PDF.'
            : language === 'de'
              ? 'Endtext vorbereitet. Sie können die PDF-Prüfung starten.'
              : 'Final text prepared. You can start PDF review.'
      );
    } catch (e) {
      console.error(e);
      setPublicationActionError(t.toast.requestFailed);
      toast.error(t.toast.requestFailed);
    } finally {
      setPublicationActionLoading(null);
    }
  }, [id, t.toast.requestFailed, language, catchUpWithServer, flushEditorSave]);

  const handleStartPdfDraft = useCallback(async () => {
    if (!user) return;
    setPublicationActionLoading('start');
    setPublicationActionError(null);
    try {
      await flushEditorSave();
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/publication/start-pdf-draft', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ biographyId: id }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          typeof payload?.message === 'string'
            ? payload.message
            : payload?.error === 'missing_cover'
              ? coverPhotoWarning
              : t.toast.requestFailed;
        setPublicationActionError(msg);
        toast.error(msg);
        return;
      }
      setBiographyStatus('pdf_draft');
      setPdfDraftIteration(null);
      setDraftAiFeedback(null);
      setBiography((prev) =>
        prev
          ? {
              ...prev,
              status: 'pdf_draft',
              pdf_draft_started_at: payload.pdf_draft_started_at ?? prev.pdf_draft_started_at,
              pdf_draft_iteration: null,
              draft_ai_feedback: null,
            }
          : prev
      );
      setShowReviewPublicationDialog(false);
      setShowExportDialog(true);
      toast.success(
        language === 'it'
          ? 'Revisione PDF avviata.'
          : language === 'fr'
            ? 'Révision PDF démarrée.'
            : language === 'de'
              ? 'PDF-Prüfung gestartet.'
              : 'PDF review started.'
      );
    } catch (e) {
      console.error(e);
      setPublicationActionError(t.toast.requestFailed);
      toast.error(t.toast.requestFailed);
    } finally {
      setPublicationActionLoading(null);
    }
  }, [user, id, coverPhotoWarning, t.toast.requestFailed, language, flushEditorSave]);

  const handleApproveFinalPdf = useCallback(async () => {
    if (!user?.id) return;
    setPublicationActionLoading('approve');
    setPublicationActionError(null);
    setSubmitReadinessError(null);
    try {
      await flushEditorSave();
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/publication/approve-final-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ biographyId: id }),
      });
      const apiResult = await res.json().catch(() => ({}));
      if (!res.ok) {
        const messages: Record<string, string | null> = {
          original_not_published: t.textLanguage.originalNotPublished,
          translation_identical_to_original: t.textLanguage.translationIdentical,
          drafts_required: t.editor.reviewPublication.approveDisabledHint,
          missing_cover: coverPhotoWarning,
          photo_unavailable: t.exportDialog.photoUnavailable,
          book_parts_unavailable: t.exportDialog.bookPartsUnavailable,
          final_pdf_failed: t.editor.reviewPublication.finalPdfFailed,
          text_changed: t.editor.reviewPublication.textChanged,
          frozen: frozenNotice,
        };
        const msg =
          messages[String(apiResult?.error)] ??
          (typeof apiResult?.message === 'string' ? apiResult.message : t.toast.requestFailed);
        setPublicationActionError(msg);
        toast.error(msg);
        return;
      }
      if (res.status !== 202 || typeof (apiResult as { jobId?: string }).jobId !== 'string') {
        setPublicationActionError(t.toast.requestFailed);
        toast.error(t.toast.requestFailed);
        return;
      }

      setRevisionPassages([]);
      setRevisionNote(null);
      setRevisionBannerDismissed(false);
      setBiographyStatus('locked_pending_screening');
      setAiScreeningResult('pending');
      setPdfDraftIteration(null);
      setDraftAiFeedback(null);
      screeningUiSourceRef.current = 'approve';
      setBiography((prev) =>
        prev
          ? ({
              ...prev,
              status: 'locked_pending_screening',
              ai_screening_status: 'pending',
              pdf_draft_iteration: null,
              draft_ai_feedback: null,
            } as Biography)
          : prev
      );
      watchScreeningJob();
    } catch (err) {
      console.error(err);
      toast.error(t.toast.requestFailed);
    } finally {
      setPublicationActionLoading(null);
    }
  }, [
    user,
    id,
    t,
    coverPhotoWarning,
    frozenNotice,
    watchScreeningJob, flushEditorSave]);

  const handleTextLanguageChange = useCallback(async (tag: string) => {
    const identity = textLanguageIdentity(tag);
    if (!identity || !canAuthorWriteText(biographyStatus, isFrozen)) return;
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
  }, [biographyStatus, id, isFrozen, t.toast.requestFailed]);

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

  const handleApproveText = useCallback(async () => {
    if (!user?.id || !textPublishConfirmed) return;
    setPublicationActionLoading('approve');
    setPublicationActionError(null);
    try {
      await flushEditorSave();
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/publication/approve-text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ biographyId: id, confirmed: true }),
      });
      const apiResult = await res.json().catch(() => ({}));
      if (!res.ok || res.status !== 202 || typeof (apiResult as { jobId?: string }).jobId !== 'string') {
        const errCode = (apiResult as { error?: string }).error;
        const msg =
          errCode === 'original_not_published'
            ? t.textLanguage.originalNotPublished
            : errCode === 'translation_identical_to_original'
              ? t.textLanguage.translationIdentical
              : t.toast.requestFailed;
        toast.error(msg);
        return;
      }
      setBiographyStatus('locked_pending_screening');
      setAiScreeningResult('pending');
      screeningUiSourceRef.current = 'approve';
      setBiography((prev) =>
        prev ? ({ ...prev, status: 'locked_pending_screening', ai_screening_status: 'pending' } as Biography) : prev
      );
      watchScreeningJob();
    } catch (err) {
      console.error(err);
      toast.error(t.toast.requestFailed);
    } finally {
      setPublicationActionLoading(null);
    }
  }, [
    id,
    t.toast.requestFailed,
    t.textLanguage.originalNotPublished,
    t.textLanguage.translationIdentical,
    textPublishConfirmed,
    user,
    watchScreeningJob,
    flushEditorSave,
  ]);

  const effectivelyLocked = isFrozen || biographyStatus === 'locked_pending_screening';

  /**
   * Il testo si scrive solo negli stati di lavoro (elenco chiuso, lo stesso del database:
   * lib/publication-state.ts). Fuori elenco, anche in revisione o in attesa di screening,
   * l'editor è in sola lettura: il database rifiuterebbe comunque la scrittura.
   */
  const statusLocksText = !canAuthorWriteText(biographyStatus, false);

  useEffect(() => {
    if (!translationOf || !originalMeta || !editionExtrasReady) return;
    if (isFrozen || statusLocksText) return;
    if (editionNoticeShownForIdRef.current === id) return;
    editionNoticeShownForIdRef.current = id;
    setShowEditionNoticeDialog(true);
  }, [
    translationOf,
    originalMeta,
    editionExtrasReady,
    isFrozen,
    statusLocksText,
    id,
  ]);

  /** Passaggi da correggere chiesti dal revisore: modifica limitata alle sezioni indicate (stato draft). */
  const isRevisionMode =
    (revisionPassages.length > 0 || !!revisionNote) && !revisionBannerDismissed && biographyStatus === 'draft';

  const editableSectionKeys = new Set(revisionPassages.map((p) => p.section_key));
  const isActiveSectionRevisionLocked = isRevisionMode && !editableSectionKeys.has(activeSection);
  // Il foglio unico contiene tutti i passaggi: bloccarlo impedirebbe la correzione richiesta.
  const isSectionOrFreeflowRevisionLocked =
    biographyMode === 'freeflow' ? false : isActiveSectionRevisionLocked;

  /** Blocco completo dell'editor per lo stato della scheda. */
  const reviewQueueLocksEditor = statusLocksText;
  /** Serve almeno una bozza PDF; il controllo finale (preprint) è facoltativo e non blocca. */
  const canApproveFinalPdfFromDraftFeedback = (pdfDraftIteration ?? 0) >= 1;

  /** Il testo finale: quello aperto se si può ancora scrivere, altrimenti quello approvato. */
  const finalText = statusLocksText ? finalVersion || contentFreeflow : contentFreeflow;

  const showFinalVersionEditorLayout =
    biographyStatus === 'final_version' ||
    biographyStatus === 'published' ||
    biographyStatus === 'pdf_draft' ||
    biographyStatus === 'locked_pending_screening' ||
    (biographyStatus === 'under_review' && (finalVersion?.trim().length ?? 0) >= 50);

  if (authLoading || !user || isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-[#ECE9E4] dark:bg-[#1F2121]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!biography) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-[#ECE9E4] dark:bg-[#1F2121] gap-4">
        {removedByStaff && <ReportDeadlineBanner biographyId={id} status="removed" language={language} />}
        {!removedByStaff && <p className="text-muted-foreground">{t.biography.notFound}</p>}
        <Button variant="outline" onClick={() => router.push('/dashboard')}>
          {t.biography.returnToDashboard}
        </Button>
      </div>
    );
  }


  const showEchoBubble = false;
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
      sectionKey={activeSection}
      biographyMode={biographyMode}
      showBubble={showEchoBubble}
      onDraftApplied={handleCoachDraftApplied}
      onDraftApplying={handleDraftApplying}
      onDraftApplyFinished={handleDraftApplyFinished}
      onFlushEditorSave={flushEditorSave}
      onOpenEditor={handleOpenEditorForDraft}
      onSectionCompletionChanged={handleEchoSectionCompletion}
    >
    <div className="h-full flex flex-col bg-[#ECE9E4] dark:bg-[#1F2121] overflow-hidden">
      <ReportDeadlineBanner
        biographyId={id}
        status={biographyStatus}
        language={language}
        onBeforeResubmit={flushEditorSave}
        onResubmitted={() => {
          setFinalVersion(contentFreeflowRef.current);
          setBiographyStatus('revision_pending_review');
        }}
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
          onOpenBookStructure={() =>
            statusLocksText
              ? notifyTextLocked()
              : setShowBookStructurePanel(true)
          }
          onOpenPhotoCaptions={() =>
            statusLocksText ? notifyTextLocked() : setShowPhotosPanel(true)
          }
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

      {aiScreeningResult === 'passed' && biographyStatus === 'published' && (
        <div className="shrink-0 notice-bar tone-success px-4 py-3">
          <div className="max-w-5xl mx-auto flex items-start gap-3">
            <Sparkles className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm">
                {language === 'it' ? 'Il testo ha superato la revisione automatica.' :
                 language === 'fr' ? 'Le texte a passé la révision automatique.' :
                 language === 'de' ? 'Der Text hat die automatische Prüfung bestanden.' :
                 'Your text passed the automatic screening.'}
              </p>
              <p className="text-xs mt-1">
                {language === 'it' ? 'Ora puoi generare la bozza PDF dalla finestra di esportazione.' :
                 language === 'fr' ? 'Vous pouvez maintenant générer le brouillon PDF depuis la fenêtre d\'exportation.' :
                 language === 'de' ? 'Sie können jetzt den PDF-Entwurf im Export-Dialog erstellen.' :
                 'You can now generate the PDF draft from the export dialog.'}
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="shrink-0 h-8 text-xs"
              onClick={() => setShowExportDialog(true)}
            >
              {language === 'it' ? 'Genera PDF' :
               language === 'fr' ? 'Générer le PDF' :
               language === 'de' ? 'PDF erstellen' :
               'Generate PDF'}
            </Button>
          </div>
        </div>
      )}

      {aiScreeningResult === 'flagged' &&
        (biographyStatus === 'under_review' || biographyStatus === 'locked_pending_screening') && (
        <div className="shrink-0 notice-bar tone-warning px-4 py-3">
          <div className="max-w-5xl mx-auto flex items-start gap-3">
            <TriangleAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm">
                {language === 'it' ? 'Alcuni passaggi richiedono revisione umana.' :
                 language === 'fr' ? 'Certains passages nécessitent une révision humaine.' :
                 language === 'de' ? 'Einige Passagen erfordern eine manuelle Prüfung.' :
                 'Some passages require human review before proceeding.'}
              </p>
              <p className="text-xs mt-1">
                {language === 'it' ? 'Riceverai una notifica quando la revisione sarà completata.' :
                 language === 'fr' ? 'Vous serez notifié lorsque la révision sera terminée.' :
                 language === 'de' ? 'Sie werden benachrichtigt, wenn die Überprüfung abgeschlossen ist.' :
                 'You will be notified when the review is complete.'}
              </p>
            </div>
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
                    {aiScreeningResult === 'parse_error'
                      ? language === 'it'
                        ? 'La risposta dell’analisi automatica non è stata letta correttamente. È stata avviata una revisione umana.'
                        : language === 'fr'
                          ? 'La réponse de l’analyse automatique n’a pas pu être lue. Une révision humaine a été demandée.'
                          : language === 'de'
                            ? 'Die automatische Analyse konnte nicht ausgewertet werden. Eine manuelle Prüfung wurde eingeleitet.'
                            : 'Automatic screening returned an unreadable response. Your biography was sent for human review.'
                      : language === 'it'
                        ? 'L’analisi automatica non è riuscita (servizio temporaneamente non disponibile). È stata avviata una revisione umana.'
                        : language === 'fr'
                          ? 'L’analyse automatique a échoué (service temporairement indisponible). Une révision humaine a été demandée.'
                          : language === 'de'
                            ? 'Die automatische Analyse ist fehlgeschlagen (Dienst vorübergehend nicht verfügbar). Eine manuelle Prüfung wurde eingeleitet.'
                            : 'Automatic screening could not complete (service issue). Your biography was sent for human review.'}
                  </p>
                  <p className="text-xs mt-1">
                    {language === 'it'
                      ? 'Puoi riprovare l’analisi automatica tra qualche minuto, oppure attendere il moderatore.'
                      : language === 'fr'
                        ? 'Vous pouvez réessayer dans quelques minutes ou attendre le modérateur.'
                        : language === 'de'
                          ? 'Sie können es in einigen Minuten erneut versuchen oder auf die Moderation warten.'
                          : 'You can retry automatic screening in a few minutes, or wait for a moderator.'}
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
                {isSubmittingForReview ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : language === 'it' ? (
                  'Riprova analisi'
                ) : language === 'fr' ? (
                  'Réessayer'
                ) : language === 'de' ? (
                  'Erneut versuchen'
                ) : (
                  'Retry screening'
                )}
              </Button>
            </div>
          </div>
        )}

      <AuthorCheckNotice
        biographyId={id}
        active={!statusLocksText && !isFrozen}
        onBeforeAsk={flushEditorSave}
        onResend={() => void handleOpenSubmitDialog()}
        onAsked={() => {
          setBiographyStatus('under_review');
          setAiScreeningResult('flagged');
        }}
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
            content={content}
            activeSection={activeSection}
            onSectionChange={handleSectionChange}
            globalNotesCount={globalNotesCount}
            globalTodosCount={globalTodosCount}
            onToggleNotesPanel={() => setShowGlobalNotesPanel(!showGlobalNotesPanel)}
            onTogglePhotosPanel={() => (statusLocksText ? notifyTextLocked() : setShowPhotosPanel(!showPhotosPanel))}
            onToggleBookStructurePanel={() =>
              statusLocksText ? notifyTextLocked() : setShowBookStructurePanel(!showBookStructurePanel)
            }
            onTogglePermanencePanel={() => (statusLocksText ? notifyTextLocked() : setShowPermanencePanel((v) => !v))}
            onToggleImportText={() => (statusLocksText ? notifyTextLocked() : setShowImportDialog((v) => !v))}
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
            completedSections={completedSections}
            onMarkSectionComplete={
              isFrozen || reviewQueueLocksEditor ? undefined : handleMarkSectionCompleteByKey
            }
            onMarkSectionIncomplete={
              isFrozen || reviewQueueLocksEditor ? undefined : handleMarkSectionIncomplete
            }
            biographyMode={biographyMode}
            contentFreeflow={contentFreeflow}
            chapters={listChapterAnchors(contentFreeflow)}
            onSelectChapter={handleSelectChapter}
            onAddChapter={statusLocksText ? notifyTextLocked : handleAddChapter}
            onModeChange={statusLocksText ? notifyTextLocked : handleModeChange}
            onModeChangeRequest={statusLocksText ? notifyTextLocked : handleModeChangeRequest}
            onFreeflowChange={handleFreeflowChange}
            biographyId={id}
            userId={user.id}
            lockedSectionKeys={
              isRevisionMode && !showFinalVersionEditorLayout ? editableSectionKeys : undefined
            }
            title={title}
            onTitleChange={statusLocksText ? notifyTextLocked : handleTitleChange}
            authorName={authorName}
            onAuthorNameChange={statusLocksText ? notifyTextLocked : handleAuthorNameChange}
            biographyType={biographyType}
            isFrozen={isFrozen}
            saveStatus={saveStatus}
            privacy={privacy}
            onPrivacyChange={handlePrivacyChange}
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
            <div ref={editorContainerRef} data-tour-id="editor-main" className="flex-1 min-h-0 flex flex-col overflow-hidden">
              {showFinalVersionEditorLayout ? (
                <FinalVersionEditor
                  content={finalText}
                  onContentChange={handleFreeflowChange}
                  biographyId={id}
                  isLocked={effectivelyLocked || statusLocksText}
                  onPublish={
                    biographyStatus === 'final_version'
                      ? handleStartPdfDraft
                      : () => setShowReviewPublicationDialog(true)
                  }
                  primaryButtonLabel={
                    biographyStatus === 'final_version' ? t.editor.publicationStartPdfButton : undefined
                  }
                  primaryActionPending={publicationActionLoading === 'start'}
                  hidePrimaryActions={
                    biographyStatus === 'pdf_draft' || biographyStatus === 'locked_pending_screening'
                  }
                  editorFontSize={editorFontSize}
                  onRevertToDraft={biographyStatus === 'final_version' ? handleRevertToDraft : undefined}
                  aiEnabled={aiToolsOnThisSheet}
                  aiUsageRefresh={aiUsageRefresh}
                />
                    ) : (
                <GuidedSectionWorkspace
                  biographyId={id}
                  activeSection="freeflow"
                  documentMode
                  textLanguageTag={recordLanguageTag}
                  showEcho={!translationOf}
                  sectionText={contentFreeflow}
                  onSectionTextChange={handleFreeflowChange}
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
                  isPublished={
                    (biographyStatus as string) === 'published' ||
                    isFrozen ||
                    isSectionOrFreeflowRevisionLocked ||
                    reviewQueueLocksEditor
                  }
                  aiEnabled={translationOf ? false : aiEnabled}
                  aiUsageRefresh={aiUsageRefresh}
                  aiLoading={aiState.loading}
                  highlightChange={echoChangeHighlight}
                  undoLastChange={
                    undoSheet != null && !isFrozen && !reviewQueueLocksEditor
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
        onVisibilityChange={handlePrivacyChange}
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

      {biography && (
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
                if (data && 'pdf_draft_iteration' in data) {
                  setPdfDraftIteration(
                    typeof data.pdf_draft_iteration === 'number'
                      ? data.pdf_draft_iteration
                      : null
                  );
                  setDraftAiFeedback(
                    (data.draft_ai_feedback as {
                      ready_for_publication?: boolean;
                      red_flags?: Array<{ severity?: number }>;
                    } | null) ?? null
                  );
                }
              })();
            }
          }}
          biography={{
            id,
            title: titleRef.current,
            author_name: authorNameRef.current,
            subject_name: biographyTypeRef.current === 'memorial' ? titleRef.current : null,
            biography_type: biographyTypeRef.current,
            content: contentRef.current,
            content_freeflow: contentFreeflowRef.current,
            biography_mode: biographyModeRef.current,
            narrative_order: narrativeOrder,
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
      )}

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
        disabled={isFrozen || statusLocksText}
        open={showPermanencePanel}
        onOpenChange={setShowPermanencePanel}
        onNameSaved={
          biographyType === 'memorial'
            ? (name) => {
                setTitle(name);
                markDirty();
              }
            : undefined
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
          readOnly={statusLocksText || isFrozen}
          readOnlyReason={
            statusLocksText || isFrozen ? t.photos.editionCaptionsReadOnly : undefined
          }
        />
      )}

      {!translationOf && !isFrozen && (
        <TextLanguageDialog
          open={showTextLanguagePanel}
          onOpenChange={setShowTextLanguagePanel}
          value={recordLanguageTag ?? ''}
          disabled={statusLocksText}
          onChange={(tag) => void handleTextLanguageChange(tag)}
        />
      )}

      <ImportTextDialog
        open={showImportDialog}
        onOpenChange={setShowImportDialog}
        biographyId={id}
        currentFreeflowContent={contentFreeflow}
        speechLanguage={recordLanguageTag}
        variant={translationOf ? 'edition' : 'original'}
        onImportedToFreeflow={(newContent) => {
          setContentFreeflow(newContent);
          setBiographyMode('freeflow');
          markDirty();
        }}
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
                  const { error } = await deleteBiography(id, user.id);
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

      <FinalReviewDialog
        open={showFinalReview}
        onOpenChange={setShowFinalReview}
        biographyId={id}
        sections={sectionsForReview}
        onApplyStructure={handleApplyStructure}
      />

      <ReviewPublicationDialog
        open={showReviewPublicationDialog}
        onOpenChange={(open) => {
          if (!open) setSubmitPreflightError(null);
          setShowReviewPublicationDialog(open);
        }}
        biographyMode={biographyMode}
        completedSections={completedSections}
        contentFreeflow={contentFreeflow}
        biographyStatus={biographyStatus}
        frozenNotice={isFrozen && biographyStatus !== 'published' ? frozenNotice : null}
        onBackToWriting={() => void handleCancelPdfDraft()}
        isPreflightChecking={isPreflightChecking}
        publicationActionLoading={publicationActionLoading}
        canApproveFinalPdf={canApproveFinalPdfFromDraftFeedback}
        pdfDraftIteration={pdfDraftIteration}
        draftHasSeverity3Flags={false}
        draftAiHasSuggestions={draftAiFeedback?.ready_for_publication === false}
        submitPreflightError={submitPreflightError}
        publicationActionError={publicationActionError}
        aiScreeningResult={aiScreeningResult}
        onOpenFinalReview={() => setShowFinalReview(true)}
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

      {pendingModeSwitch && (
        <PathChangeDialog
          open={pendingModeSwitch !== null}
          fromMode={biographyMode}
          toMode={pendingModeSwitch}
          biographyTitle={title}
          biographySnapshot={{
            title,
            author_name: authorNameRef.current,
            created_at: biography?.created_at ?? new Date().toISOString(),
            biography_mode: biographyMode,
            content,
            content_freeflow: contentFreeflow,
            sections: BIOGRAPHY_SECTIONS.filter((s) => content[s.key]?.text?.trim()).map(
              (s) => ({
                key: s.key,
                title: t.sectionTitles[s.key as keyof typeof t.sectionTitles] || s.title,
                content: content[s.key]?.text ?? '',
              })
            ),
          }}
          onConfirm={handleModeSwitchConfirm}
          onCancel={() => setPendingModeSwitch(null)}
        />
      )}
      <EditorOnboardingTour
        active={tourActive && !isLoading && !translationOf}
        writingPath={tourWritingPath}
        biographyMode={biographyMode}
        biographyType={biographyType}
        onOpenMobileSidebar={() => setShowMobileSidebar(true)}
        onCloseMobileSidebar={() => setShowMobileSidebar(false)}
        onTourFinished={handleTourFinished}
      />
    </div>
    </EchoShell>
  );
}
