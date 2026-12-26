'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/lib/i18n/i18n-context';

export default function NotFound() {
  const { t } = useTranslation();
  const pathname = usePathname();
  // Gli identificativi UM si aprono anche dalla radice: `/UM-0000-…` porta a `/id/…`.
  const isIdentifier = /^\/(id\/|um[-\s\d])/i.test(pathname ?? '');

  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 p-8 text-center">
      <h1 className="text-2xl">{t.notFoundPage.title}</h1>
      <p className="text-muted-foreground max-w-md">{isIdentifier ? t.umId.notFound : t.notFoundPage.body}</p>
      <Button asChild className="min-h-[44px]">
        <Link href="/">{t.notFoundPage.home}</Link>
      </Button>
    </div>
  );
}
