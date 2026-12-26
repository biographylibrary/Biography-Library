'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Snowflake } from 'lucide-react';
import { completionApplies } from '@/lib/completion-deadline';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { AdminBiographyActionError, runAdminBiographyAction } from '@/lib/admin/biography-actions-client';
import { blockedReason } from '@/lib/admin/blocked-reason';
import { fetchWithAgentAuth } from '@/lib/auth-token';
import type { ReviewBlock } from '@/lib/review/highlight';
import type { AdminBiographyAction } from '@/lib/server/admin-biography-actions';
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
import { Separator } from '@/components/ui/separator';
import { BiographyStatusBadge } from './BiographyStatusBadge';
import { blockLabel } from './block-label';

export interface AdminBiographyRow {
  id: string;
  title: string;
  author_name: string | null;
  author_id: string;
  author_email: string | null;
  type: string;
  status: string;
  visibility: string;
  share_token: string | null;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  is_frozen: boolean;
  completion_due_at?: string | null;
  translation_of?: string | null;
  frozen_reason?: string | null;
  ai_screening_status?: string | null;
  view_count: number;
}

/** L'anteprima mostra l'inizio: il testo intero si apre dal collegamento. */
const PREVIEW_BLOCKS = 6;

type ConfirmAction = 'force_publish' | 'set_draft' | 'remove' | 'restore' | 'freeze' | 'unfreeze' | null;

interface BiographyDetailPanelProps {
  biography: AdminBiographyRow | null;
  onClose: () => void;
  onRefresh: () => void;
}

function PrivacyBadge({ privacy }: { privacy: string }) {
  const { t } = useTranslation();
  const map: Record<string, { label: string; className: string }> = {
    private: { label: t.admin.bioPrivatePrivacy, className: 'bg-brand-beigeBg text-brand-ink/90 border-brand-greenDark/20 dark:bg-brand-ink/30 dark:text-brand-beigeLight/90 dark:border-brand-greenDark/30' },
    'link-only': { label: t.admin.bioFamilyPrivacy, className: 'tone-info' },
    public: { label: t.admin.bioPublicPrivacy, className: 'tone-success' },
  };
  const cfg = map[privacy] ?? map['private'];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs border ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

function fmt(iso: string | null) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 py-2">
      <span className="text-xs text-muted-foreground w-28 shrink-0 mt-0.5">{label}</span>
      <span className="text-sm text-foreground flex-1">{children}</span>
    </div>
  );
}

