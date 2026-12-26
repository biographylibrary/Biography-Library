'use client';

import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { BookOpen, Trash2 } from 'lucide-react';
import { Logo } from '@/components/logo';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { isAuthorTextEditableStatus, type BiographyPublicationStatus } from '@/lib/publication-state';
import type { Biography } from '@/lib/biographies';
import { CompletionCard } from '@/components/dashboard/CompletionCard';
import { ModeChoice } from '@/components/dashboard/ModeChoice';
import { ChapterCooldownBanner } from '@/components/dashboard/ChapterCooldownBanner';

interface MainBiographyCardProps {
  biography: Biography | null;
  userName: string;
  onDeleteClick?: () => void;
  /** La biografia è cambiata: chi la mostra la rilegge. */
  onChanged: () => void;
  onCreateClick?: () => void;
}

export function MainBiographyCard({ biography, userName, onDeleteClick, onChanged, onCreateClick }: MainBiographyCardProps) {
  const { t } = useTranslation();

  const getTimeBasedGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t.coach.goodMorning;
    if (hour < 18) return t.coach.goodAfternoon;
    return t.coach.goodEvening;
  };

  const visibilityText: Record<Biography['visibility'], string> = {
    private: t.dashboard.private,
    'link-only': t.dashboard.family,
    public: t.dashboard.public,
  };

  const statusText: Record<BiographyPublicationStatus, string> = {
    draft: t.dashboard.draft,
    sections_complete: t.dashboard.sectionsComplete,
    final_version: t.dashboard.finalVersion,
    pdf_draft: t.dashboard.statusPdfDraft,
    locked_pending_screening: t.dashboard.statusLockedPendingScreening,
    under_review: t.dashboard.statusUnderReview,
    published: t.dashboard.statusPublished,
    removed: t.dashboard.statusRemoved,
    suspended_pending_verification: t.dashboard.statusSuspendedPendingVerification,
    revision_requested: t.dashboard.statusRevisionRequested,
    revision_pending_review: t.dashboard.statusRevisionPendingReview,
    revision_overdue: t.dashboard.statusRevisionOverdue,
  };

  if (!biography) {
    return (
      <div className="p-6 sm:p-8 text-center bg-transparent rounded-2xl">
        <div className="flex justify-center mb-6">
          <Logo height={100} />
        </div>
        <h3 className="text-2xl sm:text-3xl mb-2">{t.dashboard.noBiographies}</h3>
        <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
          {t.dashboard.noBiographiesSubtitle}
        </p>
        {onCreateClick && (
          <Button onClick={onCreateClick} className="gap-2 min-h-[44px] px-6">
            <BookOpen className="h-5 w-5" />
            <span>{t.dashboard.startWriting}</span>
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-transparent rounded-2xl">
      <div className="flex flex-col items-center mb-6 sm:mb-8">
        <div className="mb-3 sm:mb-4">
          <div className="hidden sm:block"><Logo height={100} /></div>
          <div className="block sm:hidden"><Logo height={70} /></div>
        </div>
        <h1 className="text-2xl sm:text-3xl text-center">
          {getTimeBasedGreeting()}, {userName}!
        </h1>
      </div>

      <div className="space-y-6">
        <div>
          <div className="relative flex items-center justify-center gap-2 mb-3 w-full min-h-11 px-11">
            <BookOpen className="h-5 w-5 shrink-0" />
            <h2 className="text-lg leading-5 text-center break-words line-clamp-4">
              {biography.title || t.dashboard.untitledBiography}
            </h2>
            {onDeleteClick && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={onDeleteClick}
                      className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
                      aria-label={t.deleteDialog.deleteBiographyLink}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{t.deleteDialog.deleteBiographyLink}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>

          <p className="text-base text-center text-muted-foreground mb-6">
            {statusText[biography.status]}. {visibilityText[biography.visibility]}.
          </p>
          {biography.status === 'under_review' && (
            <p className="text-sm text-center mb-4">{t.dashboard.underReviewMessage}</p>
          )}
          {biography.status === 'published' && (
            <div className="mb-4">
              <ChapterCooldownBanner biography={biography} />
            </div>
          )}
          <CompletionCard biography={biography} onChanged={onChanged} />
          <ModeChoice
            biographyId={biography.id}
            canTell={isAuthorTextEditableStatus(biography.status) && !biography.is_frozen}
          />
        </div>
      </div>
    </div>
  );
}
