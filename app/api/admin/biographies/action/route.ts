import { NextRequest, NextResponse } from 'next/server';
import type { RejectedPassage } from '@/lib/moderation/types';
import { getCallerStaffContext, isStaffModerator } from '@/lib/server/admin-api-auth';
import {
  ADMIN_BIOGRAPHY_ACTIONS,
  applyAdminBiographyAction,
  type AdminBiographyAction,
} from '@/lib/server/admin-biography-actions';
import { buildServiceClient } from '@/lib/server/service-client';

export const runtime = 'nodejs';

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

function readPassages(value: unknown): RejectedPassage[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.slice(0, 200).map((p) => ({
    section_key: text(p?.section_key, 100) || 'freeflow',
    ai_reason: text(p?.ai_reason, 1000),
  }));
}

/**
 * Azioni dello staff su una biografia: presa in carico, approvazione, rifiuto,
 * congelamento, pubblicazione forzata, rimozione. Una sola porta: chiude anche i
 * casi, lascia traccia e avvisa l'autore. `note` e `rejectedPassages` servono al rifiuto.
 */
export async function POST(req: NextRequest) {
  const ctx = await getCallerStaffContext(req);
  if (!ctx || !isStaffModerator(ctx.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  let body: { biographyId?: string; action?: string; note?: unknown; rejectedPassages?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const biographyId = body.biographyId?.trim();
  const action = body.action as AdminBiographyAction | undefined;
  if (!biographyId) {
    return NextResponse.json({ error: 'biographyId required' }, { status: 400 });
  }
  if (!action || !ADMIN_BIOGRAPHY_ACTIONS.includes(action)) {
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }

  const result = await applyAdminBiographyAction(buildServiceClient(), {
    biographyId,
    action,
    actorId: ctx.userId,
    note: text(body.note, 4000) || undefined,
    rejectedPassages: readPassages(body.rejectedPassages),
  });
  if (result.blocked) {
    return NextResponse.json(
      { error: result.blocked.code, message: result.blocked.message },
      { status: 409 }
    );
  }
  if (result.conflict) {
    return NextResponse.json({ error: 'status_changed' }, { status: 409 });
  }
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }
  return NextResponse.json({ ok: true, status: result.status, notified: result.notified !== false });
}
