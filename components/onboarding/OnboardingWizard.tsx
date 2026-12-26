'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Flame, Loader as Loader2, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { OnboardingProgress } from '@/components/onboarding/OnboardingProgress';
import {
  AutobiographyDeclarationForm,
  isAutobiographyDeclarationComplete,
  type AutobiographyDeclarationValues,
} from '@/components/onboarding/forms/AutobiographyDeclarationForm';
import {
  MemorialDeclarationForm,
  isMemorialDeclarationComplete,
  type MemorialDeclarationValues,
} from '@/components/onboarding/forms/MemorialDeclarationForm';
import { LicenseChoiceDialog } from '@/components/editor/LicenseChoiceDialog';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { useAuth } from '@/lib/auth-context';
import { useOnboardingGate } from '@/components/onboarding/OnboardingGateProvider';
import { patchOnboarding } from '@/lib/onboarding/onboarding-client';
import {
  createBiography,
  DECLARATION_REQUIRED_ERROR,
  fetchBiographies,
  ONE_BIOGRAPHY_PER_USER_ERROR,
} from '@/lib/biographies';
import { TextLanguageField } from '@/components/editor/TextLanguageField';
import type { ContentLicenseUri } from '@/lib/rights';
import { VISIBILITY_OPTIONS, type BiographyVisibility } from '@/lib/visibility-options';
import {
  WIZARD_STEP_ORDER,
  type BiographyTypeChoice,
  type OnboardingPatchBody,
  type WizardStep,
} from '@/lib/onboarding/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const WIZARD_DRAFT_KEY = 'bl_onboarding_wizard_draft';

const EMPTY_AUTO: AutobiographyDeclarationValues = {
  identity: false,
  ageConfirm: false,
  termsAccept: false,
  responsibility: false,
};

const SELECTED_CHOICE_CLASS =
  'border-foreground ring-1 ring-foreground !bg-brand-blue shadow-md dark:border-foreground dark:!bg-brand-blue';
const UNSELECTED_CHOICE_CLASS =
  'border-border bg-card hover:border-foreground/30 hover:bg-brand-blue/40';

const EMPTY_MEM: MemorialDeclarationValues = {
  deceased: false,
  truthful: false,
  respectRights: false,
  proofOfDeath: false,
  termsAccept: false,
};

function prevStep(step: WizardStep): WizardStep {
  const idx = WIZARD_STEP_ORDER.indexOf(step);
  return WIZARD_STEP_ORDER[Math.max(0, idx - 1)];
}

function nextStep(step: WizardStep): WizardStep {
  const idx = WIZARD_STEP_ORDER.indexOf(step);
  return WIZARD_STEP_ORDER[Math.min(idx + 1, WIZARD_STEP_ORDER.length - 1)];
}

