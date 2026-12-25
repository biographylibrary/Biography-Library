'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Loader as Loader2 } from 'lucide-react';
import { postLoginPath } from '@/lib/waitlist';
import { markBetaLoginNotice } from '@/lib/beta-login-notice';

async function destinationForUser(userId: string): Promise<string> {
  const { data } = await supabase
    .from('profiles')
    .select('account_status, role')
    .eq('id', userId)
    .maybeSingle();
  return postLoginPath({
    accountStatus: (data as { account_status?: string } | null)?.account_status,
    role: (data as { role?: string } | null)?.role,
  });
}

async function triggerWelcomeEmail(userId: string): Promise<void> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.access_token) return;
  try {
    await fetch('/api/auth/welcome-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ userId }),
    });
  } catch {
    /* best-effort */
  }
}

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const handleCallback = async () => {
      const hash = window.location.hash;
      const searchParams = new URLSearchParams(window.location.search);

      const code = searchParams.get('code');
      const tokenHash = searchParams.get('token_hash');
      const type = searchParams.get('type');
      // Supabase mette l'errore nel frammento quando il link è scaduto o già usato.
      const hashParams = new URLSearchParams(hash.replace(/^#/, ''));
      const errorParam = searchParams.get('error') ?? hashParams.get('error');
      const errorDescription = searchParams.get('error_description') ?? hashParams.get('error_description');

      if (errorParam) {
        router.replace(`/verify-email?error=${encodeURIComponent(errorDescription ?? errorParam)}`);
        return;
      }

      if (code) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          router.replace(`/verify-email?error=${encodeURIComponent(error.message)}`);
        } else {
          if (data.session?.user?.id) {
            markBetaLoginNotice();
            await triggerWelcomeEmail(data.session.user.id);
            router.replace(await destinationForUser(data.session.user.id));
          } else {
            router.replace('/login');
          }
        }
        return;
      }

      if (tokenHash && (type === 'signup' || type === 'email' || type === 'recovery')) {
        const otpType = type === 'recovery' ? 'recovery' : 'signup';
        const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: otpType as 'signup' | 'recovery' });
        if (error) {
          router.replace(`/verify-email?error=${encodeURIComponent(error.message)}`);
        } else if (type === 'recovery') {
          router.replace('/reset-password');
        } else {
          if (data.session?.user?.id) {
            markBetaLoginNotice();
            await triggerWelcomeEmail(data.session.user.id);
            router.replace(await destinationForUser(data.session.user.id));
          } else {
            router.replace('/login');
          }
        }
        return;
      }

      if (hash && hash.includes('access_token')) {
        const params = new URLSearchParams(hash.substring(1));
        const accessToken = params.get('access_token');
        const refreshToken = params.get('refresh_token');
        const hashType = params.get('type');

        if (accessToken && refreshToken) {
          const { data, error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
          if (error) {
            router.replace(`/verify-email?error=${encodeURIComponent(error.message)}`);
          } else if (hashType === 'recovery') {
            router.replace('/reset-password');
          } else {
            if (data.session?.user?.id) {
              markBetaLoginNotice();
              await triggerWelcomeEmail(data.session.user.id);
              router.replace(await destinationForUser(data.session.user.id));
            } else {
              router.replace('/login');
            }
          }
          return;
        }
      }

      router.replace('/login');
    };

    handleCallback();
  }, [router]);

  return (
    <div className="h-full flex items-center justify-center bg-background">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}
