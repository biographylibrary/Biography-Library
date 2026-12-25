import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { SupportPage } from '@/components/support/SupportPage';
import { SupportPlaceholder } from '@/components/support/SupportPlaceholder';
import { translations, type Language } from '@/lib/i18n/translations';
import { readSupportConfig } from '@/lib/server/support-config';

// L'interruttore e le coordinate si leggono a ogni richiesta, mai durante la compilazione.
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  if (!readSupportConfig()) return {};
  // La lingua vive nel browser; il cookie bl_lang ne è la copia leggibile dal server.
  const saved = (await cookies()).get('bl_lang')?.value ?? '';
  const language: Language = saved in translations ? (saved as Language) : 'en';
  return translations[language].supportUs.meta;
}

export default function SupportUsPage() {
  const config = readSupportConfig();
  return config ? <SupportPage config={config} /> : <SupportPlaceholder />;
}
