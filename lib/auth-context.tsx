'use client';

import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { clearSupabaseAuthStorage, redirectAfterSignOut } from './auth-storage';
import {
  canRestoreSession,
  forgetThisDevice,
  markSignedOut,
  renewThisDevice,
  restoreDeviceSession,
} from './trusted-device';
import { translations, type Language } from '@/lib/i18n/translations';
import { extractWeakPasswordReasons, resolvePasswordAuthError } from '@/lib/password-policy';
import type { AccountStatus } from '@/lib/waitlist';
import { PLATFORM_STAFF_ROLES } from '@/lib/server/staff-roles';

type FontSize = 'small' | 'normal' | 'large' | 'extra-large';

export type UserRole = 'user' | 'reviewer' | 'admin' | 'super_admin';

export const ADMIN_ROLES: UserRole[] = [...PLATFORM_STAFF_ROLES];

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  profileReady: boolean;
  role: UserRole | null;
  accountStatus: AccountStatus | null;
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
  signIn: (email: string, password: string) => Promise<{ error: string | null; emailNotConfirmed?: boolean }>;
  signUp: (email: string, password: string, name: string, language: Language) => Promise<{ error: string | null; emailConfirmRequired?: boolean }>;
  /** Esce da questo dispositivo; con `everywhere` chiude le sessioni su tutti. */
  signOut: (options?: { redirectToLogin?: boolean; everywhere?: boolean }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Stessa persona con gli stessi dati: le date di accesso cambiano a ogni rinnovo e non contano. */
function sameUser(a: User | null, b: User | null): boolean {
  const essence = (user: User | null) =>
    user && JSON.stringify([user.id, user.email, user.email_confirmed_at, user.user_metadata, user.app_metadata]);
  return essence(a) === essence(b);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const userIdRef = useRef<string | undefined>(undefined);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileReady, setProfileReady] = useState(false);
  const [role, setRole] = useState<UserRole | null>(null);
  const [accountStatus, setAccountStatus] = useState<AccountStatus | null>(null);
  const [fontSize, setFontSize] = useState<FontSize>('normal');

  const loadProfile = useCallback(async (userId: string) => {
    type ProfileRow = {
      ui_font_size?: string | null;
      role?: string | null;
      account_status?: string | null;
    };

    let data: ProfileRow | null = null;

    const full = await supabase
      .from('profiles')
      .select('ui_font_size, role, account_status')
      .eq('id', userId)
      .maybeSingle();

    if (full.error) {
      const legacy = await supabase
        .from('profiles')
        .select('ui_font_size, role')
        .eq('id', userId)
        .maybeSingle();
      data = legacy.data as ProfileRow | null;
    } else {
      data = full.data as ProfileRow | null;
    }

    if (!data) {
      setRole(null);
      setAccountStatus(null);
      setProfileReady(true);
      return;
    }

    const status = data.account_status;
    if (status === 'suspended') {
      try {
        sessionStorage.setItem('bl_auth_notice', 'account_suspended');
      } catch {
        /* ignore */
      }
      await supabase.auth.signOut();
      setRole(null);
      setAccountStatus(null);
      setProfileReady(true);
      return;
    }

    if (status === 'waitlist' || status === 'active') {
      setAccountStatus(status);
    } else {
      setAccountStatus('active');
    }

    if (data.role && ['user', 'reviewer', 'admin', 'super_admin'].includes(data.role)) {
      setRole(data.role as UserRole);
    } else {
      setRole(null);
    }

    if (data?.ui_font_size) {
      setFontSize(data.ui_font_size as FontSize);
      const fontSizeMap: Record<FontSize, string> = {
        'small': '90%',
        'normal': '100%',
        'large': '115%',
        'extra-large': '130%',
      };
      document.documentElement.style.fontSize = fontSizeMap[data.ui_font_size as FontSize];
    }
    setProfileReady(true);
  }, []);

  /**
   * L'accesso si rinnova da solo ogni ora e a ogni ritorno sulla scheda: la persona è la
   * stessa. Un oggetto nuovo farebbe ricaricare le pagine sopra il testo non ancora salvato.
   */
  const applyUser = useCallback((next: User | null) => {
    const changed = next?.id !== userIdRef.current;
    userIdRef.current = next?.id;
    setUser((prev) => (sameUser(prev, next) ? prev : next));
    if (!next) {
      setRole(null);
      setAccountStatus(null);
      setProfileReady(true);
      return;
    }
    if (changed) setProfileReady(false);
    void loadProfile(next.id);
  }, [loadProfile]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      applyUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        // Accesso lungo: il telefono ha perso i dati locali ma il cookie c'è ancora.
        // Fuori dalla callback: setSession qui dentro aspetterebbe il proprio lucchetto.
        if (event === 'INITIAL_SESSION' && !session && canRestoreSession()) {
          setTimeout(() => {
            void (async () => {
              try {
                const restored = await restoreDeviceSession();
                if (restored) await supabase.auth.setSession(restored);
              } finally {
                setLoading(false);
              }
            })();
          }, 0);
          return;
        }
        if (event === 'SIGNED_IN' && session) markSignedOut(false);
        if ((event === 'INITIAL_SESSION' || event === 'SIGNED_IN') && session) {
          void renewThisDevice(session.access_token);
        }
        setSession(session);
        applyUser(session?.user ?? null);
        // Wait for INITIAL_SESSION so we do not flash login/register forms before
        // persisted session is restored (getSession can briefly return null).
        if (event === 'INITIAL_SESSION') {
          setLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [applyUser]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      const msg = error.message?.toLowerCase() ?? '';
      if (msg.includes('banned') || msg.includes('ban')) {
        return { error: 'ACCOUNT_SUSPENDED' };
      }
      if (msg.includes('email not confirmed')) return { error: null, emailNotConfirmed: true };
      if (msg.includes('invalid login credentials')) return { error: 'INVALID_CREDENTIALS' };
      return { error: error.status === 429 ? 'TOO_MANY_REQUESTS' : 'REQUEST_FAILED' };
    }
    if (data.user && !data.user.email_confirmed_at) {
      return { error: null, emailNotConfirmed: true };
    }
    if (data.user) {
      const { data: prof, error: profErr } = await supabase
        .from('profiles')
        .select('account_status')
        .eq('id', data.user.id)
        .maybeSingle();
      const status = (prof as { account_status?: string } | null)?.account_status;
      if (!profErr && status === 'suspended') {
        await supabase.auth.signOut();
        return { error: 'ACCOUNT_SUSPENDED' };
      }
    }
    return { error: null };
  }, []);

  const signUp = useCallback(async (email: string, password: string, name: string, language: Language) => {
    const redirectTo = typeof window !== 'undefined'
      ? `${window.location.origin}/auth/callback`
      : '/auth/callback';

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, language },
        emailRedirectTo: redirectTo,
      },
    });

    // Il profilo lo crea il trigger handle_new_user dai metadati (name, language).

    const emailConfirmRequired = !error && data.user && !data.session;
    if (error) {
      const authCopy = (translations[language] ?? translations.en).auth;
      const resolvedError = resolvePasswordAuthError(error, authCopy, password);
      const reasons = extractWeakPasswordReasons(error);
      return {
        error: resolvedError,
        ...(reasons ? { reasons } : {}),
        emailConfirmRequired: false,
      };
    }
    return { error: null, emailConfirmRequired: emailConfirmRequired ?? false };
  }, []);

  const signOut = useCallback(async (options?: { redirectToLogin?: boolean; everywhere?: boolean }) => {
    userIdRef.current = undefined;
    setUser(null);
    setSession(null);
    setRole(null);
    setAccountStatus(null);
    setProfileReady(true);

    markSignedOut(true);
    await forgetThisDevice();

    try {
      // Uscire qui non deve scollegare il telefono di chi racconta.
      const { error } = await supabase.auth.signOut({
        scope: options?.everywhere ? 'global' : 'local',
      });
      if (error) {
        await supabase.auth.signOut({ scope: 'local' });
      }
    } catch {
      try {
        await supabase.auth.signOut({ scope: 'local' });
      } catch {
        /* fall through to manual clear */
      }
    }

    clearSupabaseAuthStorage();

    if (options?.redirectToLogin) {
      redirectAfterSignOut();
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, session, loading, profileReady, role, accountStatus, fontSize, setFontSize, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
