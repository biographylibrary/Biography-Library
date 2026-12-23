import { createClient } from '@supabase/supabase-js';
import type { AnyClient } from '@/lib/server/service-client';

/** Client anonimo senza sessione salvata, per operazioni di accesso lato server. */
export function buildAnonClient(): AnyClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  }) as AnyClient;
}
