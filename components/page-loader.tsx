'use client';

import { Loader } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { cn } from '@/lib/utils';

/** Attesa di una pagina o di una sua parte, annunciata anche ai lettori di schermo. */
export function PageLoader({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <div role="status" className={cn('flex items-center justify-center', className)}>
      <Loader className="h-6 w-6 animate-spin text-muted-foreground" aria-hidden />
      <span className="sr-only">{t.common.loading}</span>
    </div>
  );
}
