'use client';

import { useState, useEffect } from 'react';
import { isReaderReport, type FlaggedPassage, type ModerationReport, type StaffDecision } from '@/lib/moderation/types';
import { takeOwnership, claimReportReview, submitDecision, saveModeratorNotes } from '@/lib/moderation/moderation-actions';
import { blockedReason } from '@/lib/admin/blocked-reason';
import { fetchWithAgentAuth } from '@/lib/auth-token';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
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
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { BiographyStatusBadge } from './BiographyStatusBadge';
import { blockLabel } from './block-label';
import { ReportTypeBadge } from './ReportTypeBadge';
import { ReportStatusBadge } from './ReportStatusBadge';
import { ExternalLink, TriangleAlert as AlertTriangle, FileText, MessageSquare, BookOpen, CircleAlert as AlertCircle } from 'lucide-react';

interface ModerationDetailPanelProps {
  report: ModerationReport | null;
  onClose: () => void;
  onRefresh: () => void;
}

type DialogType = 'approve' | 'publishWarning' | 'return' | 'remove' | null;

/** Che cosa significa ciascun pulsante. Il nuovo stato della scheda lo ricava il server. */
function decisionFor(type: NonNullable<DialogType>, readerReportOnPublished: boolean): StaffDecision {
  switch (type) {
    case 'approve':
      return readerReportOnPublished ? 'no_action' : 'publish';
    case 'publishWarning':
      return 'publish_warning';
    case 'return':
      return 'request_edit';
    case 'remove':
      return 'removed';
  }
}

