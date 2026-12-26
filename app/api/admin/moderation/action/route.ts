import { NextRequest, NextResponse } from 'next/server';
import { STAFF_DECISIONS, type StaffDecision } from '@/lib/moderation/types';
import { getCallerStaffContext, isAdminOrSuperAdmin, isStaffModerator } from '@/lib/server/admin-api-auth';
import {
  claimReportReview,
  decideReport,
  saveModeratorNotes,
  takeOwnership,
} from '@/lib/server/moderation-decide-pipeline';
import { buildServiceClient } from '@/lib/server/service-client';

type ActionBody = {
  action?: string;
  reportId?: string;
  biographyId?: string;
  decision?: string;
  /** Motivo scritto per l'autore. */
  note?: unknown;
  expectedStatus?: unknown;
  /** Note interne. */
  text?: unknown;
  /** Una pagina aperta con la versione precedente manda qui il motivo, e altri campi che il server ricava da sé. */
  notificationMessage?: unknown;
};

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export async function POST(req: NextRequest) {
  const ctx = await getCallerStaffContext(req);
  if (!ctx || !isStaffModerator(ctx.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  let body: ActionBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const reportId = body.reportId?.trim();
  if (!reportId) {
    return NextResponse.json({ error: 'reportId required' }, { status: 400 });
  }
  const service = buildServiceClient();

  switch (body.action) {
    case 'claim_review': {
      const result = await claimReportReview(service, reportId, ctx.userId);
      return NextResponse.json(result, { status: result.error ? 500 : 200 });
    }
    case 'take_ownership': {
      const result = await takeOwnership(service, reportId, {
        userId: ctx.userId,
        isAdmin: isAdminOrSuperAdmin(ctx.role),
      });
      return NextResponse.json(result, { status: result.conflict ? 409 : result.error ? 500 : 200 });
    }
    case 'save_notes': {
      const result = await saveModeratorNotes(service, reportId, text(body.text, 10_000));
      return NextResponse.json(result, { status: result.error ? 500 : 200 });
    }
    case 'decide': {
      const decision = body.decision as StaffDecision;
      if (!STAFF_DECISIONS.includes(decision)) {
        return NextResponse.json({ error: 'Invalid decision' }, { status: 400 });
      }
      const result = await decideReport(service, {
        reportId,
        decision,
        actorId: ctx.userId,
        note: decision === 'request_edit' ? text(body.note ?? body.notificationMessage, 4000) : undefined,
        biographyId: text(body.biographyId, 100) || undefined,
        expectedStatus: text(body.expectedStatus, 100) || undefined,
      });
      return NextResponse.json(
        {
          error: result.error,
          conflict: result.conflict === true,
          claimedByName: result.claimedByName ?? null,
          blocked: result.blocked?.code,
          notified: result.notified !== false,
        },
        { status: result.conflict || result.blocked ? 409 : result.error ? 500 : 200 }
      );
    }
    default:
      return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  }
}
