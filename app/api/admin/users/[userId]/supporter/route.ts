import { NextRequest, NextResponse } from 'next/server';
import { getCallerStaffContext, isAdminOrSuperAdmin } from '@/lib/server/admin-api-auth';
import { buildServiceClient } from '@/lib/server/service-client';

/** Segna chi ha donato o si è associato: spegne l'invito a sostenere. Nessun importo, nessun dato. */
export async function PATCH(req: NextRequest, props: { params: Promise<{ userId: string }> }) {
  const { userId } = await props.params;
  const ctx = await getCallerStaffContext(req);
  if (!ctx || !isAdminOrSuperAdmin(ctx.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const body = (await req.json().catch(() => null)) as { supporter?: unknown } | null;
  if (typeof body?.supporter !== 'boolean') {
    return NextResponse.json({ error: 'Invalid value' }, { status: 400 });
  }
  const service = buildServiceClient();
  const { data, error } = await service
    .from('profiles')
    .update({ supporter_since: body.supporter ? new Date().toISOString() : null })
    .eq('id', userId)
    .select('id, supporter_since')
    .maybeSingle();
  if (error) {
    console.error('[admin/supporter]', error.message);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: 'User not found' }, { status: 404 });
  await service.from('admin_action_log').insert({
    performed_by: ctx.userId,
    action_type: body.supporter ? 'supporter_on' : 'supporter_off',
    target_type: 'user',
    target_id: userId,
    details: {},
  });
  return NextResponse.json({ ok: true, supporter_since: data.supporter_since });
}
