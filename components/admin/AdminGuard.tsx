'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldOff } from 'lucide-react';
import { useAuth, ADMIN_ROLES } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/i18n-context';

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, role, loading, profileReady } = useAuth();
  const { t } = useTranslation();
  const router = useRouter();
  const [countdown, setCountdown] = useState(3);

  // Il ruolo arriva dopo la sessione: finché manca non si può dire «accesso negato».
  const waiting = loading || (user !== null && !profileReady);
  const isAllowed = !waiting && user && role !== null && ADMIN_ROLES.includes(role);

  const isDenied = !waiting && !isAllowed;

  useEffect(() => {
    if (!isDenied) return;

    const target = !user ? '/login' : '/dashboard';
    const timer = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(timer);
          router.replace(target);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isDenied, user, router]);

  if (waiting) return null;

  if (isDenied) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="flex justify-center mb-5">
            <div className="p-4 rounded-2xl tone-danger">
              <ShieldOff className="h-8 w-8" />
            </div>
          </div>
          <h1 className="text-xl text-foreground mb-2">{t.admin.guardAccessDenied}</h1>
          <p className="text-sm text-muted-foreground mb-5">
            {t.admin.guardAccessDeniedMessage}
          </p>
          <p className="text-xs text-muted-foreground">
            {t.admin.guardRedirectingIn.replace('{seconds}', String(countdown))}
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
