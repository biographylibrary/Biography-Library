'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAnalysisJob } from '@/hooks/use-analysis-job';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Download, Loader as Loader2, Info, TriangleAlert as AlertTriangle, X, RefreshCw, FileWarning, Eye } from 'lucide-react';
import { BIOGRAPHY_SECTIONS } from '@/lib/editor-constants';
import { findUnprintableCharacters, generateBiographyPDF, resolvePdfTranslations, checkBiographyPdfReadiness, getPdfReadinessMessage, type PdfReadinessIssue } from '@/lib/pdf-export';
import { exportAsPlainText, exportAsDOCX } from '@/lib/export-utils';
import {
  BOOK_STRUCTURE_SELECT,
  selectBookParts,
  type BookPart,
  type BookStructureRow,
  bookPartTitle,
} from '@/lib/book-parts';
import { downloadPermanencePlainText } from '@/lib/permanence-text-export';
import { fetchUmIdBaseUrl } from '@/lib/um-id-url-client';
import type { PermanenceExportBiography } from '@/lib/permanence-text-export';
import { resolveRecordLanguageTag } from '@/lib/record-language';
import { resolveEditionIdentity, type EditionIdentityClient } from '@/lib/edition-identity';
import { loadLifeFactsForExport } from '@/lib/edition-life-facts';
import {
  isPdfDraftLimitReached,
  PDF_DRAFT_MAX_ITERATION,
  shouldRecordPdfDraft,
  shouldShowPdfDraftWarning,
} from '@/lib/pdf-draft-constants';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { supabase } from '@/lib/supabase';
import { format as formatDate } from 'date-fns';
import { it } from 'date-fns/locale';
import {
  isFinalVersionSourceStatus,
  isReviewOrScreeningLockStatus,
  type BiographyPublicationStatus,
} from '@/lib/publication-state';

interface BiographyData {
  id?: string;
  title: string;
  author_name: string;
  subject_name?: string | null;
  biography_type?: 'autobiography' | 'memorial';
  content: Record<string, { text: string }>;
  content_freeflow?: string;
  biography_mode?: 'sections' | 'freeflow';
  narrative_order?: string[] | null;
  final_version?: string | null;
  status?: string;
  created_at: string;
  /** Lingua del testo, per sillabazione e filigrana. */
  record_language_tag?: string | null;
}

interface AdvancedExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  biography: BiographyData;
  isPublished?: boolean;
  /** When under review, show notice and block PDF generation until status changes. */
  biographyStatus?: string;
  /** Edizione: messaggio di copertina diverso (usa la cover dell'originale). */
  isEdition?: boolean;
  /** Id dell'originale, per il collegamento «Apri l'originale» accanto all'avviso di copertina. */
  originalId?: string | null;
}

type ExportFormat = 'pdf-b5-standard' | 'txt' | 'docx';
type ContentSelection = 'all' | 'completed' | 'custom';
type ReadinessStatus = 'checking' | 'ready' | 'not-ready';

type DraftSuggestionType = 'narrative' | 'completeness' | 'clarity' | 'style';
interface DraftAiFeedback {
  overall_quality: number;
  strengths: string[];
  suggestions: Array<{
    type: DraftSuggestionType;
    section_key: string | null;
    text: string;
    chunk_index?: number;
    chunk_start?: number;
    chunk_end?: number;
    part_title?: string | null;
  }>;
  red_flags: Array<{
    section_key: string | null;
    issue: string;
    severity: 1 | 2 | 3;
    chunk_index?: number;
    chunk_start?: number;
    chunk_end?: number;
    part_title?: string | null;
  }>;
  ready_for_publication: boolean;
  aiError?: boolean;
  chunksTotal?: number;
}

