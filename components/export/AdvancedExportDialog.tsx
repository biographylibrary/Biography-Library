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
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Download, Loader as Loader2, Info, TriangleAlert as AlertTriangle, X, RefreshCw, FileWarning, Eye } from 'lucide-react';
import { bookPartTitle, type BookPart } from '@/lib/book-parts';
import type { BiographyData as PdfBiographyData } from '@/lib/pdf-export';
import {
  checkBiographyPdfReadiness,
  getPdfReadinessMessage,
  pdfError,
  pdfErrorMessage,
  type PdfReadinessIssue,
} from '@/lib/pdf-readiness';
import { fetchUmIdBaseUrl } from '@/lib/um-id-url-client';
import { resolveRecordLanguageTag } from '@/lib/record-language';
import {
  isPdfDraftLimitReached,
  PDF_DRAFT_MAX_ITERATION,
  shouldRecordPdfDraft,
  shouldShowPdfDraftWarning,
} from '@/lib/pdf-draft-constants';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { supabase } from '@/lib/supabase';
import {
  isFinalVersionSourceStatus,
  isReviewOrScreeningLockStatus,
  type BiographyPublicationStatus,
} from '@/lib/publication-state';

interface BiographyData extends PdfBiographyData {
  id: string;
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
  const { t } = useTranslation();
  const coverWarning = isEdition
    ? t.translate.coverMissingOnOriginal
    : t.exportDialog.noCoverPhotoWarning;
  const [format, setFormat] = useState<ExportFormat>('pdf-b5-standard');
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
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  // Ogni anteprima tiene in memoria un libro intero: si libera quando cambia, si chiude o si esce.
  useEffect(() => {
    if (previewUrl) return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);
  useEffect(() => {
    // Anche un'anteprima finita dopo la chiusura: alla riapertura mostrerebbe un testo vecchio.
    if (!open) setPreviewUrl(null);
  }, [open, previewUrl]);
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
    biographyId: biography.id,
    kind: 'preprint_check',
    enabled: open && biography.status === 'pdf_draft',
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
    import('@/lib/pdf-export')
      .then(({ findUnprintableCharacters }) => findUnprintableCharacters(biography))
      .then((found) => current && setUnprintable(found))
      .catch(() => current && setUnprintable([]));
    return () => {
      current = false;
    };
    // `biography` è un oggetto nuovo a ogni disegno: contano l'apertura e il formato.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isPdfFormat, biography.id]);

  const checkReadiness = useCallback(async () => {
    setReadinessStatus('checking');
    const result = await checkBiographyPdfReadiness(biography.id, true);
    setReadinessIssues(result.issues);
    setReadinessStatus(result.ok ? 'ready' : 'not-ready');
  }, [biography.id]);

  const fetchDraftState = useCallback(async () => {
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
    if (open && isPdfFormat) {
      checkReadiness();
      if (!isPublished) {
        fetchDraftState();
      }
    }
  }, [open, isPdfFormat, biography.id, checkReadiness, fetchDraftState, isPublished]);

  const bookOptions = (iteration: number | null) => ({ language: pdfLanguage, draftIteration: iteration });

  /** Il testo del file: quello aperto nell'editor, o la versione finale negli stati in cui vale quella. */
  const sheetText = () =>
    (biography.status &&
      isFinalVersionSourceStatus(biography.status as BiographyPublicationStatus) &&
      biography.final_version) ||
    biography.content_freeflow ||
    '';

  const readBookParts = async () => {
    const { loadBookParts } = await import('@/lib/permanence-bundle');
    return loadBookParts(supabase, biography.id).catch((cause) => {
      throw pdfError('BOOK_PARTS_UNAVAILABLE', cause);
    });
  };

  const exportWord = async () => {
    const { exportAsDOCX } = await import('@/lib/export-utils');
    const tag = resolveRecordLanguageTag(biography);
    const { front, back } = await readBookParts();
    const titled = (parts: BookPart[]) => parts.map((p) => ({ ...p, title: bookPartTitle(p.key, tag) }));
    await exportAsDOCX(
      { ...biography, content_freeflow: sheetText(), record_language_tag: tag },
      { front: titled(front), back: titled(back) }
    );
  };

  const exportPlainText = async () => {
    const [{ loadPermanenceRecord }, { downloadPermanencePlainText }] = await Promise.all([
      import('@/lib/permanence-bundle'),
      import('@/lib/permanence-text-export'),
    ]);
    const record = await loadPermanenceRecord(supabase, biography.id).catch((cause) => {
      throw pdfError('RECORD_UNAVAILABLE', cause);
    });
    if (!record) throw pdfError('RECORD_UNAVAILABLE');
    await downloadPermanencePlainText(
      {
        ...record,
        // Vale il testo aperto nell'editor, che può essere più nuovo di quello salvato.
        bio: { ...record.bio, biography_mode: 'freeflow', content_freeflow: sheetText() },
        bookParts: await readBookParts(),
      },
      await fetchUmIdBaseUrl()
    );
  };

  const showError = (error: unknown) => {
    const message = (error as Error | null)?.message;
    if (message === 'MISSING_COVER_PHOTO') {
      setReadinessStatus('not-ready');
      setReadinessIssues(['missing-cover']);
    }
    setExportError(pdfErrorMessage(error, t, coverWarning));
  };

  /** Vero se il file è stato davvero prodotto. */
  const performExport = async (iteration: number | null): Promise<boolean> => {
    setIsExporting(true);
    setExportError(null);
    try {
      if (format === 'txt') await exportPlainText();
      else if (format === 'docx') await exportWord();
      else {
        const { generateBiographyPDF } = await import('@/lib/pdf-export');
        await generateBiographyPDF(biography, bookOptions(iteration));
      }
      const keepOpenForDraftFlow = isPdfFormat && !isPublished && biography.status === 'pdf_draft';
      if (!keepOpenForDraftFlow) onOpenChange(false);
      return true;
    } catch (error) {
      showError(error);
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
    if (shouldRecordPdfDraft(biography.status)) {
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
    if (biography.status !== 'pdf_draft') return;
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
      const { generateBiographyPDF } = await import('@/lib/pdf-export');
      setPreviewUrl(await generateBiographyPDF(biography, { ...bookOptions(draftIteration), output: 'preview' }));
    } catch (error) {
      showError(error);
    } finally {
      setIsPreviewing(false);
    }
  };

  const formats: { value: ExportFormat; label: string }[] = [
    { value: 'pdf-b5-standard', label: t.exportDialog.pdfB5Standard },
    { value: 'txt', label: t.exportDialog.txtFormat },
    { value: 'docx', label: t.exportDialog.docxFormat },
  ];

  const reviewLocked =
    !!biographyStatus && isReviewOrScreeningLockStatus(biographyStatus as BiographyPublicationStatus);
  const pdfNotReady = isPdfFormat && readinessStatus === 'not-ready';
  const draftLimitExceeded = !isPublished && isPdfFormat && isPdfDraftLimitReached(draftIteration);
  const draftWarning = !isPublished && isPdfFormat && shouldShowPdfDraftWarning(draftIteration);
  const hasSeverity3RedFlag = (draftFeedback?.red_flags ?? []).some((f) => f.severity === 3);
  const downloadDisabled = isExporting || reviewLocked || pdfNotReady || draftLimitExceeded;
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
                  {getPdfReadinessMessage(issue, t, coverWarning)}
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
              className="-my-2 -mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center opacity-90 hover:opacity-100 transition-opacity"
              aria-label={t.errors.tryAgain}
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        )}

        {exportError && exportError !== coverWarning && (
          <div role="alert" className="notice tone-danger flex items-start gap-3 px-4 py-3">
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
                {formats.map((fmt) => (
                  <div key={fmt.value} className="flex items-start space-x-2">
                    <RadioGroupItem value={fmt.value} id={`format-${fmt.value}`} className="mt-0.5" />
                    <Label htmlFor={`format-${fmt.value}`} className="font-normal cursor-pointer">
                      {fmt.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
        </div>

        {previewUrl && (
          <div className="border border-border rounded-lg overflow-hidden flex flex-col" style={{ height: '420px' }}>
            <div className="flex items-center justify-between px-3 py-2 bg-muted/50 border-b border-border shrink-0">
              <span className="text-xs text-muted-foreground">{t.exportDialog.pdfPreview}</span>
              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                className="-my-2 -mr-3 inline-flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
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
