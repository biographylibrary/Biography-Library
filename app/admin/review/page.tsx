'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ClipboardList, ExternalLink, CircleCheck as CheckCircle, Circle as XCircle, Inbox, ChevronDown, ChevronRight, RefreshCw, TriangleAlert as AlertTriangle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { sendAuthorEmailFromClient } from '@/lib/client/send-author-email';
import { toast } from 'sonner';
import { AdminBiographyActionError, runAdminBiographyAction } from '@/lib/admin/biography-actions-client';
import { fetchWithAgentAuth } from '@/lib/auth-token';
import { passageSeverity, photoLabel, type StoredPassage } from '@/lib/review/highlight';
import { fetchMyReviewLanguages } from '@/lib/review/reviewer-languages';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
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
import { cn } from '@/lib/utils';

interface FlaggedPassage extends StoredPassage {
  text: string;
  section_key: string;
  reason: string;
}

type ReviewCause = 'flagged' | 'check_failed' | 'text_changed' | 'incomplete' | 'photos_unchecked' | 'author_request' | 'after_request';

interface ModerationReport {
  id: string;
  ai_analysis: {
    summary?: string;
    flagged_passages?: FlaggedPassage[];
    cause?: ReviewCause;
    language_match?: boolean;
  } | null;
  ai_violation_level: number | null;
  status: string;
  assigned_to: string | null;
}

interface ReviewBiography {
  id: string;
  title: string;
  author_name: string;
  author_id: string;
  record_language_tag: string | null;
  biography_type: string | null;
  slug: string | null;
  updated_at: string;
  reviewed_by: string | null;
  ai_screening_status: string | null;
  report: ModerationReport | null;
  assignee: string | null;
}

/** Il controllo automatico dura minuti: oltre questo tempo si può ripetere. */
const CHECK_STALE_MS = 30 * 60 * 1000;

const isChecking = (bio: ReviewBiography) =>
  bio.ai_screening_status === 'pending' &&
  Date.now() - Date.parse(bio.updated_at) < CHECK_STALE_MS;

/** Perché serve una persona: dal caso, oppure dallo stato per i casi aperti prima di questa versione. */
function causeOf(bio: ReviewBiography): ReviewCause {
  const analysis = bio.report?.ai_analysis;
  if (analysis?.cause) return analysis.cause;
  if ((analysis?.flagged_passages?.length ?? 0) > 0) return 'flagged';
  return bio.ai_screening_status === 'flagged' ? 'flagged' : 'check_failed';
}

type PassageDecision = 'approved' | 'rejected';

type PendingAction =
  | { type: 'approve'; bio: ReviewBiography }
  | { type: 'reject'; bio: ReviewBiography; reason: string; rejectedPassages: { section_key: string; ai_reason: string }[] };

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function SeverityBadge({ passage }: { passage: StoredPassage }) {
  const { t } = useTranslation();
  const severity = passageSeverity(passage);
  const label = [t.admin.reviewSeverity1, t.admin.reviewSeverity2, t.admin.reviewSeverity3][severity - 1];
  return (
    <Badge variant={severity === 3 ? 'danger' : 'warning'} className="text-xs">
      {label}
    </Badge>
  );
}

