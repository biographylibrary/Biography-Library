'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, X } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { supabase } from '@/lib/supabase';
import { useHasWorkInProgress } from '@/lib/work-in-progress';

const CLOSED_KEY = 'bl_support_banner_closed';
/** Sul telefono l'app resta aperta per giorni: dopo una pausa lunga è una nuova sessione. */
const NEW_SESSION_AFTER_MS = 30 * 60_000;

/** Mai mentre si scrive o si racconta: la pagina «Sostienici» lo promette. */
export function supportBannerAllowed(pathname: string | null): boolean {
  if (!pathname || pathname === '/') return false;
  if (/^\/biography\/[^/]+\/(edit|tell|echo)(\/|$)/.test(pathname)) return false;
  return !/^\/(support-us|login|register|onboarding|waitlist|admin|auth|verify-email|forgot-password|reset-password)(\/|$)/.test(
    pathname
  );
}

function wasClosed(): boolean {
  try {
    return sessionStorage.getItem(CLOSED_KEY) !== null;
  } catch {
    return false;
  }
}

/**
 * Invito a donare o associarsi: torna a ogni nuova sessione, finché la persona non sostiene
 * l'associazione. Compare solo quando la pagina «Sostienici» è accesa.
 */
export function SupportBanner() {
  const { user, accountStatus } = useAuth();
  const { t } = useTranslation();
  const pathname = usePathname();
  const working = useHasWorkInProgress();
  const [invited, setInvited] = useState(false);
  const [closed, setClosed] = useState(true);
  const hiddenAtRef = useRef<number | null>(null);
  const userId = user?.id;
  const active = accountStatus === 'active';

  useEffect(() => {
    setInvited(false);
    if (!userId || !active) return;
    let cancelled = false;
    setClosed(wasClosed());
    void (async () => {
      const res = await fetch('/api/support').catch(() => null);
      if (!res?.ok || !(await res.json().catch(() => null))?.live) return;
      const { data, error } = await supabase
        .from('profiles')
        .select('supporter_since')
        .eq('id', userId)
        .maybeSingle();
      // Nel dubbio non si chiede denaro a chi forse ha già donato.
      if (!cancelled && !error && data && !data.supporter_since) setInvited(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [active, userId]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAtRef.current = Date.now();
      } else if (hiddenAtRef.current && Date.now() - hiddenAtRef.current > NEW_SESSION_AFTER_MS) {
        try {
          sessionStorage.removeItem(CLOSED_KEY);
        } catch {}
        setClosed(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  if (!invited || closed || working || !supportBannerAllowed(pathname)) return null;

  const close = () => {
    try {
      sessionStorage.setItem(CLOSED_KEY, '1');
    } catch {}
    setClosed(true);
  };

  return (
    <aside
      aria-label={t.supportBanner.label}
      className="shrink-0 border-b border-border bg-brand-blue text-brand-ink"
    >
      <div className="mx-auto flex max-w-3xl items-start gap-3 px-4 py-3">
        <Heart className="mt-1 hidden h-6 w-6 shrink-0 sm:block" aria-hidden />
        <div className="flex-1 space-y-2">
          <p className="text-base leading-snug">{t.supportBanner.text}</p>
          <Link
            href="/support-us"
            className="inline-flex min-h-11 items-center rounded-md bg-brand-ink px-5 text-base text-white hover:bg-brand-ink/90"
          >
            {t.supportBanner.button}
          </Link>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label={t.supportBanner.close}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-white/40"
        >
          <X className="h-6 w-6" />
        </button>
      </div>
    </aside>
  );
}
