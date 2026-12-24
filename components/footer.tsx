'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { formatUmYear, umYearFromDate } from '@/lib/um';
import { useAuth } from '@/lib/auth-context';
import { isTellPage } from '@/lib/story/tell-page';
import { HelpDialog, HelpTriggerButton } from '@/components/help/HelpDialog';

export function Footer() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [helpOpen, setHelpOpen] = useState(false);
  const pathname = usePathname();

  if (isTellPage(pathname)) return null;

  const umLabel = `${t.umId.yearWord} ${formatUmYear(umYearFromDate(new Date()), 'short')}`;

  return (
    <footer className="shrink-0 border-t border-border bg-[#ECE9E4] dark:bg-[#1F2121] mt-auto py-2 flex items-center">
      <div className="w-full px-2 sm:px-4">
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-1.5">
            <p className="text-xs text-muted-foreground">
              {t.footer.hostedInSwitzerland}
              <span> · {umLabel}</span>
            </p>
          </div>
          <div className="flex w-full items-center justify-center flex-nowrap whitespace-nowrap gap-[0.35em] text-muted-foreground text-[clamp(8px,2.15vw,12px)]">
            <HelpTriggerButton
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
              onClick={() => setHelpOpen(true)}
            />
            <span>•</span>
            <Link href="/support-us" className="hover:text-foreground transition-colors">
              {t.footer.supportUs}
            </Link>
            <span>•</span>
            <Link href="/terms-of-service" className="hover:text-foreground transition-colors">
              {t.footer.termsOfService}
            </Link>
            <span>•</span>
            <Link href="/privacy-policy" className="hover:text-foreground transition-colors">
              {t.footer.privacyPolicy}
            </Link>
            <span>•</span>
            <Link href="/cookie-policy" className="hover:text-foreground transition-colors">
              {t.footer.cookiePolicy}
            </Link>
            <span>•</span>
            <Link href="/credits" className="hover:text-foreground transition-colors">
              {t.footer.credits}
            </Link>
            <span>•</span>
            <Link href="/um-identifier" className="hover:text-foreground transition-colors">
              {t.footer.umIdentifier}
            </Link>
          </div>
        </div>
      </div>
      <HelpDialog
        open={helpOpen}
        onOpenChange={setHelpOpen}
        isAuthenticated={Boolean(user)}
      />
    </footer>
  );
}