export function OnboardingWizard() {
  const { user } = useAuth();
  const router = useRouter();
  const { t, language } = useTranslation();
  const { onboardingState, refreshOnboarding } = useOnboardingGate();

  const [step, setStep] = useState<WizardStep>('biography_type');
  const [biographyType, setBiographyType] = useState<BiographyTypeChoice | null>(null);
  const [autoDecl, setAutoDecl] = useState(EMPTY_AUTO);
  const [memDecl, setMemDecl] = useState(EMPTY_MEM);
  const [title, setTitle] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [privacy, setPrivacy] = useState<BiographyVisibility>('private');
  const [textLanguage, setTextLanguage] = useState<string>(language);
  const [submitting, setSubmitting] = useState(false);
  const [licenseDialogOpen, setLicenseDialogOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    const name = (user.user_metadata?.name as string | undefined)?.trim();
    if (name) setAuthorName((typed) => typed || name);
  }, [user]);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(WIZARD_DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as {
        title?: string;
        subjectName?: string;
        authorName?: string;
        privacy?: BiographyVisibility;
      };
      if (draft.title) setTitle(draft.title);
      if (draft.subjectName) setSubjectName(draft.subjectName);
      if (draft.authorName) setAuthorName(draft.authorName);
      if (draft.privacy) setPrivacy(draft.privacy);
    } catch {
      /* ignore corrupt draft */
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        WIZARD_DRAFT_KEY,
        JSON.stringify({ title, subjectName, authorName, privacy })
      );
    } catch {
      /* storage unavailable */
    }
  }, [title, subjectName, authorName, privacy]);

  useEffect(() => {
    if (!onboardingState) return;
    const stored = onboardingState.onboarding_wizard_step ?? 'biography_type';
    setStep(stored === 'path' ? 'details' : stored);
    if (onboardingState.legal_declaration_type) {
      setBiographyType(onboardingState.legal_declaration_type);
    }
  }, [onboardingState]);

  const typeOptions = [
    { value: 'autobiography' as const, icon: User, label: t.biographyType.autobiography, description: t.biographyType.autobiographyDescription },
    { value: 'memorial' as const, icon: Flame, label: t.biographyType.deceased, description: t.biographyType.deceasedDescription },
  ];

  const canContinue = (): boolean => {
    switch (step) {
      case 'biography_type':
        return biographyType !== null;
      case 'legal':
        return biographyType === 'autobiography'
          ? isAutobiographyDeclarationComplete(autoDecl)
          : isMemorialDeclarationComplete(memDecl);
      case 'details':
        if (biographyType === 'memorial') {
          return subjectName.trim().length > 0 && authorName.trim().length > 0;
        }
        return title.trim().length > 0;
      default:
        return false;
    }
  };

  /** Conclude la guida e apre l'editor; il tasto Indietro non deve riportare qui. */
  const openEditor = async (biographyId: string) => {
    const { error } = await patchOnboarding({ action: 'complete_wizard', writingPath: 'freeflow_import' });
    if (error) throw new Error(error);
    try {
      sessionStorage.removeItem(WIZARD_DRAFT_KEY);
    } catch {
      /* memoria non disponibile */
    }
    setLicenseDialogOpen(false);
    router.replace(`/biography/${biographyId}/edit?tour=1`);
    void refreshOnboarding();
  };

  /** Si cambia passo solo se il server l'ha registrato: la dichiarazione deve restare agli atti. */
  const moveTo = async (target: WizardStep, body: OnboardingPatchBody) => {
    setSubmitting(true);
    const { error } = await patchOnboarding(body).catch((e: unknown) => ({ error: String(e) }));
    if (error) {
      console.error('[onboarding] passo:', error);
      toast.error(t.toast.requestFailed);
    } else {
      setStep(target);
      await refreshOnboarding();
    }
    setSubmitting(false);
  };

  const finishCreate = async (rightsStatementUri?: ContentLicenseUri | null) => {
    if (!biographyType || !user) {
      toast.error(t.toast.error);
      return;
    }
    if (!title.trim() && biographyType !== 'memorial') {
      toast.error(t.biography.titleLabel);
      setStep('details');
      return;
    }
    if (biographyType === 'memorial' && (!subjectName.trim() || !authorName.trim())) {
      toast.error(t.biography.memorialDetailsSubtitle);
      setStep('details');
      return;
    }

    setSubmitting(true);
    try {
      const { data: existing, error: readError } = await fetchBiographies(user.id);
      if (readError) throw new Error(readError);
      const current = existing?.[0];
      if (current) {
        // Guida rifatta, o creazione riuscita a metà: si prosegue con la biografia che c'è.
        // Il pannello rimanderebbe qui, perché la guida non risulta conclusa.
        toast.info(t.dashboard.oneBiographyLimit);
        await openEditor(current.id);
        return;
      }

      const isMemorial = biographyType === 'memorial';
      const { data, error } = await createBiography(
        user.id,
        isMemorial ? subjectName.trim() : title.trim(),
        privacy,
        isMemorial ? authorName.trim() : user.user_metadata?.name,
        biographyType,
        textLanguage,
        isMemorial ? subjectName.trim() : undefined,
        rightsStatementUri ?? null
      );
      if (error === DECLARATION_REQUIRED_ERROR) {
        setLicenseDialogOpen(false);
        setStep('legal');
        toast.error(t.onboardingWizard.declarationRequired);
        return;
      }
      if (error === ONE_BIOGRAPHY_PER_USER_ERROR) {
        toast.error(t.dashboard.oneBiographyLimit);
        return;
      }
      if (error || !data) throw new Error(error ?? 'empty_response');

      await openEditor(data.id);
    } catch (e) {
      console.error('[onboarding] creazione:', e);
      toast.error(t.biography.failedToCreate);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = async () => {
    const prev = prevStep(step);
    await moveTo(prev, { wizardStep: prev });
  };

  const handleContinue = async () => {
    if (!canContinue()) return;

    if (step === 'details') {
      if (privacy === 'public') {
        setLicenseDialogOpen(true);
        return;
      }
      await finishCreate(null);
      return;
    }

    await moveTo(nextStep(step), {
      action: 'advance_wizard',
      wizardStep: step,
      biographyType:
        step === 'biography_type' || step === 'legal' ? biographyType ?? undefined : undefined,
    });
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 sm:space-y-8">
      <OnboardingProgress currentStep={step} />

      <LicenseChoiceDialog
        open={licenseDialogOpen}
        onOpenChange={setLicenseDialogOpen}
        onConfirm={(uri) => void finishCreate(uri)}
        busy={submitting}
      />

      {step === 'biography_type' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="space-y-1 text-center px-1">
            <h1 className="text-2xl sm:text-3xl font-serif">{t.biographyType.title}</h1>
            <p className="text-muted-foreground">{t.onboardingWizard.typeSubtitle}</p>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {typeOptions.map(({ value, icon: Icon, label, description }) => (
              <button
                key={value}
                type="button"
                aria-pressed={biographyType === value}
                onClick={() => setBiographyType(value)}
                className={cn(
                  'rounded-lg border p-6 space-y-4 text-left transition-all hover:shadow-md',
                  biographyType === value ? SELECTED_CHOICE_CLASS : UNSELECTED_CHOICE_CLASS
                )}
              >
                <Icon className="h-8 w-8 text-primary" />
                <span className="block text-lg">{label}</span>
                <span className="block text-sm text-muted-foreground">{description}</span>
              </button>
            ))}
          </div>
          <Alert className="border-border bg-primary/5">
            <Info className="h-4 w-4" />
            <AlertDescription className="text-sm leading-relaxed">
              {t.onboardingWizard.accountModelInfo}
            </AlertDescription>
          </Alert>
        </div>
      )}

      {step === 'legal' && biographyType && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="space-y-1">
            <h1 className="text-2xl font-serif">
              {biographyType === 'autobiography' ? t.declaration.title : t.deceasedDeclaration.title}
            </h1>
            <p className="text-muted-foreground text-sm">{t.onboardingWizard.legalSubtitle}</p>
          </div>
          <Card>
            <CardContent className="p-6">
              {biographyType === 'autobiography' ? (
                <AutobiographyDeclarationForm values={autoDecl} onChange={setAutoDecl} />
              ) : (
                <MemorialDeclarationForm values={memDecl} onChange={setMemDecl} />
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {step === 'details' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="space-y-1">
            <h1 className="text-2xl font-serif">{t.biography.newBiography}</h1>
            <p className="text-muted-foreground text-sm">
              {biographyType === 'memorial'
                ? t.biography.memorialDetailsSubtitle
                : t.biography.startDescription}
            </p>
          </div>
          {biographyType === 'memorial' ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="wizard-subject">{t.biography.subjectNameLabel}</Label>
                <Input
                  id="wizard-subject"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  placeholder={t.biography.subjectNamePlaceholder}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wizard-writer">{t.biography.writerNameLabel}</Label>
                <Input
                  id="wizard-writer"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder={t.biography.writerNamePlaceholder}
                />
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="wizard-title">{t.biography.titleLabel}</Label>
              <Input
                id="wizard-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.biography.titlePlaceholder}
              />
            </div>
          )}
          <TextLanguageField value={textLanguage} onChange={setTextLanguage} />
          <div className="space-y-2">
            <Label id="wizard-privacy">{t.biography.privacyLabel}</Label>
            <div role="group" aria-labelledby="wizard-privacy" className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {VISIBILITY_OPTIONS.map((option) => {
                const Icon = option.icon;
                const selected = privacy === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setPrivacy(option.value)}
                    className={cn(
                      'flex flex-col items-center gap-2 p-3 rounded-lg border transition-all text-center',
                      selected ? SELECTED_CHOICE_CLASS : UNSELECTED_CHOICE_CLASS
                    )}
                  >
                    <Icon className={cn('h-5 w-5', selected ? 'text-brand-ink dark:text-brand-beigeLight' : 'text-muted-foreground')} />
                    <span className="text-sm">{t.dashboard[option.labelKey]}</span>
                    <span className="text-xs text-muted-foreground">{t.biography[option.shortKey]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:justify-end gap-2 pt-2">
        {step !== 'biography_type' && (
          <Button
            type="button"
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() => void handleBack()}
            disabled={submitting}
          >
            {t.common.back}
          </Button>
        )}
        <Button
          type="button"
          className="w-full sm:w-auto"
          onClick={() => void handleContinue()}
          disabled={!canContinue() || submitting}
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {step === 'details' ? t.onboardingWizard.startTour : t.writingModeOnboarding.continueButton}
        </Button>
      </div>
    </div>
  );
}
