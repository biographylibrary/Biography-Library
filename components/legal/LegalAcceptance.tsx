'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { LEGAL_ACCEPTANCE_VERSION } from '@/lib/legal/acceptance';
import { supabase } from '@/lib/supabase';
import { isWaitlistStayPath } from '@/lib/waitlist';
import { useHasWorkInProgress } from '@/lib/work-in-progress';

const EXEMPT = ['/login', '/register', '/onboarding', '/settings'];

/** I testi si leggono, la biografia si scarica e l'account si elimina anche senza accettare. */
export function acceptanceCanWait(pathname: string | null): boolean {
  if (!pathname || pathname === '/' || isWaitlistStayPath(pathname)) return true;
  return EXEMPT.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

/**
 * Accettazione esplicita dei testi cambiati in modo sostanziale, una volta per versione.
 * Non interrompe mai un lavoro in corso; se il controllo non riesce, si riprova più tardi.
 */
export function LegalAcceptance() {
  const { user, session, accountStatus, signOut } = useAuth();
  const { t } = useTranslation();
  const pathname = usePathname();
  const working = useHasWorkInProgress();
  const [needed, setNeeded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const userId = user?.id;
  const eligible = Boolean(userId) && accountStatus === 'active' && !acceptanceCanWait(pathname);

  useEffect(() => {
    if (!eligible || !userId) return;
    let cancelled = false;
    void supabase
      .from('legal_acceptances')
      .select('version')
      .eq('user_id', userId)
      .eq('version', LEGAL_ACCEPTANCE_VERSION)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!cancelled) setNeeded(!error && !data);
      });
    return () => {
      cancelled = true;
    };
  }, [eligible, userId]);

  const accept = async () => {
    setSaving(true);
    setFailed(false);
    try {
      const res = await fetch('/api/legal/acceptance', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session?.access_token ?? ''}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ version: LEGAL_ACCEPTANCE_VERSION }),
      });
      if (res.status === 409) window.location.reload();
      else if (res.ok) setNeeded(false);
      else setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  if (!eligible || !needed || working) return null;
  const linkClass = 'inline-flex min-h-11 items-center text-lg underline underline-offset-4';
  return (
    <AlertDialog open>
      <AlertDialogContent
        className="max-h-[90dvh] overflow-y-auto"
        onEscapeKeyDown={(e) => e.preventDefault()}
        // Il primo collegamento sta in fondo: portarci il cursore nasconderebbe il titolo.
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus({ preventScroll: true });
        }}
      >
        <AlertDialogTitle className="text-2xl leading-snug">{t.acceptance.title}</AlertDialogTitle>
        <AlertDialogDescription className="text-lg leading-snug text-foreground">
          {t.acceptance.intro}
        </AlertDialogDescription>
        <ul className="list-disc space-y-3 pl-5 text-lg leading-snug">
          {t.acceptance.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <div className="flex flex-col">
          <Link href="/privacy-policy" className={linkClass}>
            {t.acceptance.readPrivacy}
          </Link>
          <Link href="/terms-of-service" className={linkClass}>
            {t.acceptance.readTerms}
          </Link>
        </div>
        {failed && (
          <p role="alert" className="notice tone-danger px-4 py-3 text-base">
            {t.acceptance.failed}
          </p>
        )}
        <Button className="min-h-12 w-full text-lg" disabled={saving} onClick={() => void accept()}>
          {t.acceptance.accept}
        </Button>
        <p className="text-base leading-snug">{t.acceptance.refuse}</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild variant="outline" className="min-h-11 text-base sm:flex-1">
            <Link href="/settings">{t.acceptance.settings}</Link>
          </Button>
          <Button
            variant="outline"
            className="min-h-11 text-base sm:flex-1"
            onClick={() => void signOut({ redirectToLogin: true })}
          >
            {t.nav.signOut}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
