import { NextRequest, NextResponse } from 'next/server';
import { buildServiceClient } from '@/lib/server/service-client';
import {
  canManageTargetAccount,
  getCallerStaffContext,
  isAdminOrSuperAdmin,
  type StaffRole,
} from '@/lib/server/admin-api-auth';
import { deleteAccount } from '@/lib/server/delete-account';
import { sendAccountDeletedEmail } from '@/lib/server/email';

export async function DELETE(_req: NextRequest, props: { params: Promise<{ userId: string }> }) {
  const params = await props.params;
  const targetId = params.userId;
  const ctx = await getCallerStaffContext(_req);
  if (!ctx || !isAdminOrSuperAdmin(ctx.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const service = buildServiceClient();
  const { data: target, error: targetErr } = await service
    .from('profiles')
    .select('id, email, role, language')
    .eq('id', targetId)
    .maybeSingle();

  if (targetErr || !target) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const targetRole = (target as { role: StaffRole }).role;
  if (!canManageTargetAccount(ctx.role, ctx.userId, targetRole, targetId)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const email = (target as { email?: string | null }).email ?? null;

  try {
    await deleteAccount(service, targetId);
  } catch (e) {
    console.error('[admin/delete user]', e);
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
  }

  // Solo adesso: una conferma di eliminazione non può partire prima dell'eliminazione.
  if (email) {
    try {
      await sendAccountDeletedEmail(email, (target as { language?: string }).language);
    } catch (e) {
      console.error('[admin/delete user] email', e);
    }
  }

  await service.from('admin_action_log').insert({
    performed_by: ctx.userId,
    action_type: 'user_delete',
    target_type: 'user',
    target_id: targetId,
  });

  return NextResponse.json({ ok: true });
}
