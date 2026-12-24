'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { fetchServerVersion, isNewerVersion } from '@/lib/app-version';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { useHasWorkInProgress } from '@/lib/work-in-progress';

const CHECK_EVERY_MS = 15 * 60_000;
/** Tornando sull'app si ricontrolla, ma non a ogni cambio di scheda. */
const MIN_GAP_MS = 60_000;

/**
 * «È pronta una versione nuova»: appare solo se l'app aperta è rimasta indietro e
 * non c'è lavoro in corso. Non ricarica mai da sola.
 */
export function UpdateNotice() {
  const { t } = useTranslation();
  const pathname = usePathname();
  const busy = useHasWorkInProgress();
  const [available, setAvailable] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const lastCheckRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastCheckRef.current < MIN_GAP_MS) return;
      lastCheckRef.current = Date.now();
      const version = await fetchServerVersion();
      if (!cancelled && isNewerVersion(version)) setAvailable(version);
    };
    const onVisible = () => void check();
    lastCheckRef.current = 0;
    void check();
    const timer = setInterval(onVisible, CHECK_EVERY_MS);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  // La procedura iniziale ha campi che si salvano solo alla fine.
  const filling = pathname?.startsWith('/onboarding') || pathname?.startsWith('/register');
  if (!available || available === dismissed || busy || filling) return null;

  return (
    <div role="status" className="shrink-0 border-b border-border bg-accent text-accent-foreground">
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
        <p className="flex-1 text-base leading-snug">{t.appVersion.ready}</p>
        <Button
          className="min-h-11 shrink-0 bg-accent-foreground text-base text-accent hover:bg-accent-foreground/90"
          onClick={() => window.location.reload()}
        >
          {t.appVersion.update}
        </Button>
        <button
          type="button"
          onClick={() => setDismissed(available)}
          aria-label={t.appVersion.later}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-background/40"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