export function BiographyDetailPanel({ biography, onClose, onRefresh }: BiographyDetailPanelProps) {
  const { t, language } = useTranslation();
  const [blocks, setBlocks] = useState<ReviewBlock[]>([]);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [saving, setSaving] = useState(false);

  // Lo stesso testo che legge chi rivede: anche versione finale e parti del libro, non solo le sezioni.
  const biographyId = biography?.id;
  useEffect(() => {
    if (!biographyId) return;
    let cancelled = false;
    setBlocks([]);
    fetchWithAgentAuth(`/api/admin/review/${biographyId}/text`)
      .then((res) => (res.ok ? res.json() : { blocks: [] }))
      .then((body: { blocks: ReviewBlock[] }) => {
        if (!cancelled) setBlocks(body.blocks);
      })
      .catch((err) => console.error('[biography-panel] preview', err));
    return () => {
      cancelled = true;
    };
  }, [biographyId]);

  async function performAction(action: Exclude<AdminBiographyAction, 'claim_review' | 'approve' | 'reject'>) {
    if (!biography) return;
    setSaving(true);
    try {
      const { notified } = await runAdminBiographyAction(biography.id, action);
      if (notified) toast.success(t.admin.bioActionSuccess);
      else toast.error(t.admin.reviewNotifyError);
      onRefresh();
    } catch (err: unknown) {
      const reason = blockedReason(t, err instanceof AdminBiographyActionError ? err.code : null);
      toast.error(reason ?? t.admin.bioActionError, {
        description: reason || !(err instanceof Error) ? undefined : err.message,
      });
    } finally {
      setSaving(false);
      setConfirmAction(null);
    }
  }

  const confirmConfig: Record<NonNullable<ConfirmAction>, { title: string; detail: string }> = {
    force_publish: { title: t.admin.bioActionForcePublishConfirm, detail: t.admin.bioActionForcePublishDetail },
    set_draft: { title: t.admin.bioActionSetDraftConfirm, detail: t.admin.bioActionSetDraftDetail },
    remove: { title: t.admin.bioActionRemoveConfirm, detail: t.admin.bioActionRemoveDetail },
    restore: { title: t.admin.bioActionRestoreConfirm, detail: t.admin.bioActionRestoreDetail },
    freeze: { title: t.admin.bioActionFreezeConfirm, detail: t.admin.bioActionFreezeDetail },
    unfreeze: { title: t.admin.bioActionUnfreezeConfirm, detail: t.admin.bioActionUnfreezeDetail },
  };

  return (
    <>
      <Sheet
        open={!!biography}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
      >
        <SheetContent
          className="w-full sm:max-w-lg overflow-y-auto"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <SheetHeader className="mb-6">
            <SheetTitle className="font-serif text-xl">{t.admin.bioPanelTitle}</SheetTitle>
          </SheetHeader>

          {biography && (
            <div className="space-y-6">
              <section>
                <h3 className="text-xs uppercase tracking-widest text-muted-foreground mb-3">
                  {t.admin.bioPanelSection1}
                </h3>
                <div className="rounded-xl border border-border bg-muted/20 px-4 divide-y divide-border">
                  <InfoRow label={t.admin.bioColTitle}>
                    <span>{biography.title || '—'}</span>
                  </InfoRow>
                  <InfoRow label={t.admin.bioPanelAuthor}>
                    {biography.author_name || '—'}
                  </InfoRow>
                  <InfoRow label={t.admin.bioPanelEmail}>
                    <span className="text-muted-foreground">{biography.author_email || '—'}</span>
                  </InfoRow>
                  <InfoRow label={t.admin.bioPanelType}>
                    {biography.type === 'autobiography' ? t.admin.bioTypeAutobiography : t.admin.bioTypeDeceased}
                  </InfoRow>
                  <InfoRow label={t.admin.bioPanelStatus}>
                    <div className="flex items-center gap-2 flex-wrap">
                      <BiographyStatusBadge status={biography.status} />
                      {biography.is_frozen && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs tone-info">
                          <Snowflake className="h-3 w-3" />
                          {t.admin.bioStatusFrozen}
                        </span>
                      )}
                    </div>
                  </InfoRow>
                  {completionApplies(biography) && (
                    <InfoRow label={t.admin.bioDueDate}>
                      {new Date(biography.completion_due_at as string).toLocaleDateString(language, {
                        dateStyle: 'long',
                      })}
                    </InfoRow>
                  )}
                  <InfoRow label={t.admin.bioPanelPrivacy}>
                    <PrivacyBadge privacy={biography.visibility} />
                  </InfoRow>
                  <InfoRow label={t.admin.bioPanelCreated}>{fmt(biography.created_at)}</InfoRow>
                  <InfoRow label={t.admin.bioPanelUpdated}>{fmt(biography.updated_at)}</InfoRow>
                  {biography.share_token && (
                    <InfoRow label={t.admin.bioPanelShareToken}>
                      <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono break-all">
                        {biography.share_token}
                      </code>
                    </InfoRow>
                  )}
                </div>
              </section>

              <Separator />

              <section>
                <h3 className="text-xs uppercase tracking-widest text-muted-foreground mb-3">
                  {t.admin.bioPanelSection2}
                </h3>
                {blocks.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic">{t.admin.bioPanelNoContent}</p>
                ) : (
                  <div className="space-y-3">
                    {blocks.slice(0, PREVIEW_BLOCKS).map((block) => (
                      <div key={block.key} className="rounded-lg border border-border bg-muted/20 p-3">
                        <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">
                          {blockLabel(block.key, t)}
                        </p>
                        <p className="text-sm text-foreground line-clamp-4 leading-relaxed">
                          {block.text.slice(0, 500)}
                          {block.text.length > 500 && '…'}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-4">
                  <Button asChild variant="outline" size="sm" className="gap-2">
                    <Link href={`/biography/${biography.id}/view`} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-3.5 w-3.5" />
                      {t.admin.bioPanelOpenFull}
                    </Link>
                  </Button>
                </div>
              </section>

              <Separator />

              <section>
                <h3 className="text-xs uppercase tracking-widest text-muted-foreground mb-3">
                  {t.admin.bioPanelSection3}
                </h3>
                <div className="flex flex-col gap-2">
                  {biography.status !== 'published' && (
                    <Button
                      variant="outline"
                      className="justify-start gap-2 border-brand-greenLight text-brand-greenDark hover:bg-brand-greenLight/40 dark:border-brand-greenDark/50 dark:text-brand-greenLight dark:hover:bg-brand-greenLight/10"
                      onClick={() => setConfirmAction('force_publish')}
                      disabled={saving}
                    >
                      {t.admin.bioActionForcePublish}
                    </Button>
                  )}
                  {biography.status !== 'draft' && biography.status !== 'removed' && (
                    <Button
                      variant="outline"
                      className="justify-start gap-2 border-brand-mustardDark/40 text-brand-ink hover:bg-brand-mustardLight/40 dark:border-brand-mustardDark/50 dark:text-brand-beigeLight dark:hover:bg-brand-mustardDark/25"
                      onClick={() => setConfirmAction('set_draft')}
                      disabled={saving}
                    >
                      {t.admin.bioActionSetDraft}
                    </Button>
                  )}
                  {biography.status !== 'removed' && (
                    <Button
                      variant="outline"
                      className="justify-start gap-2 border-brand-wine/40 text-brand-wineDark hover:bg-brand-wine/10 dark:border-brand-wine/40 dark:text-brand-beigeLight dark:hover:bg-brand-wine/20"
                      onClick={() => setConfirmAction('remove')}
                      disabled={saving}
                    >
                      {t.admin.bioActionRemove}
                    </Button>
                  )}
                  {biography.status === 'removed' && (
                    <Button
                      variant="outline"
                      className="justify-start gap-2 border-brand-blue/60 text-brand-ink hover:bg-brand-blue/25 dark:border-brand-blue/40 dark:text-brand-beigeLight dark:hover:bg-brand-blue/10"
                      onClick={() => setConfirmAction('restore')}
                      disabled={saving}
                    >
                      {t.admin.bioActionRestore}
                    </Button>
                  )}
                  {biography.status === 'revision_overdue' && (
                    <Button
                      variant="outline"
                      className="justify-start gap-2"
                      onClick={() => void performAction('reopen_revision')}
                      disabled={saving}
                    >
                      {t.admin.bioActionReopenRevision}
                    </Button>
                  )}
                  {completionApplies(biography) && (
                    <Button
                      variant="outline"
                      className="justify-start gap-2"
                      onClick={() => void performAction('extend_deadline')}
                      disabled={saving}
                    >
                      {t.admin.bioActionExtendDeadline}
                    </Button>
                  )}
                  {!biography.is_frozen && (
                    <Button
                      variant="outline"
                      className="justify-start gap-2 border-brand-blue/60 text-brand-ink hover:bg-brand-blue/25 dark:border-brand-blue/40 dark:text-brand-beigeLight dark:hover:bg-brand-blue/10"
                      onClick={() => setConfirmAction('freeze')}
                      disabled={saving}
                    >
                      <Snowflake className="h-4 w-4" />
                      {t.admin.bioActionFreeze}
                    </Button>
                  )}
                  {biography.is_frozen && (
                    <Button
                      variant="outline"
                      className="justify-start gap-2 border-brand-blue/60 text-brand-ink hover:bg-brand-blue/25 dark:border-brand-blue/40 dark:text-brand-beigeLight dark:hover:bg-brand-blue/10"
                      onClick={() => setConfirmAction('unfreeze')}
                      disabled={saving}
                    >
                      <Snowflake className="h-4 w-4" />
                      {t.admin.bioActionUnfreeze}
                    </Button>
                  )}
                </div>
              </section>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <AlertDialog
        open={!!confirmAction}
        onOpenChange={(open) => { if (!open) setConfirmAction(null); }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction ? confirmConfig[confirmAction].title : ''}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction ? confirmConfig[confirmAction].detail : ''}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>{t.admin.bioActionCancel}</AlertDialogCancel>
            <AlertDialogAction
              disabled={saving}
              onClick={() => confirmAction && void performAction(confirmAction)}
            >
              {saving ? '…' : t.admin.bioActionConfirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
