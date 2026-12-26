import { NextRequest, NextResponse } from 'next/server';
import { buildServiceClient } from '@/lib/server/service-client';
import {
  canManageTargetAccount,
  getCallerStaffContext,
  type StaffRole,
} from '@/lib/server/admin-api-auth';

const ALLOWED_ROLES = new Set(['user', 'reviewer', 'admin', 'super_admin']);

export async function PATCH(req: NextRequest, props: { params: Promise<{ userId: string }> }) {
  const params = await props.params;
  const targetId = params.userId;
  const ctx = await getCallerStaffContext(req);
  if (!ctx || ctx.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  let body: { role?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const newRole = body.role?.trim();
  if (!newRole || !ALLOWED_ROLES.has(newRole)) {
    return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
  }

  if (targetId === ctx.userId) {
    return NextResponse.json({ error: 'Cannot change own role' }, { status: 400 });
  }

  const service = buildServiceClient();
  const { data: target, error: targetErr } = await service
    .from('profiles')
    .select('id, role, account_status')
    .eq('id', targetId)
    .maybeSingle();

  if (targetErr || !target) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const oldRole = (target as { role: StaffRole }).role;
  const wasSuspended = (target as { account_status?: string }).account_status === 'suspended';
  if (!canManageTargetAccount(ctx.role, ctx.userId, oldRole, targetId)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const staff = newRole === 'reviewer' || newRole === 'admin' || newRole === 'super_admin';
  const patch: Record<string, unknown> = { role: newRole };
  if (staff) {
    patch.account_status = 'active';
    patch.waitlist_granted_at = new Date().toISOString();
  }

  const { error: upErr } = await service
    .from('profiles')
    .update(patch)
    .eq('id', targetId);

  if (upErr) {
    console.error('[admin/role] profile update', upErr);
    return NextResponse.json({ error: 'Failed to update role' }, { status: 500 });
  }

  // Chi era sospeso ha anche l'accesso bloccato: tornando attivo deve poter entrare.
  if (staff && wasSuspended) {
    const { error: unbanErr } = await service.auth.admin.updateUserById(targetId, { ban_duration: 'none' });
    if (unbanErr) {
      console.error('[admin/role] unban', unbanErr);
      await service.from('profiles').update({ role: oldRole, account_status: 'suspended' }).eq('id', targetId);
      return NextResponse.json({ error: 'Failed to update role' }, { status: 500 });
    }
  }

  await service.from('role_change_log').insert({
    changed_by: ctx.userId,
    target_user: targetId,
    old_role: oldRole,
    new_role: newRole,
  });

  return NextResponse.json({ ok: true, role: newRole });
}
