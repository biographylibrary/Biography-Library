'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, Scale } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { EditorSidebarDialog } from '@/components/editor/EditorSidebarDialog';
import { LicenseChoiceForm } from '@/components/editor/LicenseChoiceForm';
import { buildShareTokenPayload } from '@/lib/editor/write-payloads';
import { useTranslation } from '@/lib/i18n/i18n-context';
import {
  LICENSE_BY_NC_SA_4,
  LICENSE_BY_SA_4,
  type ContentLicenseUri,
} from '@/lib/rights';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { VISIBILITY_OPTIONS, visibilityOption, type BiographyVisibility } from '@/lib/visibility-options';

export interface VisibilityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  biographyId: string;
  visibility: BiographyVisibility;
  onVisibilityChange: (visibility: BiographyVisibility) => void;
  currentShareToken: string | null;
  onTokenGenerated: (token: string) => void;
  rightsStatementUri?: string | null;
  onRequestLicenseUpgrade?: () => void;
  licenseBusy?: boolean;
  licenseView?: null | 'initial' | 'upgrade';
  onLicenseConfirm?: (uri: ContentLicenseUri) => void | Promise<void>;
  onLicenseCancel?: () => void;
}

export function VisibilityDialog({
  open,
  onOpenChange,
  biographyId,
  visibility = 'private',
  onVisibilityChange,
  currentShareToken,
  onTokenGenerated,
  rightsStatementUri = null,
  onRequestLicenseUpgrade,
  licenseBusy = false,
  licenseView = null,
  onLicenseConfirm,
  onLicenseCancel,
}: VisibilityDialogProps) {
  const { t } = useTranslation();
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const autoGenerateAttemptedRef = useRef(false);

  const generateShareLink = useCallback(async () => {
    if (!biographyId) return;
    setIsGenerating(true);
    try {
      const token = crypto.randomUUID();
      const { error } = await supabase
        .from('biographies')
        .update(buildShareTokenPayload(token))
        .eq('id', biographyId);

      if (error) throw error;
      onTokenGenerated(token);
    } catch (err) {
      console.error('Error generating share link:', err);
      toast.error(t.toast.requestFailed);
    } finally {
      setIsGenerating(false);
    }
  }, [biographyId, onTokenGenerated, t.toast.requestFailed]);

  useEffect(() => {
    if (!open) {
      autoGenerateAttemptedRef.current = false;
      return;
    }
    if (
      visibility === 'link-only' &&
      !currentShareToken &&
      !isGenerating &&
      !autoGenerateAttemptedRef.current
    ) {
      autoGenerateAttemptedRef.current = true;
      void generateShareLink();
    }
  }, [open, visibility, currentShareToken, isGenerating, generateShareLink]);

  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : '';
  const shareUrl = currentShareToken
    ? `${origin}/biography/${biographyId}/view?token=${currentShareToken}`
    : '';

  const copyToClipboard = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && licenseView !== null) {
      onLicenseCancel?.();
    }
    onOpenChange(nextOpen);
  };

  const HeaderIcon = visibilityOption(visibility).icon;
  const isByNcSa = rightsStatementUri === LICENSE_BY_NC_SA_4;
  const isBySa = rightsStatementUri === LICENSE_BY_SA_4;
  const hasKnownLicense = isByNcSa || isBySa;
  const licenseLabel = isByNcSa
    ? t.rightsChoice.optionByNcSaTitle.replace(/^[^.]+\.\s*/, '')
    : isBySa
      ? t.rightsChoice.optionBySaTitle.replace(/^[^.]+\.\s*/, '')
      : '';

  return (
    <EditorSidebarDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={t.dashboard.visibility}
      icon={<HeaderIcon className="h-5 w-5 text-primary" />}
    >
      {licenseView !== null ? (
        <div className="space-y-4" data-testid="visibility-license-view">
          <LicenseChoiceForm
            mode={licenseView}
            onConfirm={(uri) => onLicenseConfirm?.(uri)}
            onCancel={() => onLicenseCancel?.()}
            busy={licenseBusy}
            inDialog={false}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {t.share.visibilityDialogSubtitle}
          </p>

          <RadioGroup
            value={visibility}
            onValueChange={(val) => onVisibilityChange(val as BiographyVisibility)}
            className="gap-3"
          >
            {VISIBILITY_OPTIONS.map(({ value, icon: Icon, labelKey, descriptionKey }) => {
              const selected = visibility === value;
              const inputId = `visibility-${labelKey}`;
              return (
                <div
                  key={value}
                  data-testid={`visibility-option-${labelKey}`}
                  className={cn(
                    'rounded-lg border p-4 transition-colors space-y-3',
                    selected ? 'tone-success' : 'border-border hover:border-muted-foreground/40'
                  )}
                >
                  <label htmlFor={inputId} className="flex gap-3 cursor-pointer">
                    <RadioGroupItem value={value} id={inputId} className="mt-1" />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Icon className="h-4 w-4 text-primary shrink-0" />
                        <span className="text-sm leading-snug">{t.dashboard[labelKey]}</span>
                        {value === 'private' && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                            {t.share.defaultBadge}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{t.share[descriptionKey]}</p>
                    </div>
                  </label>

                  {selected && value === 'link-only' && (
                    <div
                      className="pl-7 pt-2 border-t border-border space-y-2"
                      data-testid="family-share-link-section"
                    >
                      <p className="text-xs text-muted-foreground">
                        {t.share.familyViewDescription}
                      </p>
                      {!currentShareToken ? (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => void generateShareLink()}
                          disabled={isGenerating}
                          data-testid="family-share-generate-btn"
                        >
                          {isGenerating ? t.share.generating : t.share.generateLink}
                        </Button>
                      ) : (
                        <div className="flex gap-2">
                          <Input
                            value={shareUrl}
                            readOnly
                            data-testid="family-share-url-input"
                            className="text-sm bg-background"
                            onClick={(e) => e.currentTarget.select()}
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void copyToClipboard()}
                            data-testid="family-share-copy-btn"
                            className="shrink-0"
                          >
                            {copied ? (
                              <>
                                <Check className="h-4 w-4 mr-1" />
                                {t.share.copied}
                              </>
                            ) : (
                              <>
                                <Copy className="h-4 w-4 mr-1" />
                                {t.share.copy}
                              </>
                            )}
                          </Button>
                        </div>
                      )}
                    </div>
                  )}

                  {selected && value === 'public' && hasKnownLicense && (
                    <div
                      className="pl-7 pt-2 border-t border-border space-y-2"
                      data-testid="public-license-summary"
                    >
                      <div className="flex items-start gap-2">
                        <Scale className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-xs text-muted-foreground">
                            {t.rightsChoice.currentLicense}
                          </p>
                          <p className="text-sm leading-relaxed">{licenseLabel}</p>
                        </div>
                      </div>
                      {isByNcSa && onRequestLicenseUpgrade && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={onRequestLicenseUpgrade}
                          disabled={licenseBusy}
                        >
                          {t.rightsChoice.upgradeButton}
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </RadioGroup>
        </div>
      )}
    </EditorSidebarDialog>
  );
}
