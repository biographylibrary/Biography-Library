'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CircleHelp, Download, MessageCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { isStaffRole } from '@/lib/waitlist';
import { isFinalVersionSourceStatus, type BiographyPublicationStatus } from '@/lib/publication-state';
import { OPEN_ECHO_PANEL_EVENT } from '@/lib/onboarding/tour-mobile';
import { MANUAL_META } from '@/lib/help/manual-meta.generated';

const ECHO_PANEL = '[data-tour-id="echo-panel"]';
const ECHO_INPUT = '[data-tour-id="echo-input"]';

/**
 * Il pannello di Echo accompagna solo la scrittura: con il testo definitivo l'editor mostra un'altra
 * schermata (`showFinalVersionEditorLayout`), dove Echo non c'è.
 */
const editorHasEcho = (status: BiographyPublicationStatus) =>
  !isFinalVersionSourceStatus(status) && status !== 'under_review' && status !== 'removed';

type HelpDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** When true, show Ask Echo; when false, show Request access. */
  isAuthenticated?: boolean;
};

/** Compare solo se porta davvero a Echo: accesso concesso, funzioni IA accese e un pannello da aprire. */
function AskEchoButton({ onAsk }: { onAsk: (panelHere: boolean) => void }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, role, accountStatus } = useAuth();
  const userId = user?.id;
  const waiting = accountStatus === 'waitlist' && !isStaffRole(role);
  const [reachable, setReachable] = useState(false);

  useEffect(() => {
    if (!userId || waiting) return;
    let cancelled = false;
    void Promise.all([
      supabase.from('profiles').select('ai_features_enabled').eq('id', userId).maybeSingle(),
      // La stessa biografia che apre /workspace.
      supabase
        .from('biographies')
        .select('status')
        .eq('user_id', userId)
        .is('translation_of', null)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]).then(([profile, latest]) => {
      if (cancelled || profile.data?.ai_features_enabled !== true) return;
      const panelHere = document.querySelector(ECHO_PANEL) !== null;
      setReachable(panelHere || (latest.data != null && editorHasEcho(latest.data.status)));
    });
    return () => {
      cancelled = true;
    };
  }, [userId, waiting]);

  const ask = () => {
    const panelHere = document.querySelector(ECHO_PANEL) !== null;
    if (panelHere) window.dispatchEvent(new Event(OPEN_ECHO_PANEL_EVENT));
    // Fuori dall'editor Echo non c'è: si apre l'ultima biografia, dove il pannello è già aperto.
    else router.push('/workspace');
    onAsk(panelHere);
  };

  if (!reachable || waiting) return null;
  return (
    <Button type="button" className="w-full min-h-11" onClick={ask}>
      <MessageCircle className="h-4 w-4 mr-2" aria-hidden />
      {t.helpDialog.askEcho}
    </Button>
  );
}

export function HelpDialog({
  open,
  onOpenChange,
  isAuthenticated = false,
}: HelpDialogProps) {
  const { t, language } = useTranslation();
  const echoRequested = useRef(false);

  const manualLocale = useMemo(() => {
    const lang = language as keyof typeof MANUAL_META.languages;
    return MANUAL_META.languages[lang] ? lang : 'en';
  }, [language]);

  const downloadName = useMemo(
    () =>
      `biography-library-manual-v${MANUAL_META.version}-${MANUAL_META.date}-${manualLocale}.md`,
    [manualLocale]
  );

  const manualHref = `/help/biography-library-manual.${manualLocale}.md`;

  const versionLine = t.helpDialog.manualVersion
    .replace('{version}', MANUAL_META.version)
    .replace('{date}', MANUAL_META.date);

  const handleAskEcho = (panelHere: boolean) => {
    echoRequested.current = panelHere;
    onOpenChange(false);
  };

  // Alla chiusura la finestra riporterebbe il fuoco sul pulsante Aiuto: qui va al campo di Echo.
  const handleCloseAutoFocus = (event: Event) => {
    if (!echoRequested.current) return;
    echoRequested.current = false;
    event.preventDefault();
    document.querySelector(ECHO_PANEL)?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    document.querySelector<HTMLElement>(ECHO_INPUT)?.focus();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        closeLabel={t.common.close}
        onCloseAutoFocus={handleCloseAutoFocus}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CircleHelp className="h-5 w-5" aria-hidden />
            {t.helpDialog.title}
          </DialogTitle>
          <DialogDescription>{t.helpDialog.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 pt-1">
          {isAuthenticated ? (
            <AskEchoButton onAsk={handleAskEcho} />
          ) : (
            <Button type="button" variant="outline" className="w-full" asChild>
              <Link href="/" onClick={() => onOpenChange(false)}>
                {t.helpDialog.requestAccess}
              </Link>
            </Button>
          )}

          <div className="rounded-lg border border-border px-3 py-3 space-y-2">
            <p className="text-sm text-foreground">{t.helpDialog.downloadManual}</p>
            <p className="text-xs text-muted-foreground">{versionLine}</p>
            <p className="text-xs text-muted-foreground">{t.helpDialog.downloadHint}</p>
            <Button type="button" variant="secondary" className="w-full" asChild>
              <a href={manualHref} download={downloadName}>
                <Download className="h-4 w-4 mr-2" aria-hidden />
                {t.helpDialog.downloadManual}
              </a>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

type HelpTriggerProps = {
  className?: string;
  onClick: () => void;
};

export function HelpTriggerButton({ className, onClick }: HelpTriggerProps) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={onClick}
      className={className}
      aria-label={t.helpDialog.openAria}
    >
      <CircleHelp className="h-4 w-4 shrink-0" aria-hidden />
      <span>{t.helpDialog.title}</span>
    </button>
  );
}
