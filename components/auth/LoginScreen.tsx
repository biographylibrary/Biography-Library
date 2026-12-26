'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/logo';
import { Loader as Loader2, CircleAlert as AlertCircle } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { postLoginPath } from '@/lib/waitlist';
import { safeInternalPath } from '@/lib/safe-internal-path';
import { markBetaLoginNotice } from '@/lib/beta-login-notice';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/lib/supabase';
import { rememberThisDevice } from '@/lib/trusted-device';
import { toast } from 'sonner';

export function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [stayConnected, setStayConnected] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [signedInHere, setSignedInHere] = useState(false);
  const { signIn, user, loading, profileReady, accountStatus, role } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnToParam = safeInternalPath(searchParams.get('returnTo'));
  const returnTo =
    returnToParam === '/echo' || returnToParam === '/echo/'
      ? '/dashboard'
      : returnToParam;
  const signedOut = searchParams.get('signedOut') === '1';
  const sessionExpired = searchParams.get('session_expired') === '1';
  const redirectAllowed = signedInHere || (!signedOut && !sessionExpired);
  const { t } = useTranslation();

  useEffect(() => {
    if (!loading && profileReady && user && redirectAllowed) {
      router.push(returnTo && accountStatus !== 'waitlist'
        ? returnTo
        : postLoginPath({ accountStatus, role }));
    }
  }, [user, loading, profileReady, router, returnTo, redirectAllowed, accountStatus, role, signedInHere]);

  useEffect(() => {
    try {
      const n = sessionStorage.getItem('bl_auth_notice');
      if (n === 'account_suspended') {
        setError(t.auth.accountSuspended);
        sessionStorage.removeItem('bl_auth_notice');
      }
    } catch {
      /* ignore */
    }
  }, [t.auth.accountSuspended]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const { error, emailNotConfirmed } = await signIn(email, password);
    if (emailNotConfirmed) {
      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
      return;
    }
    if (error) {
      setError(
        error === 'ACCOUNT_SUSPENDED'
          ? t.auth.accountSuspended
          : error === 'INVALID_CREDENTIALS'
            ? t.auth.invalidCredentials
            : error === 'TOO_MANY_REQUESTS'
              ? t.toast.tooManyRequests
              : t.toast.requestFailed
      );
      setIsLoading(false);
      return;
    }
    if (stayConnected) {
      const { data } = await supabase.auth.getSession();
      const outcome = data.session
        ? await rememberThisDevice(data.session.access_token)
        : 'failed';
      if (outcome !== 'ok') {
        toast.error(
          outcome === 'staff_not_allowed' ? t.trustedDevices.staffNotAllowed : t.trustedDevices.failed
        );
      }
    }
    setSignedInHere(true);
    markBetaLoginNotice();
  };

  if (loading || !profileReady || (user && redirectAllowed)) {
    return (
      <div className="h-full flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[400px] animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center space-y-2 mb-8">
            <div className="flex items-center justify-center mb-6">
              <Logo height={64} />
            </div>
            <h1 className="text-2xl font-serif tracking-tight">{t.auth.welcomeBack}</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {sessionExpired && !error && (
              <p role="status" className="notice tone-info p-3 text-sm">
                {t.auth.sessionExpired}
              </p>
            )}
            {error && (
              <div role="alert" className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">{t.auth.email}</Label>
              <Input
                id="email"
                type="email"
                placeholder={t.auth.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">{t.auth.password}</Label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-muted-foreground hover:text-primary transition-colors"
                >
                  {t.auth.forgotPassword}
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                placeholder={t.auth.enterPassword}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="h-11"
              />
            </div>

            <div className="flex items-start gap-3 py-1">
              <Checkbox
                id="stay-connected"
                className="mt-0.5 h-5 w-5"
                checked={stayConnected}
                onCheckedChange={(checked) => setStayConnected(checked === true)}
                aria-describedby="stay-connected-hint"
              />
              <div className="space-y-1">
                <Label htmlFor="stay-connected" className="leading-snug">
                  {t.trustedDevices.stay}
                </Label>
                <p id="stay-connected-hint" className="text-xs text-muted-foreground">
                  {t.trustedDevices.stayDescription}
                </p>
              </div>
            </div>

            <Button type="submit" className="w-full h-11" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t.auth.loggingIn}
                </>
              ) : (
                t.auth.signIn
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            {t.auth.dontHaveAccount}{' '}
            <Link
              href="/"
              className="text-primary hover:text-primary/80 transition-colors"
            >
              {t.auth.createOne}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