function ReviewQueueContent() {
  const { t } = useTranslation();
  const { user, role } = useAuth();
  const [items, setItems] = useState<ReviewBiography[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [myLanguages, setMyLanguages] = useState<string[]>([]);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [passageDecisions, setPassageDecisions] = useState<Record<string, Record<number, PassageDecision>>>({});

  const [rejectOpenId, setRejectOpenId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [conflictDialog, setConflictDialog] = useState<{ open: boolean; pendingAction: PendingAction | null }>({
    open: false,
    pendingAction: null,
  });
  /** Biografia in una lingua che chi decide non ha fra le sue: si chiede conferma prima di approvare. */
  const [languageDialog, setLanguageDialog] = useState<ReviewBiography | null>(null);
  const [linkedId] = useState(() =>
    typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('biography')
  );

  const load = useCallback(async (quiet = false) => {
    if (!user?.id) return;
    if (!quiet) setLoading(true);
    setLoadError(null);

    const languages = await fetchMyReviewLanguages(user.id);
    setMyLanguages(languages);

    const { data: bios, error } = await supabase
      .from('biographies')
      .select('id, title, author_name, user_id, record_language_tag, biography_type, slug, updated_at, reviewed_by, ai_screening_status')
      .eq('status', 'under_review')
      .order('updated_at', { ascending: true });

    if (error) {
      setLoadError(t.admin.reviewLoadError);
      setLoading(false);
      return;
    }

    const biographyList = (bios ?? []).map((b: any) => ({
      id: b.id,
      title: b.title ?? '',
      author_name: b.author_name ?? '',
      author_id: b.user_id,
      record_language_tag: b.record_language_tag ?? null,
      biography_type: b.biography_type ?? null,
      slug: b.slug ?? null,
      updated_at: b.updated_at,
      reviewed_by: b.reviewed_by ?? null,
      ai_screening_status: b.ai_screening_status ?? null,
      report: null as ModerationReport | null,
      assignee: null as string | null,
    }));

    const withReports = await Promise.all(
      biographyList.map(async (bio) => {
        const { data: report } = await supabase
          .from('moderation_reports')
          .select('id, ai_analysis, ai_violation_level, status, assigned_to')
          .eq('biography_id', bio.id)
          .eq('origin', 'screening')
          .in('status', ['unassigned', 'assigned', 'in_review'])
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        return { ...bio, report: (report as ModerationReport | null) ?? null };
      })
    );

    const assigneeIds = Array.from(
      new Set(withReports.map((b) => b.report?.assigned_to).filter((id): id is string => Boolean(id)))
    );
    const names = new Map<string, string>();
    if (assigneeIds.length > 0) {
      const { data: people } = await supabase.from('profiles').select('id, name').in('id', assigneeIds);
      for (const p of (people ?? []) as Array<{ id: string; name: string | null }>) names.set(p.id, p.name ?? '');
    }

    // Tutto ciò che aspetta una persona si vede, anche quando il controllo non ha segnalato frasi.
    // Chi è solo revisore vede le proprie lingue, i casi assegnati a sé e quelli che nessuno legge.
    setItems(
      withReports
        .map((b) => ({ ...b, assignee: names.get(b.report?.assigned_to ?? '') || null }))
        .filter(
          (b) =>
            role !== 'reviewer' ||
            b.report?.assigned_to === user.id ||
            b.report?.ai_analysis?.language_match === false ||
            languages.includes((b.record_language_tag ?? 'en').split('-')[0].toLowerCase())
        )
    );
    setLoading(false);
  }, [role, user?.id, t.admin.reviewLoadError]);

  useEffect(() => {
    void load();
  }, [load]);

  // Mentre un controllo è in corso l'elenco si aggiorna da solo.
  const checking = items.some(isChecking);
  useEffect(() => {
    if (!checking) return;
    const timer = setInterval(() => void load(true), 15_000);
    return () => clearInterval(timer);
  }, [checking, load]);

  // Arrivo da un'email o da una notifica: il caso si apre da solo.
  useEffect(() => {
    if (!linkedId || !items.some((b) => b.id === linkedId)) return;
    setExpandedId((current) => current ?? linkedId);
    document.getElementById(`review-${linkedId}`)?.scrollIntoView?.({ block: 'center' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linkedId, items.length]);

  const claimReview = useCallback(async (bioId: string) => {
    if (!user?.id) return;
    try {
      await runAdminBiographyAction(bioId, 'claim_review');
    } catch (err) {
      console.error('claim review failed:', err);
      return;
    }
    setItems((prev) =>
      prev.map((b) => (b.id === bioId ? { ...b, reviewed_by: user.id } : b))
    );
  }, [user?.id]);

  const handleExpand = useCallback((bio: ReviewBiography) => {
    const isExpanded = expandedId === bio.id;
    if (isExpanded) {
      setExpandedId(null);
    } else {
      setExpandedId(bio.id);
      claimReview(bio.id);
    }
  }, [expandedId, claimReview]);

  const handleOpenReject = useCallback((bio: ReviewBiography) => {
    setRejectOpenId(bio.id);
    setRejectReason('');
    setReasonError('');
    claimReview(bio.id);
  }, [claimReview]);

  const viewHref = (bio: ReviewBiography) => `/admin/review/${bio.id}/read`;

  const getFlaggedPassages = (bio: ReviewBiography): FlaggedPassage[] => {
    const passages = bio.report?.ai_analysis?.flagged_passages ?? [];
    return [...passages].sort((a, b) => passageSeverity(b) - passageSeverity(a));
  };

  const retryCheck = async (bio: ReviewBiography) => {
    setActionLoading(bio.id);
    const res = await fetchWithAgentAuth('/api/review/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ biographyId: bio.id }),
    }).catch(() => null);
    setActionLoading(null);
    if (!res?.ok) {
      const body = await res?.json().catch(() => null);
      toast.error(body?.error === 'missing_cover' ? t.admin.reviewRetryNoCover : t.admin.reviewRetryError);
      return;
    }
    toast.success(t.admin.reviewRetryStarted);
    await load(true);
  };

  const hasAiReport = (bio: ReviewBiography): boolean => {
    return getFlaggedPassages(bio).length > 0;
  };

  const getPassageDecisionsForBio = (bioId: string) =>
    passageDecisions[bioId] ?? {};

  const allPassagesDecided = (bio: ReviewBiography): boolean => {
    const passages = getFlaggedPassages(bio);
    if (passages.length === 0) return true;
    const decisions = getPassageDecisionsForBio(bio.id);
    return passages.every((_, idx) => decisions[idx] !== undefined);
  };

  const anyPassageRejected = (bio: ReviewBiography): boolean => {
    const decisions = getPassageDecisionsForBio(bio.id);
    return Object.values(decisions).some((d) => d === 'rejected');
  };

  const setPassageDecision = (bioId: string, idx: number, decision: PassageDecision) => {
    setPassageDecisions((prev) => ({
      ...prev,
      [bioId]: {
        ...(prev[bioId] ?? {}),
        [idx]: decision,
      },
    }));
  };

  const checkOwnership = async (bioId: string): Promise<'owned' | 'conflict' | 'free'> => {
    const { data } = await supabase
      .from('biographies')
      .select('reviewed_by')
      .eq('id', bioId)
      .maybeSingle();

    if (!data) return 'owned';
    if (!data.reviewed_by) return 'free';
    if (data.reviewed_by === user?.id) return 'owned';
    return 'conflict';
  };

  const executeApprove = async (bio: ReviewBiography, force = false) => {
    setActionLoading(bio.id);

    let error: unknown = null;
    try {
      await runAdminBiographyAction(bio.id, 'approve');
    } catch (err) {
      error = err;
    }

    if (error) {
      setActionLoading(null);
      const code = error instanceof AdminBiographyActionError ? error.code : null;
      toast.error(
        code === 'text_changed_since_screening' || code === 'no_screening_record'
          ? t.admin.reviewNeedsNewCheck
          : t.admin.reviewApproveError
      );
      return;
    }

    if (bio.report?.id) {
      await supabase
        .from('moderation_reports')
        .update({ status: 'decided', decision: 'publish', decided_at: new Date().toISOString(), reviewed_by: user?.id ?? null, reviewed_at: new Date().toISOString() })
        .eq('id', bio.report.id);
    } else {
      await supabase
        .from('moderation_reports')
        .update({ status: 'decided', decision: 'publish', decided_at: new Date().toISOString(), reviewed_by: user?.id ?? null, reviewed_at: new Date().toISOString() })
        .eq('biography_id', bio.id)
        .in('status', ['unassigned', 'assigned', 'in_review']);
    }

    const notified = await sendAuthorEmailFromClient({
      userId: bio.author_id,
      templateId: 'publication_published',
      biographyId: bio.id,
    });
    if (!notified) toast.error(t.admin.reviewNotifyError);
    setItems((prev) => prev.filter((b) => b.id !== bio.id));
    setActionLoading(null);
  };

  const executeReject = async (
    bio: ReviewBiography,
    reason: string,
    rejectedPassages: { section_key: string; ai_reason: string }[],
    force = false
  ) => {
    setActionLoading(bio.id);

    let error: unknown = null;
    try {
      await runAdminBiographyAction(bio.id, 'reject');
    } catch (err) {
      error = err;
    }

    if (error) {
      setActionLoading(null);
      toast.error(t.admin.reviewRejectError);
      return;
    }

    if (bio.report?.id) {
      await supabase
        .from('moderation_reports')
        .update({
          status: 'decided',
          decision: 'request_edit',
          decided_at: new Date().toISOString(),
          reviewed_by: user?.id ?? null,
          reviewed_at: new Date().toISOString(),
          moderator_notes: { rejectedPassages, note: reason },
        })
        .eq('id', bio.report.id);
    } else {
      await supabase
        .from('moderation_reports')
        .update({
          status: 'decided',
          decision: 'request_edit',
          decided_at: new Date().toISOString(),
          reviewed_by: user?.id ?? null,
          reviewed_at: new Date().toISOString(),
          moderator_notes: { rejectedPassages, note: reason },
        })
        .eq('biography_id', bio.id)
        .in('status', ['unassigned', 'assigned', 'in_review']);
    }

    // La frase iniziale la mette il server nella lingua dell'autore; qui solo nota e motivi.
    const notificationMessage = [reason, ...rejectedPassages.map((p) => `- ${p.ai_reason}`)].join('\n');

    const notified = await sendAuthorEmailFromClient({
      userId: bio.author_id,
      templateId: 'publication_returned',
      biographyId: bio.id,
      vars: { reviewerMessage: reason },
      notificationMessage,
    });
    if (!notified) toast.error(t.admin.reviewNotifyError);
    setItems((prev) => prev.filter((b) => b.id !== bio.id));
    setRejectOpenId(null);
    setRejectReason('');
    setActionLoading(null);
  };

  const handleApprove = async (bio: ReviewBiography, languageConfirmed = false) => {
    const language = (bio.record_language_tag ?? 'en').split('-')[0].toLowerCase();
    if (!languageConfirmed && !myLanguages.includes(language)) {
      setLanguageDialog(bio);
      return;
    }
    const ownership = await checkOwnership(bio.id);
    if (ownership === 'conflict') {
      setConflictDialog({ open: true, pendingAction: { type: 'approve', bio } });
      return;
    }
    await executeApprove(bio);
  };

  const handleApproveFromExpanded = async (bio: ReviewBiography) => {
    await claimReview(bio.id);
    await handleApprove(bio);
  };

  const cancelReject = () => {
    setRejectOpenId(null);
    setRejectReason('');
    setReasonError('');
  };

  const getRejectedPassages = (bio: ReviewBiography) => {
    const passages = getFlaggedPassages(bio);
    const decisions = getPassageDecisionsForBio(bio.id);
    return passages.filter((_, idx) => decisions[idx] === 'rejected');
  };

  const handleConfirmReject = async (bio: ReviewBiography) => {
    if (rejectReason.trim().length < 10) {
      setReasonError(t.admin.reviewReasonRequired);
      return;
    }

    const reason = rejectReason.trim();
    const rejectedPassages = getRejectedPassages(bio).map((p) => ({
      section_key: p.section_key,
      ai_reason: p.reason,
    }));

    const ownership = await checkOwnership(bio.id);
    if (ownership === 'conflict') {
      setConflictDialog({
        open: true,
        pendingAction: { type: 'reject', bio, reason, rejectedPassages },
      });
      return;
    }

    await executeReject(bio, reason, rejectedPassages);
  };

  const handleConflictProceed = async () => {
    const action = conflictDialog.pendingAction;
    setConflictDialog({ open: false, pendingAction: null });
    if (!action) return;

    if (action.type === 'approve') {
      await executeApprove(action.bio, true);
    } else {
      await executeReject(action.bio, action.reason, action.rejectedPassages, true);
    }
  };

  const handleConflictCancel = () => {
    setConflictDialog({ open: false, pendingAction: null });
  };

  const causeLabels: Record<ReviewCause, string> = {
    flagged: t.admin.reviewCauseFlagged,
    check_failed: t.admin.reviewCauseFailed,
    text_changed: t.admin.reviewCauseTextChanged,
    incomplete: t.admin.reviewCauseIncomplete,
    photos_unchecked: t.admin.reviewCausePhotos,
    author_request: t.admin.reviewCauseAuthor,
    after_request: t.admin.reviewCauseAfterRequest,
  };

  return (
    <>
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2.5 rounded-xl tone-warning shrink-0">
            <ClipboardList className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-serif tracking-tight text-foreground">
              {t.admin.reviewPageTitle}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">{t.admin.reviewPageSubtitle}</p>
          </div>
        </div>

        {loadError && (
          <div className="notice tone-danger mb-4 p-4 text-sm">
            {loadError}
          </div>
        )}

        {!loading && items.length === 0 && !loadError && (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <div className="p-5 rounded-2xl bg-muted/50">
              <Inbox className="h-10 w-10 text-muted-foreground" />
            </div>
            <h2 className="text-lg text-foreground">{t.admin.reviewEmpty}</h2>
            <p className="text-sm text-muted-foreground max-w-sm">{t.admin.reviewEmptySubtitle}</p>
          </div>
        )}

        {(loading || items.length > 0) && (
          <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-4 py-3 text-left text-muted-foreground w-6" />
                    <th className="px-4 py-3 text-left text-muted-foreground">{t.admin.reviewColTitle}</th>
                    <th className="px-4 py-3 text-left text-muted-foreground hidden md:table-cell">{t.admin.reviewColAuthor}</th>
                    <th className="px-4 py-3 text-left text-muted-foreground hidden lg:table-cell">{t.admin.reviewColLanguage}</th>
                    <th className="px-4 py-3 text-left text-muted-foreground hidden lg:table-cell">{t.admin.reviewColType}</th>
                    <th className="px-4 py-3 text-left text-muted-foreground hidden sm:table-cell">{t.admin.reviewColSubmitted}</th>
                    <th className="px-4 py-3 text-center text-muted-foreground">{t.admin.reviewColRead}</th>
                    <th className="px-4 py-3 text-right text-muted-foreground">{t.admin.reviewColActions}</th>
                  </tr>
                </thead>
                {loading ? (
                  <tbody className="divide-y divide-border">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        <td className="px-4 py-3"><div className="h-4 w-4 bg-muted rounded animate-pulse" /></td>
                        <td className="px-4 py-3"><div className="h-4 w-44 bg-muted rounded animate-pulse" /></td>
                        <td className="px-4 py-3 hidden md:table-cell"><div className="h-4 w-32 bg-muted rounded animate-pulse" /></td>
                        <td className="px-4 py-3 hidden lg:table-cell"><div className="h-4 w-16 bg-muted rounded animate-pulse" /></td>
                        <td className="px-4 py-3 hidden lg:table-cell"><div className="h-4 w-24 bg-muted rounded animate-pulse" /></td>
                        <td className="px-4 py-3 hidden sm:table-cell"><div className="h-4 w-24 bg-muted rounded animate-pulse" /></td>
                        <td className="px-4 py-3"><div className="h-8 w-8 bg-muted rounded animate-pulse mx-auto" /></td>
                        <td className="px-4 py-3"><div className="h-8 w-40 bg-muted rounded animate-pulse ml-auto" /></td>
                      </tr>
                    ))}
                  </tbody>
                ) : (
                  items.map((bio) => {
                    const passages = getFlaggedPassages(bio);
                    const isAiReview = hasAiReport(bio);
                    const isExpanded = expandedId === bio.id;
                    const decisions = getPassageDecisionsForBio(bio.id);
                    const decided = allPassagesDecided(bio);
                    const hasRejected = anyPassageRejected(bio);
                    const cause = causeOf(bio);
                    const inProgress = isChecking(bio);
                    const takenByOther = bio.reviewed_by !== null && bio.reviewed_by !== user?.id;

                    return (
                      <tbody key={bio.id} id={`review-${bio.id}`} className="border-b border-border last:border-b-0">
                        <tr
                          className={cn(
                            'hover:bg-muted/30 transition-colors',
                            (rejectOpenId === bio.id || isExpanded) && 'bg-muted/20'
                          )}
                        >
                          <td className="px-4 py-3 w-6">
                            {isAiReview && (
                              <button
                                onClick={() => handleExpand(bio)}
                                className="text-muted-foreground hover:text-foreground transition-colors"
                                aria-label={isExpanded ? t.admin.reviewCollapse : t.admin.reviewExpand}
                                aria-expanded={isExpanded}
                              >
                                {isExpanded
                                  ? <ChevronDown className="h-4 w-4" />
                                  : <ChevronRight className="h-4 w-4" />}
                              </button>
                            )}
                          </td>
                          <td className="px-4 py-3 max-w-[200px]">
                            <span className="text-foreground truncate block">
                              {bio.title.slice(0, 50)}{bio.title.length > 50 ? '…' : ''}
                            </span>
                            <span className="text-xs text-foreground mt-0.5 block">
                              {inProgress
                                ? t.admin.reviewChecking
                                : isAiReview
                                  ? `${passages.length} ${t.admin.reviewFlaggedPassages}`
                                  : causeLabels[cause]}
                            </span>
                            {bio.report?.ai_analysis?.language_match === false && (
                              <Badge variant="warning" className="text-xs mt-1">
                                {t.admin.reviewNoReader}
                              </Badge>
                            )}
                            {!inProgress && (
                              <span className="text-xs text-muted-foreground mt-0.5 block">
                                {bio.assignee
                                  ? t.admin.reviewAssignedTo.replace('{name}', bio.assignee)
                                  : bio.report?.assigned_to
                                    ? null
                                    : t.admin.reviewUnassigned}
                              </span>
                            )}
                            {takenByOther && (
                              <span className="inline-flex items-center gap-1 text-xs text-brand-wine dark:text-brand-beigeLight mt-0.5">
                                <AlertTriangle className="h-3 w-3" />
                                {t.admin.reviewInReviewLabel}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 hidden md:table-cell text-sm text-muted-foreground truncate max-w-[160px]">
                            {bio.author_name || '—'}
                          </td>
                          <td className="px-4 py-3 hidden lg:table-cell text-xs text-muted-foreground uppercase tracking-wide">
                            {bio.record_language_tag ?? '—'}
                          </td>
                          <td className="px-4 py-3 hidden lg:table-cell text-xs text-muted-foreground">
                            {bio.biography_type === 'memorial'
                              ? t.admin.bioTypeDeceased
                              : t.admin.bioTypeAutobiography}
                          </td>
                          <td className="px-4 py-3 hidden sm:table-cell text-xs text-muted-foreground">
                            {fmtDate(bio.updated_at)}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Link
                              href={viewHref(bio)}
                              className="inline-flex items-center justify-center h-8 w-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                              title={t.admin.reviewColRead}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Link>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {inProgress ? null : !isAiReview ? (
                              <div className="flex items-center justify-end gap-2 flex-wrap">
                                {cause !== 'flagged' && cause !== 'after_request' && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 text-xs gap-1.5"
                                    disabled={actionLoading === bio.id}
                                    onClick={() => void retryCheck(bio)}
                                  >
                                    <RefreshCw className="h-3.5 w-3.5" />
                                    {t.admin.reviewRetry}
                                  </Button>
                                )}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-8 text-xs gap-1.5 border-brand-greenDark/40 text-brand-greenDark hover:bg-brand-greenLight/40 hover:text-brand-ink dark:border-brand-greenLight dark:text-brand-greenLight dark:hover:bg-brand-greenLight/10"
                                  disabled={actionLoading === bio.id}
                                  onClick={() => handleApprove(bio)}
                                >
                                  <CheckCircle className="h-3.5 w-3.5" />
                                  {t.admin.reviewApprove}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-8 text-xs gap-1.5 border-brand-wine/40 text-brand-wineDark hover:bg-brand-wine/10 hover:text-brand-wineDark dark:border-brand-wine/50 dark:text-brand-beigeLight dark:hover:bg-brand-wine/20"
                                  disabled={actionLoading === bio.id}
                                  onClick={() =>
                                    rejectOpenId === bio.id ? cancelReject() : handleOpenReject(bio)
                                  }
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                  {t.admin.reviewReject}
                                </Button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-end gap-2">
                                {decided && !hasRejected && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 text-xs gap-1.5 border-brand-greenDark/40 text-brand-greenDark hover:bg-brand-greenLight/40 hover:text-brand-ink dark:border-brand-greenLight dark:text-brand-greenLight dark:hover:bg-brand-greenLight/10"
                                    disabled={actionLoading === bio.id}
                                    onClick={() => handleApproveFromExpanded(bio)}
                                  >
                                    <CheckCircle className="h-3.5 w-3.5" />
                                    {t.admin.reviewApprove}
                                  </Button>
                                )}
                                {decided && hasRejected && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 text-xs gap-1.5 border-brand-wine/40 text-brand-wineDark hover:bg-brand-wine/10 hover:text-brand-wineDark dark:border-brand-wine/50 dark:text-brand-beigeLight dark:hover:bg-brand-wine/20"
                                    disabled={actionLoading === bio.id}
                                    onClick={() =>
                                      rejectOpenId === bio.id ? cancelReject() : handleOpenReject(bio)
                                    }
                                  >
                                    <XCircle className="h-3.5 w-3.5" />
                                    {t.admin.reviewReject}
                                  </Button>
                                )}
                                {!decided && (
                                  <span className="text-xs text-muted-foreground italic">
                                    {t.admin.reviewPassagesRemaining.replace(
                                      '{count}',
                                      String(passages.length - Object.keys(decisions).length)
                                    )}
                                  </span>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>

                        {isAiReview && isExpanded && (
                          <tr>
                            <td colSpan={8} className="px-6 pb-5 pt-2 bg-muted/10">
                              {decided && (
                                <p className="text-xs text-brand-greenDark dark:text-brand-greenLight mb-3">
                                  {t.admin.reviewAllPassagesReviewed}
                                </p>
                              )}
                              <Link href={viewHref(bio)} className="inline-block text-sm underline mb-3">
                                {t.admin.reviewOpenText}
                              </Link>
                              <div className="space-y-3">
                                {passages.map((passage, idx) => {
                                  const decision = decisions[idx];
                                  return (
                                    <div
                                      key={idx}
                                      className={cn(
                                        'rounded-lg border p-4 transition-colors',
                                        decision === 'approved' && 'tone-success',
                                        decision === 'rejected' && 'tone-danger',
                                        !decision && 'border border-border bg-background'
                                      )}
                                    >
                                      <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
                                        <span className="text-xs text-muted-foreground uppercase tracking-wide">
                                          {passage.section_key && passage.section_key !== 'unknown'
                                            ? photoLabel(passage.section_key, { photo: t.editor.authorCheck.photo, cover: t.editor.authorCheck.cover }) ??
                                              (t.admin.reviewBlocks as Record<string, string>)[passage.section_key] ??
                                              (t.sectionTitles as Record<string, string>)[passage.section_key] ??
                                              passage.section_key
                                            : null}
                                        </span>
                                        <SeverityBadge passage={passage} />
                                      </div>

                                      {passage.text?.trim() ? (
                                        <blockquote className="border-l-2 border-brand-mustardDark dark:border-brand-mustardLight pl-3 my-2 text-sm text-foreground italic leading-relaxed">
                                          {passage.text.length > 400
                                            ? passage.text.slice(0, 400) + '…'
                                            : passage.text}
                                        </blockquote>
                                      ) : (
                                        <p className="my-2 text-sm">
                                          {passage.media_id ? t.admin.reviewPhotoFlagged : t.admin.reviewPassageNoText}
                                        </p>
                                      )}

                                      <p className="text-xs text-muted-foreground mt-2">
                                        <span className="text-foreground">{t.admin.reviewAiReason}:</span>{' '}
                                        {passage.reason}
                                      </p>

                                      {!decision && (
                                        <div className="flex items-center gap-2 mt-3">
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            className="h-7 text-xs gap-1.5 border-brand-greenDark/40 text-brand-greenDark hover:bg-brand-greenLight/40 hover:text-brand-ink dark:border-brand-greenLight dark:text-brand-greenLight dark:hover:bg-brand-greenLight/10"
                                            onClick={() => setPassageDecision(bio.id, idx, 'approved')}
                                          >
                                            <CheckCircle className="h-3 w-3" />
                                            {t.admin.reviewApprovePassage}
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            className="h-7 text-xs gap-1.5 border-brand-wine/40 text-brand-wineDark hover:bg-brand-wine/10 hover:text-brand-wineDark dark:border-brand-wine/50 dark:text-brand-beigeLight dark:hover:bg-brand-wine/20"
                                            onClick={() => setPassageDecision(bio.id, idx, 'rejected')}
                                          >
                                            <XCircle className="h-3 w-3" />
                                            {t.admin.reviewRejectPassage}
                                          </Button>
                                        </div>
                                      )}

                                      {decision && (
                                        <div className="flex items-center gap-2 mt-3">
                                          <span className={cn(
                                            'text-xs',
                                            decision === 'approved' ? 'text-brand-greenDark dark:text-brand-greenLight' : 'text-brand-wine dark:text-brand-beigeLight'
                                          )}>
                                            {decision === 'approved' ? t.admin.reviewPassageApproved : t.admin.reviewPassageRejected}
                                          </span>
                                          <button
                                            className="text-xs text-muted-foreground underline hover:text-foreground"
                                            onClick={() => {
                                              setPassageDecisions((prev) => {
                                                const copy = { ...prev[bio.id] };
                                                delete copy[idx];
                                                return { ...prev, [bio.id]: copy };
                                              });
                                            }}
                                          >
                                            {t.admin.reviewUndo}
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </td>
                          </tr>
                        )}

                        {rejectOpenId === bio.id && (
                          <tr>
                            <td colSpan={8} className="px-6 pb-5 pt-3 bg-muted/10">
                              <div className="max-w-xl space-y-3">
                                <div className="space-y-1.5">
                                  <Label htmlFor={`reason-${bio.id}`} className="text-sm">
                                    {t.admin.reviewReasonLabel}
                                  </Label>
                                  <Textarea
                                    id={`reason-${bio.id}`}
                                    placeholder={t.admin.reviewReasonPlaceholder}
                                    value={rejectReason}
                                    onChange={(e) => {
                                      setRejectReason(e.target.value);
                                      if (reasonError) setReasonError('');
                                    }}
                                    rows={3}
                                    className="resize-none text-sm"
                                  />
                                  {reasonError && (
                                    <p className="text-xs text-destructive">{reasonError}</p>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    className="h-8 text-xs"
                                    disabled={actionLoading === bio.id}
                                    onClick={() => handleConfirmReject(bio)}
                                  >
                                    {t.admin.reviewConfirmReject}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 text-xs"
                                    disabled={actionLoading === bio.id}
                                    onClick={cancelReject}
                                  >
                                    {t.admin.reviewCancelReject}
                                  </Button>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    );
                  })
                )}
              </table>
            </div>
          </div>
        )}

      <AlertDialog open={conflictDialog.open} onOpenChange={(open) => !open && handleConflictCancel()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-foreground" />
              {t.admin.reviewConflictTitle}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t.admin.reviewConflictDescription}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleConflictCancel}>{t.admin.reviewConflictCancel}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConflictProceed}
              className="bg-brand-wine hover:bg-brand-wineDark text-brand-paper"
            >
              {t.admin.reviewConflictProceed}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={languageDialog !== null} onOpenChange={(open) => !open && setLanguageDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.admin.reviewLanguageTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.admin.reviewLanguageText.replace('{language}', languageDialog?.record_language_tag ?? 'en')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.admin.reviewConflictCancel}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const bio = languageDialog;
                setLanguageDialog(null);
                if (bio) void handleApprove(bio, true);
              }}
            >
              {t.admin.reviewLanguageProceed}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export default function AdminReviewPage() {
  return <ReviewQueueContent />;
}
