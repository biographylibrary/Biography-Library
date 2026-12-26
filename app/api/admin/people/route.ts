import { NextRequest, NextResponse } from 'next/server';
import { getCallerStaffContext, isAdminOrSuperAdmin, isStaffModerator } from '@/lib/server/admin-api-auth';
import { buildServiceClient } from '@/lib/server/service-client';

export const dynamic = 'force-dynamic';

/** Quanti nomi per richiesta: di più allungherebbe troppo l'indirizzo della lettura. */
const MAX_IDS = 200;

/**
 * Nomi delle persone citate nelle pagine dello staff. Un revisore non legge i profili altrui:
 * da qui riceve solo il nome; l'email la vedono gli amministratori.
 */
export async function POST(req: NextRequest) {
  const ctx = await getCallerStaffContext(req);
  if (!ctx || !isStaffModerator(ctx.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const body = (await req.json().catch(() => null)) as { ids?: unknown } | null;
  const ids = Array.isArray(body?.ids) ? body.ids.filter((id): id is string => typeof id === 'string') : [];
  if (ids.length === 0 || ids.length > MAX_IDS) {
    return NextResponse.json({ error: 'ids required' }, { status: 400 });
  }
  const { data, error } = await buildServiceClient().from('profiles').select('id, name, email').in('id', ids);
  if (error) return NextResponse.json({ error: 'server_error' }, { status: 500 });
  const withEmail = isAdminOrSuperAdmin(ctx.role);
  return NextResponse.json(
    {
      people: (data ?? []).map((person) => ({
        id: person.id,
        name: person.name ?? null,
        email: withEmail ? person.email ?? null : null,
      })),
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
