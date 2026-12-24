'use client';

import { usePathname } from 'next/navigation';
import { Header } from '@/components/header';
import { isTellPage } from '@/lib/story/tell-page';

const PUBLIC_ROUTES_WITHOUT_HEADER: string[] = [];

export function ConditionalHeader() {
  const pathname = usePathname();
  if (isTellPage(pathname)) return null;
  if (PUBLIC_ROUTES_WITHOUT_HEADER.includes(pathname ?? '')) return null;
  return <Header />;
}