export function AdvancedExportDialog({
  open,
  onOpenChange,
  biography,
  isPublished = false,
  biographyStatus,
  isEdition = false,
  originalId = null,
}: AdvancedExportDialogProps) {
  const { t, language } = useTranslation();
  const coverWarning = isEdition
    ? t.translate.coverMissingOnOriginal
    : t.exportDialog.noCoverPhotoWarning;
  const [format, setFormat] = useState<ExportFormat>('pdf-b5-standard');
  const [contentSelection, setContentSelection] = useState<ContentSelection>('all');
  const [selectedSections, setSelectedSections] = useState<string[]>([]);
  const [includeNotesAndTodos, setIncludeNotesAndTodos] = useState(false);
  const [separateFiles, setSeparateFiles] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [readinessStatus, setReadinessStatus] = useState<ReadinessStatus>('checking');
  const [readinessIssues, setReadinessIssues] = useState<PdfReadinessIssue[]>([]);
  const [exportError, setExportError] = useState<string | null>(null);
  const [draftIteration, setDraftIteration] = useState<number | null>(null);
  const [contentLanguage, setContentLanguage] = useState<string>('en');
  // Lingua del libro, non dell'interfaccia: guida retro di copertina, titoli e
  // colophon. `contentLanguage` si carica solo per le bozze, quindi per una
  // biografia pubblicata si legge dalla biografia stessa.
  const pdfLanguage = isPublished ? resolveRecordLanguageTag(biography) : contentLanguage;
  const pdfTranslations = resolvePdfTranslations(pdfLanguage);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [draftFeedback, setDraftFeedback] = useState<DraftAiFeedback | null>(null);
  const [isPreprintChecking, setIsPreprintChecking] = useState(false);

  const handlePreprintSettled = useCallback(
    (job: { status: string; outcome: unknown }) => {
      setIsPreprintChecking(false);
      if (job.status === 'failed' || job.status === 'interrupted') {
        setExportError(t.exportDialog.draftAiFeedbackUnavailable);
        return;
      }
      const outcome = job.outcome as { feedback?: DraftAiFeedback; error?: string } | null;
      if (outcome?.feedback) {
        setDraftFeedback(outcome.feedback);
        setExportError(null);
        return;
      }
      setExportError(t.exportDialog.draftAiFeedbackUnavailable);
    },
    [t.exportDialog.draftAiFeedbackUnavailable]
  );

  const { watch: watchPreprintJob, polling: preprintPolling } = useAnalysisJob({
    biographyId: biography.id ?? '',
    kind: 'preprint_check',
    enabled: open && Boolean(biography.id) && biography.status === 'pdf_draft',
    onSettled: handlePreprintSettled,
  });

  useEffect(() => {
    if (preprintPolling) setIsPreprintChecking(true);
  }, [preprintPolling]);

  const isPdfFormat = format === 'pdf-b5-standard';

  // Emoji e altre scritture non stanno nel libro: meglio saperlo prima che scoprirlo stampato.
  const [unprintable, setUnprintable] = useState<string[]>([]);
  useEffect(() => {
    if (!open || !isPdfFormat) return;
    let current = true;
    findUnprintableCharacters(biography)
      .then((found) => current && setUnprintable(found))
      .catch(() => current && setUnprintable([]));
    return () => {
      current = false;
    };
    // `biography` è un oggetto nuovo a ogni disegno: contano l'apertura e il formato.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isPdfFormat, biography.id]);

  const checkReadiness = useCallback(async () => {
    if (!biography.id) return;
    setReadinessStatus('checking');
    const result = await checkBiographyPdfReadiness(biography.id, true);
    setReadinessIssues(result.issues);
    setReadinessStatus(result.ok ? 'ready' : 'not-ready');
  }, [biography.id]);

  const fetchDraftState = useCallback(async () => {
    if (!biography.id) return;
    const { data } = await supabase
      .from('biographies')
      .select('pdf_draft_iteration, record_language_tag, draft_ai_feedback')
      .eq('id', biography.id)
      .maybeSingle();
    setDraftIteration(data?.pdf_draft_iteration ?? null);
    setDraftFeedback((data?.draft_ai_feedback as DraftAiFeedback | null) ?? null);
    setContentLanguage(resolveRecordLanguageTag(data ?? biography));
  }, [biography.id, biography.record_language_tag]);

  useEffect(() => {
    if (open && isPdfFormat && biography.id) {
      checkReadiness();
      if (!isPublished) {
        fetchDraftState();
      }
    }
  }, [open, isPdfFormat, biography.id, checkReadiness, fetchDraftState, isPublished]);

  const toggleSection = (sectionKey: string) => {
    setSelectedSections((prev) =>
      prev.includes(sectionKey)
        ? prev.filter((key) => key !== sectionKey)
        : [...prev, sectionKey]
    );
  };

  const getSectionsToExport = () => {
    if (contentSelection === 'all') {
      return BIOGRAPHY_SECTIONS.filter(
        (section) => biography.content[section.key]?.text?.trim()
      );
    } else if (contentSelection === 'completed') {
      return BIOGRAPHY_SECTIONS.filter((section) => {
        const content = biography.content[section.key];
        return content?.text?.trim() && content.text.length > 100;
      });
    } else {
      return BIOGRAPHY_SECTIONS.filter((section) =>
        selectedSections.includes(section.key)
      );
    }
  };

  const fetchNotesAndTodos = async (sectionKey: string) => {
    if (!biography.id) return { notes: [], todos: [] };

    const [notesResult, todosResult] = await Promise.all([
      supabase
        .from('section_notes')
        .select('*')
        .eq('biography_id', biography.id)
        .eq('section', sectionKey)
        .order('created_at', { ascending: true }),
      supabase
        .from('section_todos')
        .select('*')
        .eq('biography_id', biography.id)
        .eq('section', sectionKey)
        .order('is_completed', { ascending: true })
        .order('created_at', { ascending: true }),
    ]);

    return {
      notes: notesResult.data || [],
      todos: todosResult.data || [],
    };
  };

  const formatNotesAndTodos = (notes: any[], todos: any[]) => {
    let formatted = '';

    if (notes.length > 0) {
      formatted += '\n\n--- NOTE ---\n\n';
      notes.forEach((note, index) => {
        const date = formatDate(new Date(note.created_at), 'd MMM yyyy', { locale: it });
        formatted += `${index + 1}. ${note.content} (${date})\n`;
      });
    }

    if (todos.length > 0) {
      formatted += '\n\n--- PROMEMORIA ---\n\n';
      todos.forEach((todo) => {
        const status = todo.is_completed ? '[✓]' : '[ ]';
        const priority = todo.priority === 'high' ? '⚠️' : todo.priority === 'medium' ? '➡️' : '➖';
        const dueDate = todo.due_date ? ` (Scadenza: ${formatDate(new Date(todo.due_date), 'd MMM yyyy', { locale: it })})` : '';
        formatted += `${status} ${priority} ${todo.description}${dueDate}\n`;
      });
    }

    return formatted;
  };

  /** Dedica, prefazione e le altre parti accese: vanno nel testo e in Word come nel PDF. */
  const loadBookParts = async (): Promise<{ front: BookPart[]; back: BookPart[] }> => {
    if (!biography.id) return { front: [], back: [] };
    const { data, error } = await supabase
      .from('biography_book_structure')
      .select(BOOK_STRUCTURE_SELECT)
      .eq('biography_id', biography.id)
      .maybeSingle();
    if (error) throw new Error('BOOK_PARTS_UNAVAILABLE');
    return selectBookParts(data as BookStructureRow | null);
  };

  const exportWord = async (
    bioLike: BiographyData & { content_freeflow?: string },
    sections: Array<{ key: string; title: string; content: string }>,
    separate: boolean
  ) => {
    const tag = resolveRecordLanguageTag(biography);
    const { front, back } = await loadBookParts();
    const titled = (parts: BookPart[]) => parts.map((p) => ({ ...p, title: bookPartTitle(p.key, tag) }));
    await exportAsDOCX({ ...bioLike, record_language_tag: tag }, sections, separate, {
      front: titled(front),
      back: titled(back),
    });
  };

  const exportPermanenceTxt = async (
    bioLike: BiographyData & { content_freeflow?: string },
    sectionBodies?: string[]
  ) => {
    if (!biography.id) {
      await exportAsPlainText(bioLike, [], false);
      return;
    }

    const { data: row } = await supabase
      .from('biographies')
      .select(
        'um_id, schema_version, record_language_tag, record_script, record_direction, record_language_endonym, name_as_written, name_romanized, title, author_name, subject_name, biography_type, published_at_iso, published_um_year, rights_statement_uri, content_freeflow, final_version, biography_mode, content'
      )
      .eq('id', biography.id)
      .maybeSingle();

    let umId: string | null =
      typeof row?.um_id === 'string' && row.um_id.trim() ? row.um_id : null;
    if (isEdition && biography.id) {
      const identity = await resolveEditionIdentity(
        supabase as unknown as EditionIdentityClient,
        biography.id
      );
      if (identity.failed) {
        throw new Error('edition_identity_unavailable');
      }
      umId = identity.umId;
    }

    const translationOf =
      isEdition && typeof originalId === 'string' && originalId.trim()
        ? originalId
        : null;
    const { events, relations } = await loadLifeFactsForExport(supabase as never, {
      id: biography.id,
      translation_of: translationOf,
      record_language_tag: row?.record_language_tag ?? contentLanguage ?? null,
    });

    const merged: PermanenceExportBiography = {
      um_id: umId,
      schema_version: row?.schema_version ?? 2,
      record_language_tag: row?.record_language_tag ?? contentLanguage ?? null,
      record_script: row?.record_script ?? 'Latn',
      record_direction: row?.record_direction ?? 'ltr',
      record_language_endonym: row?.record_language_endonym ?? null,
      name_as_written: row?.name_as_written ?? bioLike.title,
      name_romanized: row?.name_romanized ?? null,
      title: row?.title ?? bioLike.title,
      author_name: row?.author_name ?? bioLike.author_name,
      subject_name: row?.subject_name ?? bioLike.subject_name ?? null,
      biography_type: row?.biography_type ?? bioLike.biography_type ?? null,
      published_at_iso: row?.published_at_iso ?? null,
      published_um_year: row?.published_um_year ?? null,
      rights_statement_uri: row?.rights_statement_uri ?? null,
      content_freeflow: bioLike.content_freeflow ?? row?.content_freeflow ?? null,
      final_version: bioLike.final_version ?? row?.final_version ?? null,
      biography_mode: bioLike.biography_mode ?? row?.biography_mode ?? null,
      content: bioLike.content ?? (row?.content as Record<string, { text: string }> | undefined),
    };

    // Indirizzo di risoluzione a runtime: UM_ID_BASE_URL non sta nel pacchetto.
    const umIdBaseUrl = await fetchUmIdBaseUrl();

    const bookParts = await loadBookParts();

    await downloadPermanencePlainText(
      merged,
      (events as any[]) ?? [],
      (relations as any[]) ?? [],
      sectionBodies,
      umIdBaseUrl,
      bookParts
    );
  };

  /** Vero se il file è stato davvero prodotto. */
  const performExport = async (iterationToUse: number | null): Promise<boolean> => {
    setIsExporting(true);
    setExportError(null);
    try {
      const keepOpenForDraftFlow = isPdfFormat && !isPublished && biography.status === 'pdf_draft';
      const st = biography.status as BiographyPublicationStatus | undefined;
      const isFinalOrPublished = st ? isFinalVersionSourceStatus(st) : false;
      const isFreeFlow = biography.biography_mode === 'freeflow';

      if (isFinalOrPublished && biography.final_version) {
        const finalBio = {
          ...biography,
          biography_mode: 'freeflow' as const,
          content_freeflow: biography.final_version,
        };
        if (isPdfFormat) {
          await generateBiographyPDF(
            finalBio,
            'b5-standard',
            pdfTranslations,
            iterationToUse,
            pdfLanguage
          );
        } else if (format === 'txt') {
          await exportPermanenceTxt(finalBio);
        } else if (format === 'docx') {
          await exportWord(finalBio, [], false);
        }
        if (!keepOpenForDraftFlow) onOpenChange(false);
        return true;
      }

      if (isFreeFlow) {
        if (isPdfFormat) {
          await generateBiographyPDF(
            biography,
            'b5-standard',
            pdfTranslations,
            iterationToUse,
            pdfLanguage
          );
        } else if (format === 'txt') {
          await exportPermanenceTxt(biography);
        } else if (format === 'docx') {
          await exportWord(biography, [], false);
        }
        if (!keepOpenForDraftFlow) onOpenChange(false);
        return true;
      }

      const sectionsToExport = getSectionsToExport();

      if (sectionsToExport.length === 0) {
        setExportError(t.exportDialog.noSectionsError);
        return false;
      }

      const sections = await Promise.all(
        sectionsToExport.map(async (section) => {
          let content = biography.content[section.key].text;

          if (includeNotesAndTodos && biography.id) {
            const { notes, todos } = await fetchNotesAndTodos(section.key);
            if (notes.length > 0 || todos.length > 0) {
              content += formatNotesAndTodos(notes, todos);
            }
          }

          return {
            key: section.key,
            title: t.sectionTitles[section.key as keyof typeof t.sectionTitles] || section.title,
            content,
          };
        })
      );

      if (isPdfFormat) {
        const filteredBiography = {
          ...biography,
          content: Object.fromEntries(
            sections.map((s) => [s.key, { text: s.content }])
          ),
        };
        await generateBiographyPDF(
          filteredBiography,
          'b5-standard',
          pdfTranslations,
          iterationToUse,
          pdfLanguage
        );
      } else if (format === 'txt') {
        await exportPermanenceTxt(
          biography,
          sections.map((s) => `=== ${s.title} ===\n\n${s.content}`)
        );
      } else if (format === 'docx') {
        await exportWord(biography, sections, separateFiles);
      }

      if (!keepOpenForDraftFlow) onOpenChange(false);
      return true;
    } catch (error: any) {
      if (error?.message === 'MISSING_COVER_PHOTO' || error?.message === 'MISSING_BIOGRAPHY_ID') {
        setReadinessStatus('not-ready');
        setReadinessIssues(['missing-cover']);
        setExportError(coverWarning);
      } else if (error?.message === 'FONT_LOAD_FAILED') {
        setExportError(t.exportDialog.fontLoadError);
      } else if (error?.message === 'PHOTO_UNAVAILABLE') {
        setExportError(t.exportDialog.photoUnavailable);
      } else if (error?.message === 'BOOK_PARTS_UNAVAILABLE') {
        setExportError(t.exportDialog.bookPartsUnavailable);
      } else {
        setExportError(t.exportDialog.exportError);
      }
      return false;
    } finally {
      setIsExporting(false);
    }
  };

  const handleExport = async () => {
    if (!isPdfFormat || isPublished) {
      await performExport(null);
      return;
    }

    if (isPdfFormat && biography.status === 'final_version') {
      setExportError(t.exportDialog.draftPhaseRequiredBeforeDraft);
      return;
    }

    const nextIteration = (draftIteration ?? 0) + 1;

    if (nextIteration > PDF_DRAFT_MAX_ITERATION) {
      setExportError(t.exportDialog.draftLimitReached);
      return;
    }

    // Una bozza non riuscita non consuma uno dei giri a disposizione.
    if (!(await performExport(nextIteration))) return;

    // Solo le bozze della fase «revisione PDF» si contano e si registrano. Prima (stato «bozza») il PDF
    // si scarica per controllare l'impaginazione e non è un giro: la rotta risponderebbe 400, e
    // l'errore comparirebbe in un dialogo già chiuso, senza che nessuno lo veda.
    if (biography.id && shouldRecordPdfDraft(biography.status)) {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const res = await fetch('/api/publication/record-pdf-draft', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
          },
          body: JSON.stringify({ biographyId: biography.id }),
        });
        const payload = await res.json().catch(() => ({}));
        if (res.ok) {
          setDraftIteration(typeof payload.iteration === 'number' ? payload.iteration : nextIteration);
        } else if ((payload as { error?: string }).error !== 'max_drafts_reached') {
          setExportError(t.exportDialog.draftRecordUnavailable);
        }
      } catch {
        setExportError(t.exportDialog.draftRecordUnavailable);
      }
    }
  };

  const handlePreprintCheck = async () => {
    if (!biography.id || biography.status !== 'pdf_draft') return;
    setIsPreprintChecking(true);
    setExportError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/publication/preprint-check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ biographyId: biography.id }),
      });
      const payload = await res.json().catch(() => ({}));
      if (res.status === 202 && typeof (payload as { jobId?: string }).jobId === 'string') {
        watchPreprintJob();
        return;
      }
      setIsPreprintChecking(false);
      if ((payload as { error?: string }).error === 'already_checked') {
        setExportError(t.exportDialog.preprintAlreadyChecked);
      } else if ((payload as { error?: string }).error === 'limit_exhausted') {
        setExportError(t.exportDialog.preprintLimitExhausted);
      } else {
        setExportError(t.exportDialog.draftAiFeedbackUnavailable);
      }
    } catch {
      setIsPreprintChecking(false);
      setExportError(t.exportDialog.draftAiFeedbackUnavailable);
    }
  };

  const handlePreview = async () => {
    if (biographyStatus && isReviewOrScreeningLockStatus(biographyStatus as BiographyPublicationStatus)) return;
    if (readinessStatus === 'not-ready') return;
    if (biography.status === 'final_version') {
      setExportError(t.exportDialog.draftPhaseRequiredBeforeDraft);
      return;
    }
    setIsPreviewing(true);
    setExportError(null);
    try {
      const isFreeFlow = biography.biography_mode === 'freeflow';

      let biographyForPreview = biography;

      if (!isFreeFlow) {
        const sectionsToExport = getSectionsToExport();
        if (sectionsToExport.length > 0) {
          biographyForPreview = {
            ...biography,
            content: Object.fromEntries(
              sectionsToExport.map((s) => [s.key, { text: biography.content[s.key]?.text ?? '' }])
            ),
          };
        }
      }

      const url = await generateBiographyPDF(
        biographyForPreview,
        'b5-standard',
        pdfTranslations,
        draftIteration,
        pdfLanguage,
        true
      ) as string;

      setPreviewUrl(url);
    } catch (error: any) {
      if (error?.message === 'MISSING_COVER_PHOTO' || error?.message === 'MISSING_BIOGRAPHY_ID') {
        setExportError(coverWarning);
      } else if (error?.message === 'FONT_LOAD_FAILED') {
        setExportError(t.exportDialog.fontLoadError);
      } else if (error?.message === 'PHOTO_UNAVAILABLE') {
        setExportError(t.exportDialog.photoUnavailable);
      } else if (error?.message === 'BOOK_PARTS_UNAVAILABLE') {
        setExportError(t.exportDialog.bookPartsUnavailable);
      } else {
        setExportError(t.exportDialog.exportError);
      }
    } finally {
      setIsPreviewing(false);
    }
  };

  const allFormats: { value: ExportFormat; label: string; description?: string; pdfOnly?: boolean }[] = [
    { value: 'pdf-b5-standard', label: t.exportDialog.pdfB5Standard, pdfOnly: true },
    { value: 'txt', label: t.exportDialog.txtFormat },
    { value: 'docx', label: t.exportDialog.docxFormat },
  ];

  const visibleFormats = allFormats;

  const reviewLocked =
    !!biographyStatus && isReviewOrScreeningLockStatus(biographyStatus as BiographyPublicationStatus);
  const pdfNotReady = isPdfFormat && readinessStatus === 'not-ready';
  const draftLimitExceeded = !isPublished && isPdfFormat && isPdfDraftLimitReached(draftIteration);
  const draftWarning = !isPublished && isPdfFormat && shouldShowPdfDraftWarning(draftIteration);
  const hasSeverity3RedFlag = (draftFeedback?.red_flags ?? []).some((f) => f.severity === 3);
  const aiUnavailable = draftFeedback?.aiError === true;
  const downloadDisabled =
    isExporting ||
    reviewLocked ||
    (biography.biography_mode !== 'freeflow' &&
      contentSelection === 'custom' &&
      selectedSections.length === 0) ||
    pdfNotReady ||
    draftLimitExceeded;
  const canRunPreprint =
    !isPublished && isPdfFormat && biography.status === 'pdf_draft' && !reviewLocked;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t.exportDialog.title}</DialogTitle>
          <DialogDescription>
            {t.exportDialog.description}
          </DialogDescription>
        </DialogHeader>

        {reviewLocked && (
          <div className="notice tone-warning flex items-start gap-3 px-4 py-3 text-sm">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <p>{t.exportDialog.exportReviewLocked}</p>
          </div>
        )}


        {isPdfFormat && readinessStatus === 'not-ready' && readinessIssues.length > 0 && (
          <div className="notice tone-warning flex items-start gap-3 px-4 py-3">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
            <div className="flex-1 space-y-1">
              {readinessIssues.map((issue) => (
                <p key={issue} className="text-sm leading-relaxed">
                  {issue === 'unsupported-script'
                    ? t.umId.unsupportedScript
                    : getPdfReadinessMessage(issue, coverWarning)}
                  {isEdition &&
                    originalId &&
                    (issue === 'missing-cover' || issue === 'cover-unreachable') && (
                      <>
                        {' '}
                        <Link
                          href={`/biography/${originalId}/edit`}
                          className="underline"
                        >
                          {t.translate.bannerOpenOriginal}
                        </Link>
                      </>
                    )}
                </p>
              ))}
            </div>
            <button
              type="button"
              onClick={checkReadiness}
              className="shrink-0 opacity-90 hover:opacity-100 transition-opacity"
              aria-label={t.errors.tryAgain}
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        )}

        {exportError === t.exportDialog.fontLoadError && (
          <div className="notice tone-danger flex items-start gap-3 px-4 py-3">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
            <p className="text-sm leading-relaxed flex-1">{t.exportDialog.fontLoadError}</p>
          </div>
        )}

        {exportError && exportError !== coverWarning && exportError !== t.exportDialog.fontLoadError && (
          <div className="notice tone-danger flex items-start gap-3 px-4 py-3">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
            <p className="text-sm leading-relaxed flex-1">{exportError}</p>
          </div>
        )}

        {isPdfFormat && unprintable.length > 0 && (
          <div className="notice tone-warning flex items-start gap-3 px-4 py-3" role="status">
            <Info className="h-4 w-4 mt-0.5 shrink-0" />
            <p className="text-sm leading-relaxed flex-1">
              {t.exportDialog.unprintableCharacters.replace(
                '{characters}',
                unprintable.slice(0, 20).join('  ') + (unprintable.length > 20 ? ' …' : '')
              )}
            </p>
          </div>
        )}

        <div className="space-y-6 py-4">
            {!isPublished && isPdfFormat && (
              <div className="notice tone-warning flex items-start gap-3 px-4 py-3">
                <Info className="h-4 w-4 mt-0.5 shrink-0" />
                <div className="flex-1 space-y-1">
                  {shouldRecordPdfDraft(biography.status) ? (
                    <>
                      <p className="text-sm leading-relaxed">
                        {t.exportDialog.pdfDraftNotice}
                      </p>
                      <p className="text-xs">
                        {draftIteration == null
                          ? t.exportDialog.draftIterationNone
                          : t.exportDialog.draftIterationCurrent
                              .replace('{n}', String(draftIteration))
                              .replace('{next}', String((draftIteration ?? 0) + 1))}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm leading-relaxed">
                      {t.exportDialog.pdfLayoutProofNotice}
                    </p>
                  )}
                </div>
              </div>
            )}
            {draftWarning && (
              <div className="notice tone-warning flex items-start gap-3 px-4 py-3">
                <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                <p className="text-sm leading-relaxed">
                  {t.exportDialog.draftIterationWarning.replace('{n}', String(draftIteration ?? 0))}
                </p>
              </div>
            )}
            {draftLimitExceeded && (
              <div className="notice tone-danger flex items-start gap-3 px-4 py-3">
                <FileWarning className="h-4 w-4 mt-0.5 shrink-0" />
                <p className="text-sm leading-relaxed">
                  {t.exportDialog.draftLimitReached}
                </p>
              </div>
            )}

            {canRunPreprint && (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-lg border border-border bg-muted/30 px-4 py-3">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {isPreprintChecking
                    ? t.exportDialog.preprintCheckWaiting
                    : t.exportDialog.preprintCheckHint}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  onClick={handlePreprintCheck}
                  disabled={isPreprintChecking || isExporting}
                >
                  {isPreprintChecking ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t.exportDialog.preprintCheckRunning}
                    </>
                  ) : (
                    t.exportDialog.preprintCheckAction
                  )}
                </Button>
              </div>
            )}

            {!isPublished && isPdfFormat && draftFeedback && (
              <div className="space-y-3 rounded-lg border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm">{t.exportDialog.draftAiReviewTitle}</h4>
                  <span className="text-xs text-muted-foreground">
                    {t.exportDialog.draftAiQuality.replace('{n}', String(draftFeedback.overall_quality))}
                  </span>
                </div>
                {draftFeedback.aiError && (
                  <p className="text-xs text-muted-foreground">
                    {t.exportDialog.draftAiUnavailable}
                  </p>
                )}
                {hasSeverity3RedFlag && (
                  <div className="notice tone-warning px-3 py-2 text-xs">
                    {t.exportDialog.draftAiSeverity3Block}
                  </div>
                )}
                {draftFeedback.strengths.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">{t.exportDialog.draftAiStrengths}</p>
                    <ul className="space-y-1 text-sm">
                      {draftFeedback.strengths.map((s, i) => (
                        <li key={`${s}-${i}`} className="text-foreground">
                          ✓ {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {draftFeedback.suggestions.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">{t.exportDialog.draftAiSuggestions}</p>
                    {(['narrative', 'completeness', 'clarity', 'style'] as const).map((type) => {
                      const items = draftFeedback.suggestions.filter((s) => s.type === type);
                      if (items.length === 0) return null;
                      const typeLabel =
                        type === 'narrative'
                          ? t.exportDialog.draftAiSuggestionNarrative
                          : type === 'completeness'
                            ? t.exportDialog.draftAiSuggestionCompleteness
                            : type === 'clarity'
                              ? t.exportDialog.draftAiSuggestionClarity
                              : t.exportDialog.draftAiSuggestionStyle;
                      return (
                        <div key={type} className="space-y-1">
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">{typeLabel}</p>
                          <ul className="space-y-1 text-sm">
                            {items.map((item, idx) => {
                              const total = draftFeedback.chunksTotal;
                              const partLabel = item.part_title
                                ? item.part_title
                                : typeof item.chunk_index === 'number' && typeof total === 'number'
                                  ? t.exportDialog.preprintPartOf
                                      .replace('{n}', String(item.chunk_index + 1))
                                      .replace('{m}', String(total))
                                  : typeof item.chunk_index === 'number'
                                    ? t.exportDialog.preprintPartOf
                                        .replace('{n}', String(item.chunk_index + 1))
                                        .replace('{m}', '?')
                                    : '';
                              return (
                                <li key={`${type}-${idx}`} className="text-foreground">
                                  • {item.text}
                                  {partLabel ? ` (${partLabel})` : ''}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-3">
              <Label className="text-base">{t.exportDialog.formatLabel}</Label>
              <RadioGroup value={format} onValueChange={(v) => setFormat(v as ExportFormat)}>
                {visibleFormats.map((fmt) => (
                  <div key={fmt.value} className="flex items-start space-x-2">
                    <RadioGroupItem value={fmt.value} id={`format-${fmt.value}`} className="mt-0.5" />
                    <div className="flex flex-col">
                      <Label htmlFor={`format-${fmt.value}`} className="font-normal cursor-pointer">
                        {fmt.label}
                      </Label>
                      {fmt.description && (
                        <span className="text-xs text-muted-foreground">{fmt.description}</span>
                      )}
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>

            {biography.biography_mode !== 'freeflow' && (
            <>
            <Separator />

            <div className="space-y-3">
              <Label className="text-base">{t.exportDialog.contentLabel}</Label>
              <RadioGroup
                value={contentSelection}
                onValueChange={(v) => setContentSelection(v as ContentSelection)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="all" id="content-all" />
                  <Label htmlFor="content-all" className="font-normal cursor-pointer">
                    {t.exportDialog.allSections}
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="completed" id="content-completed" />
                  <Label htmlFor="content-completed" className="font-normal cursor-pointer">
                    {t.exportDialog.completedSections}
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="custom" id="content-custom" />
                  <Label htmlFor="content-custom" className="font-normal cursor-pointer">
                    {t.exportDialog.customSections}
                  </Label>
                </div>
              </RadioGroup>

              {contentSelection === 'custom' && (
                <div className="ml-6 mt-3 space-y-2 border-l-2 border-border pl-4">
                  {BIOGRAPHY_SECTIONS.map((section) => {
                    const sectionTitle =
                      t.sectionTitles[section.key as keyof typeof t.sectionTitles] ||
                      section.title;
                    const hasContent = biography.content[section.key]?.text?.trim();

                    return (
                      <div key={section.key} className="flex items-center space-x-2">
                        <Checkbox
                          id={`section-${section.key}`}
                          checked={selectedSections.includes(section.key)}
                          onCheckedChange={() => toggleSection(section.key)}
                          disabled={!hasContent}
                        />
                        <Label
                          htmlFor={`section-${section.key}`}
                          className={`font-normal cursor-pointer ${
                            !hasContent ? 'text-muted-foreground' : ''
                          }`}
                        >
                          {sectionTitle}
                          {!hasContent && ` ${t.exportDialog.emptySection}`}
                        </Label>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            </>
            )}

            {/* Con il foglio unico queste opzioni non hanno effetto. */}
            {biography.biography_mode !== 'freeflow' && (
              <>
              <Separator />

              <div className="space-y-3">
                <Label className="text-base">{t.exportDialog.additionalOptions}</Label>

                {!isPdfFormat && (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="separate-files"
                      checked={separateFiles}
                      onCheckedChange={(checked) => setSeparateFiles(checked as boolean)}
                    />
                    <Label htmlFor="separate-files" className="font-normal cursor-pointer">
                      {t.exportDialog.separateFiles}
                    </Label>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="include-notes-todos"
                    checked={includeNotesAndTodos}
                    onCheckedChange={(checked) => setIncludeNotesAndTodos(checked as boolean)}
                  />
                  <Label htmlFor="include-notes-todos" className="font-normal cursor-pointer">
                    {t.exportDialog.includeNotesTodos}
                  </Label>
                </div>
              </div>
              </>
            )}
        </div>

        {previewUrl && (
          <div className="border border-border rounded-lg overflow-hidden flex flex-col" style={{ height: '420px' }}>
            <div className="flex items-center justify-between px-3 py-2 bg-muted/50 border-b border-border shrink-0">
              <span className="text-xs text-muted-foreground">{t.exportDialog.pdfPreview}</span>
              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label={t.common.close}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <iframe
              src={previewUrl}
              className="flex-1 w-full"
              title={t.exportDialog.pdfPreview}
            />
          </div>
        )}

        <DialogFooter className="gap-2 flex-col sm:flex-row items-end sm:items-center">
          {aiUnavailable && (
            <span className="text-xs text-muted-foreground sm:mr-auto">
              {language === 'it'
                ? 'Analisi AI non disponibile. Puoi comunque procedere alla pubblicazione.'
                : language === 'fr'
                ? 'Révision IA indisponible. Vous pouvez tout de même soumettre à publication.'
                : language === 'de'
                ? 'KI-Analyse nicht verfügbar. Sie können trotzdem zur Veröffentlichung fortfahren.'
                : 'AI review unavailable. You can still proceed to publication.'}
            </span>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isExporting || isPreviewing}
          >
            {t.exportDialog.cancel}
          </Button>
          {isPdfFormat && (
            <Button
              type="button"
              variant="outline"
              onClick={handlePreview}
              disabled={isExporting || isPreviewing || pdfNotReady}
            >
              {isPreviewing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t.exportDialog.previewGenerating}
                </>
              ) : (
                <>
                  <Eye className="mr-2 h-4 w-4" />
                  {t.exportDialog.previewAction}
                </>
              )}
            </Button>
          )}
          <Button
            type="button"
            onClick={handleExport}
            disabled={downloadDisabled || isPreviewing}
          >
            {isExporting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t.exportDialog.exporting}
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                {t.exportDialog.export}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
