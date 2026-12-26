import type { AnyClient } from '@/lib/server/service-client';

/** Riga nel registro di un caso. Senza mittente è un messaggio del sistema. */
export async function writeModerationMessage(
  svc: AnyClient,
  params: {
    reportId: string;
    senderId: string | null;
    recipientId?: string | null;
    message: string;
    internal?: boolean;
  },
): Promise<void> {
  const { error } = await svc.from('moderation_messages').insert({
    report_id: params.reportId,
    sender_id: params.senderId,
    recipient_id: params.recipientId ?? null,
    is_internal: params.internal ?? false,
    message: params.message,
  });
  if (error) throw new Error(error.message);
}

/** Traccia di un'azione dello staff su una biografia. Non solleva: l'azione è già avvenuta. */
export async function logStaffAction(
  svc: AnyClient,
  params: { actorId: string; action: string; biographyId: string; details?: Record<string, unknown> },
): Promise<void> {
  const { error } = await svc.from('admin_action_log').insert({
    performed_by: params.actorId,
    action_type: params.action,
    target_type: 'biography',
    target_id: params.biographyId,
    details: params.details ?? {},
  });
  if (error) console.error('[admin-action-log]', params.action, params.biographyId, error.message);
}