export function ModerationDetailPanel({ report, onClose, onRefresh }: ModerationDetailPanelProps) {
  const { t } = useTranslation();
  const { user } = useAuth();

  const [submitting, setSubmitting] = useState(false);
  const [dialog, setDialog] = useState<DialogType>(null);
  const [returnMessage, setReturnMessage] = useState('');
  const [notes, setNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);
  const [lockWarning, setLockWarning] = useState<string | null>(null);
  const [conflictError, setConflictError] = useState(false);

  useEffect(() => {
    if (!report || !user) return;

    setNotes(report.moderator_notes?.text ?? '');
    setNotesSaved(false);
    setDialog(null);
    setReturnMessage('');
    setLockWarning(null);
    setConflictError(false);

    if (report.status !== 'in_review' && report.status !== 'assigned') return;

    const assignedId = report.assigned_moderator_id ?? report.assigned_to;
    if (assignedId && assignedId !== user.id) return;

    claimReportReview(report.id).then((result) => {
      if (!result.claimed && result.error === null) {
        const name = result.claimedByName ?? t.admin.reportLockedByOtherFallback;
        setLockWarning(t.admin.reportLockedByOther.replace('{name}', name));
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-run only when report id changes (avoid duplicate claimReview on unrelated reference updates)
  }, [report?.id]);

  if (!report) return null;

  const moderatorId = report.assigned_moderator_id ?? report.assigned_to;
  const isAssignedToMe = moderatorId === user?.id;
  const isUnassigned = report.status === 'unassigned';
  const isDecided = report.status === 'decided';
  const needsTakeOwnership =
    isUnassigned || (report.status === 'assigned' && isAssignedToMe);
  const canAct =
    !isDecided &&
    !lockWarning &&
    (isUnassigned ||
      (isAssignedToMe && (report.status === 'in_review' || report.status === 'assigned')));

  const flaggedPassages: FlaggedPassage[] = Array.isArray(report.ai_analysis?.flagged_passages)
    ? report.ai_analysis.flagged_passages
    : [];
  const hasUserReportContent =
    report.reporter_id != null || Boolean(report.description?.trim());
  const readerReportOnPublished = isReaderReport(report) && report.biography_status === 'published';

  function formatReportDate(iso: string) {
    return new Date(iso).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  async function handleTakeOwnership() {
    if (!user) return;
    setSubmitting(true);
    const { error, conflict } = await takeOwnership(report!.id);
    setSubmitting(false);
    if (error) {
      toast.error(conflict ? t.admin.assignedToOther : t.admin.moderationActionError);
    }
    onRefresh();
  }

  async function decideAppeal(outcome: 'upheld' | 'rejected') {
    if (!report) return;
    setSubmitting(true);
    try {
      const res = await fetchWithAgentAuth('/api/admin/moderation/appeal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportId: report.id, outcome }),
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: null }));
        toast.error(blockedReason(t, error) ?? t.admin.moderationActionError);
        // Già deciso o cambiato da altri: qui serve la situazione di adesso.
        if (res.status === 409) onRefresh();
        return;
      }
      toast.success(t.admin.bioActionSuccess);
      onRefresh();
    } catch {
      toast.error(t.admin.moderationActionError);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDecision(type: DialogType) {
    if (!type || !user || !report) return;
    setSubmitting(true);
    setConflictError(false);

    const result = await submitDecision({
      reportId: report.id,
      decision: decisionFor(type, readerReportOnPublished),
      expectedStatus: report.biography_status,
      note: type === 'return' ? returnMessage.trim() : undefined,
    });

    setSubmitting(false);

    if (result.conflict) {
      setConflictError(true);
      setDialog(null);
      toast.error(t.admin.moderationConflictError);
      onRefresh();
      return;
    }

    if (result.error) {
      const reason = blockedReason(t, result.blocked);
      toast.error(reason ?? t.admin.moderationActionError, { description: reason ? undefined : result.error });
      return;
    }

    setDialog(null);

    if (!result.notified) toast.error(t.admin.reviewNotifyError);
    onRefresh();
    onClose();
  }

  async function handleSaveNotes() {
    if (!report) return;
    setSavingNotes(true);
    const { error } = await saveModeratorNotes(report.id, notes);
    setSavingNotes(false);
    if (error) {
      toast.error(t.toast.requestFailed);
      return;
    }
    setNotesSaved(true);
  }

  const bioUrl = `/biography/${report.biography_id}/view`;

  return (
    <>
      <Sheet open={!!report} onOpenChange={(open) => { if (!open) onClose(); }}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-xl overflow-y-auto flex flex-col gap-0 p-0"
        >
          <SheetHeader className="px-6 pt-6 pb-4 border-b border-border shrink-0">
            <div className="flex items-center justify-between">
              <SheetTitle className="text-base text-foreground">
                {t.admin.panelReportInfo}
              </SheetTitle>
              <ReportStatusBadge status={report.status} />
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto divide-y divide-border">
            {report.appeal_status === 'pending' && (
              <div className="px-6 py-4 flex flex-wrap gap-2">
                {report.appeal_reason && (
                  <p className="w-full text-sm whitespace-pre-wrap">
                    <span className="text-muted-foreground">{t.admin.appealReason}:</span>{' '}
                    {report.appeal_reason}
                  </p>
                )}
                <Button
                  disabled={submitting}
                  onClick={() => void decideAppeal('upheld')}
                >
                  {t.admin.appealUphold}
                </Button>
                <Button
                  variant="outline"
                  disabled={submitting}
                  onClick={() => void decideAppeal('rejected')}
                >
                  {t.admin.appealReject}
                </Button>
              </div>
            )}

            {(lockWarning || conflictError) && (
              <div className="px-6 py-4 space-y-2">
                {lockWarning && (
                  <div className="notice tone-warning flex items-start gap-3 px-4 py-3">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                    <p className="text-sm">{lockWarning}</p>
                  </div>
                )}
                {conflictError && (
                  <div className="notice tone-danger flex items-start gap-3 px-4 py-3">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                    <p className="text-sm">
                      {t.admin.moderationConflictError}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* SECTION 1 – Biography Info */}
            <section className="px-6 py-5 space-y-3">
              <h3 className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                <BookOpen className="h-3.5 w-3.5" />
                {t.admin.panelBiographyInfo}
              </h3>

              <div className="space-y-1">
                <p className="text-sm text-foreground leading-snug">
                  {report.biography_title ?? t.admin.unknownBiography}
                </p>
                <p className="text-xs text-muted-foreground">
                  {report.biography_author ?? t.admin.unknownAuthor}
                </p>
              </div>

              {report.biography_status && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{t.admin.biographyStatus}:</span>
                  <BiographyStatusBadge status={report.biography_status} />
                </div>
              )}

              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs gap-1.5"
                onClick={() => window.open(bioUrl, '_blank')}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                {t.admin.viewBiography}
              </Button>
            </section>

            {/* SECTION 2 – Report Info */}
            <section className="px-6 py-5 space-y-4">
              <h3 className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                <AlertTriangle className="h-3.5 w-3.5" />
                {t.admin.panelReportInfo}
              </h3>

              <div className="flex flex-wrap items-center gap-3">
                <ReportTypeBadge type={report.report_type} />
                {report.ai_violation_level != null && (
                  <span className="text-xs text-muted-foreground">
                    {t.admin.aiViolationLevel}: <span className="text-foreground">{report.ai_violation_level}</span>
                  </span>
                )}
              </div>

              {hasUserReportContent && (
                <div className="notice tone-warning space-y-2 p-4">
                  <p className="text-xs uppercase tracking-wider opacity-80">
                    {t.admin.userReportDetails}
                  </p>
                  {report.reporter_email && (
                    <p className="text-xs">
                      <span className="text-muted-foreground">{t.admin.reporterEmail}:</span>{' '}
                      <span className="text-foreground">{report.reporter_email}</span>
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    <span>{t.admin.reportedAt}:</span>{' '}
                    <span className="text-foreground">{formatReportDate(report.created_at)}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">{t.admin.reporterDetails}:</p>
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                    {report.description?.trim() ? report.description : t.admin.noReportDescription}
                  </p>
                </div>
              )}

              {report.ai_analysis?.summary && (
                <div className="space-y-1.5">
                  <p className="text-xs text-muted-foreground">{t.admin.aiSummaryFull}</p>
                  <p className="text-sm text-foreground leading-relaxed bg-muted/40 rounded-lg p-3">
                    {report.ai_analysis.summary}
                  </p>
                </div>
              )}

              {flaggedPassages.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">{t.admin.flaggedPassages}</p>
                <div className="space-y-2">
                    {flaggedPassages.map((fp, i) => (
                      <div
                        key={i}
                        className="notice tone-warning px-3 py-2.5 space-y-1"
                      >
                        {fp.section_key && (
                          <p className="text-xs text-foreground">
                            {blockLabel(fp.section_key, t)}
                          </p>
                        )}
                        <p className="text-xs text-foreground italic leading-relaxed">
                          {`\u201C${fp.text}\u201D`}
                        </p>
                        {fp.reason && (
                          <p className="text-xs text-muted-foreground">
                            <span>{t.admin.flaggedPassageReason}:</span> {fp.reason}
                          </p>
                        )}
                        {fp.level != null && (
                          <p className="text-xs text-muted-foreground">
                            <span>{t.admin.flaggedPassageLevel}:</span> {fp.level}
                          </p>
                        )}
                      </div>
                    ))}
                </div>
              </div>
              )}

            </section>

            {/* SECTION 3 – Moderator Actions */}
            <section className="px-6 py-5 space-y-3">
              <h3 className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                <MessageSquare className="h-3.5 w-3.5" />
                {t.admin.panelActions}
              </h3>

              {isDecided && (
                <p className="text-xs text-muted-foreground italic">
                  {t.admin.moderationDecision}:{' '}
                  <span className="text-foreground">
                    {t.admin.moderationDecisions[report.decision ?? ''] ?? report.decision}
                  </span>
                </p>
              )}

              {needsTakeOwnership && (
                <Button
                  className="w-full"
                  onClick={handleTakeOwnership}
                  disabled={submitting}
                >
                  {submitting ? t.admin.takingOwnership : t.admin.takeOwnership}
                </Button>
              )}

              {(report.status === 'in_review' || report.status === 'assigned') &&
                !isAssignedToMe &&
                moderatorId && (
                <p className="text-xs text-muted-foreground italic">{t.admin.assignedToOther}</p>
              )}

              {canAct && (
                <div className="space-y-2">
                  {readerReportOnPublished && (
                    <p className="text-xs text-muted-foreground leading-relaxed rounded-lg bg-muted/40 px-3 py-2">
                      {t.admin.moderationReaderReportHint}
                    </p>
                  )}

                  <Button
                    className="w-full bg-brand-greenDark hover:bg-brand-ink text-brand-paper"
                    onClick={() => setDialog('approve')}
                    disabled={submitting}
                  >
                    {readerReportOnPublished ? t.admin.dismissReportKeepPublished : t.admin.approveAndPublish}
                  </Button>

                  <Button
                    className="w-full bg-brand-mustardDark hover:bg-brand-mustardDark/90 text-brand-ink"
                    onClick={() => setDialog('publishWarning')}
                    disabled={submitting}
                  >
                    {t.admin.publishWithWarning}
                  </Button>

                  <div className="space-y-2">
                    <Textarea
                      value={returnMessage}
                      onChange={(e) => setReturnMessage(e.target.value)}
                      aria-label={t.admin.messageToAuthorPlaceholder}
                      placeholder={t.admin.messageToAuthorPlaceholder}
                      rows={3}
                      className="text-sm resize-none"
                    />
                    <Button
                      variant="outline"
                      className="w-full border-brand-mustardDark text-brand-ink hover:bg-brand-mustardLight/50 dark:border-brand-mustardLight dark:text-brand-beigeLight dark:hover:bg-brand-mustardDark/30"
                      onClick={() => {
                        if (returnMessage.trim()) setDialog('return');
                      }}
                      disabled={submitting || !returnMessage.trim()}
                    >
                      {readerReportOnPublished ? t.admin.confirmRequestRevision : t.admin.returnToAuthor}
                    </Button>
                  </div>

                  <Button
                    variant="outline"
                    className="w-full border-brand-wine text-brand-wineDark hover:bg-brand-wine/10 dark:border-brand-wine dark:text-brand-beigeLight dark:hover:bg-brand-wine/20"
                    onClick={() => setDialog('remove')}
                    disabled={submitting}
                  >
                    {t.admin.removeBiography}
                  </Button>
                </div>
              )}
            </section>

            {/* SECTION 4 – Internal Notes */}
            <section className="px-6 py-5 space-y-3">
              <h3 className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                <FileText className="h-3.5 w-3.5" />
                {t.admin.panelInternalNotes}
              </h3>

              <Textarea
                value={notes}
                onChange={(e) => { setNotes(e.target.value); setNotesSaved(false); }}
                aria-label={t.admin.internalNotesPlaceholder}
                placeholder={t.admin.internalNotesPlaceholder}
                rows={4}
                className="text-sm resize-none"
              />

              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                onClick={handleSaveNotes}
                disabled={savingNotes}
              >
                {savingNotes ? t.admin.savingNotes : notesSaved ? t.admin.notesSaved : t.admin.saveNotes}
              </Button>
            </section>
          </div>
        </SheetContent>
      </Sheet>

      {/* Approve AlertDialog */}
      <AlertDialog open={dialog === 'approve'} onOpenChange={(o) => { if (!o) setDialog(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {readerReportOnPublished ? t.admin.confirmDismissReport : t.admin.confirmApprove}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {readerReportOnPublished ? t.admin.confirmDismissReportDetail : t.admin.confirmApproveDetail}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDialog(null)}>{t.admin.cancelAction}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-brand-greenDark hover:bg-brand-ink text-brand-paper"
              onClick={() => handleDecision('approve')}
            >
              {t.admin.confirmAction}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Publish with warning AlertDialog */}
      <AlertDialog open={dialog === 'publishWarning'} onOpenChange={(o) => { if (!o) setDialog(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.admin.confirmPublishWarning}</AlertDialogTitle>
            <AlertDialogDescription>{t.admin.confirmPublishWarningDetail}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDialog(null)}>{t.admin.cancelAction}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-brand-mustardDark hover:bg-brand-mustardDark/90 text-brand-ink"
              onClick={() => handleDecision('publishWarning')}
            >
              {t.admin.confirmAction}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Return to author AlertDialog */}
      <AlertDialog open={dialog === 'return'} onOpenChange={(o) => { if (!o) setDialog(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {readerReportOnPublished ? t.admin.confirmRequestRevision : t.admin.confirmReturn}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {readerReportOnPublished ? t.admin.confirmRequestRevisionDetail : t.admin.confirmReturnDetail}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDialog(null)}>{t.admin.cancelAction}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-brand-mustardDark hover:bg-brand-mustardDark/90 text-brand-ink"
              onClick={() => handleDecision('return')}
            >
              {t.admin.confirmAction}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Remove AlertDialog */}
      <AlertDialog open={dialog === 'remove'} onOpenChange={(o) => { if (!o) setDialog(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.admin.confirmRemove}</AlertDialogTitle>
            <AlertDialogDescription>{t.admin.confirmRemoveDetail}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDialog(null)}>{t.admin.cancelAction}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-brand-wineDark hover:bg-brand-wine text-brand-paper"
              onClick={() => handleDecision('remove')}
            >
              {t.admin.confirmAction}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </>
  );
}
