'use client';

import Link from 'next/link';
import { Mic, PenLine } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { tellPath } from '@/lib/story/tell-page';
import { cn } from '@/lib/utils';

const CARD =
  'flex min-h-28 w-full items-center gap-4 rounded-2xl px-5 py-4 text-left hover:opacity-90';

/** La scelta a ogni apertura: raccontare soltanto, oppure anche scrivere. */
export function ModeChoice({ biographyId, canTell }: { biographyId: string; canTell: boolean }) {
  const { t } = useTranslation();
  const copy = t.tell;
  return (
    <div className="grid gap-3">
      {canTell && (
        <Link
          href={tellPath(biographyId)}
          className={cn(CARD, 'bg-[#8a3a4a] text-white dark:bg-[#a94c5f]')}
        >
          <Mic aria-hidden className="h-9 w-9 shrink-0" />
          <span>
            <span className="block text-2xl leading-tight">{copy.modeSimple}</span>
            <span className="block text-base">{copy.modeSimpleDetail}</span>
          </span>
        </Link>
      )}
      <Link
        href={`/biography/${biographyId}/edit`}
        className={cn(CARD, 'bg-brand-greenLight text-brand-ink')}
      >
        <PenLine aria-hidden className="h-9 w-9 shrink-0" />
        <span>
          <span className="block text-2xl leading-tight">{copy.modeExpert}</span>
          <span className="block text-base">{copy.modeExpertDetail}</span>
        </span>
      </Link>
    </div>
  );
}
