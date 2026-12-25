import { supabase } from '@/lib/supabase';

type ResendError = { status?: number; message: string };

/** Rimanda l'email di conferma. Chi chiama mostra l'errore: un «inviata» falso fa aspettare a vuoto. */
export async function resendConfirmation(email: string): Promise<{ error: ResendError | null }> {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
  });
  return { error };
}

export function resendErrorText(
  error: ResendError,
  copy: { tooManyRequests: string; requestFailed: string }
): string {
  return error.status === 429 ? copy.tooManyRequests : copy.requestFailed;
}
