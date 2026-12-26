'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { OnboardingWizard } from '@/components/onboarding/OnboardingWizard';
import { useOnboardingGate } from '@/components/onboarding/OnboardingGateProvider';
import { patchOnboarding } from '@/lib/onboarding/onboarding-client';
import { fetchBiographies } from '@/lib/biographies';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { PageLoader } from '@/components/page-loader';
import { Button } from '@/components/ui/button';

export default function OnboardingPage() {
  const { user, loading: authLoading } = useAuth();
  const { languageGateResolved, onboardingState, refreshOnboarding } = useOnboardingGate();
  const { t } = useTranslation();
  const router = useRouter();
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?returnTo=/onboarding');
    }
  }, [user, authLoading, router]);

  const phase = onboardingState?.onboarding_phase;
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    if (phase === 'completed' || phase === 'skipped') {
      router.replace('/dashboard');
      return;
    }
    if (phase !== 'tour') return;
    let cancelled = false;
    setLoadFailed(false);
    void (async () => {
      const { data, error } = await fetchBiographies(userId);
      if (cancelled) return;
      if (error) return setLoadFailed(true);
      const bio = data?.[0];
      if (bio) return router.replace(`/biography/${bio.id}/edit?tour=1`);
      // Biografia eliminata durante il giro: si riparte dalla prima domanda.
      const restarted = await patchOnboarding({ action: 'restart_intro' });
      if (cancelled) return;
      if (restarted.error) return setLoadFailed(true);
      await refreshOnboarding();
    })();
    return () => {
      cancelled = true;
    };
  }, [phase, userId, attempt, router, refreshOnboarding]);

  if (loadFailed) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center bg-background">
        <p role="alert" className="text-sm text-destructive">{t.toast.requestFailed}</p>
        <Button variant="outline" className="min-h-[44px] px-6" onClick={() => setAttempt((n) => n + 1)}>
          {t.dashboard.tryAgain}
        </Button>
      </div>
    );
  }

  if (authLoading || !languageGateResolved || !user || (phase && phase !== 'wizard')) {
    return <PageLoader className="min-h-screen bg-background" />;
  }

  return (
    <div className="min-h-screen bg-background px-4 py-6 sm:py-10 md:py-14">
      <div className="w-full max-w-3xl mx-auto rounded-xl border border-border bg-card shadow-sm p-4 sm:p-6 md:p-10">
        <OnboardingWizard />
      </div>
    </div>
  );
}
