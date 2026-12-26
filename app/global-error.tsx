'use client';

import { useEffect, useState } from 'react';
import { APP_VERSION } from '@/lib/app-version';
import { logger } from '@/lib/logger';

/** Qui i testi dell'app non ci sono più: poche parole, nella lingua del browser. */
const COPY = {
  en: ['Something went wrong', 'What you had saved is safe.', 'Reload the page'],
  it: ['Qualcosa non ha funzionato', 'Ciò che avevi salvato è al sicuro.', 'Ricarica la pagina'],
  fr: ['Un problème est survenu', 'Ce que vous aviez enregistré est en sécurité.', 'Recharger la page'],
  de: ['Etwas hat nicht funktioniert', 'Was Sie gespeichert hatten, ist sicher.', 'Seite neu laden'],
} as const;

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [language, setLanguage] = useState<keyof typeof COPY>('en');
  useEffect(() => {
    const preferred = navigator.language.slice(0, 2);
    if (preferred in COPY) setLanguage(preferred as keyof typeof COPY);
    logger.critical('Unhandled app error', {
      scope: 'global-error',
      name: error?.name,
      message: error?.message,
      digest: error?.digest,
      version: APP_VERSION,
      stack: error?.stack,
      pathname: typeof window !== 'undefined' ? window.location.pathname : null,
    });
  }, [error]);

  return (
    <html lang={language}>
      <body>
        <div style={{ padding: '2rem', textAlign: 'center', fontSize: '1.25rem' }}>
          <h2>{COPY[language][0]}</h2>
          <p>{COPY[language][1]}</p>
          {/* Dopo una pubblicazione mancano i file della versione vecchia: solo ricaricare li ritrova. */}
          <button style={{ padding: '0.75rem 1.5rem', fontSize: '1.25rem' }} onClick={() => window.location.reload()}>
            {COPY[language][2]}
          </button>
        </div>
      </body>
    </html>
  );
}
