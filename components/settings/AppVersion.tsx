'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { APP_VERSION, fetchServerVersion, isNewerVersion, versionDate } from '@/lib/app-version';
import { useTranslation } from '@/lib/i18n/i18n-context';

/** Versione in uso, con la conferma che sia l'ultima. */
export function AppVersion() {
  const { t, language } = useTranslation();
  const [state, setState] = useState<'checking' | 'latest' | 'old' | 'unknown'>('checking');

  useEffect(() => {
    let cancelled = false;
    void fetchServerVersion().then((version) => {
      if (cancelled) return;
      setState(version === null ? 'unknown' : isNewerVersion(version) ? 'old' : 'latest');
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const date = versionDate(APP_VERSION);
  const status = {
    checking: t.appVersion.checking,
    latest: t.appVersion.latest,
    old: t.appVersion.ready,
    unknown: t.appVersion.unknown,
  }[state];

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3.5">
      <div>
        <p className="text-sm text-foreground">
          {date
            ? date.toLocaleString(language, { dateStyle: 'long', timeStyle: 'short' })
            : APP_VERSION}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">{APP_VERSION}</p>
        <p className="mt-1 text-sm text-muted-foreground" role="status">
          {status}
        </p>
      </div>
      {state === 'old' && (
        <Button className="min-h-11 shrink-0" onClick={() => window.location.reload()}>
          {t.appVersion.update}
        </Button>
      )}
    </div>
  );
}
