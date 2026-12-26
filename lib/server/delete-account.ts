import type { AnyClient } from '@/lib/server/service-client';
import { collectUserFiles, removeStoredFiles } from '@/lib/server/user-files';

/**
 * Elimina una persona e tutto ciò che contiene il suo account. Un percorso solo, per l'autore e per
 * lo staff: prima l'elenco dei file, poi le righe (le chiavi esterne tolgono il resto), infine i file.
 * Se le righe non si eliminano solleva l'errore e non è andato perso nulla.
 */
export async function deleteAccount(svc: AnyClient, userId: string): Promise<void> {
  const files = await collectUserFiles(svc, userId);
  const { error } = await svc.auth.admin.deleteUser(userId);
  if (error) throw new Error(error.message);
  await removeStoredFiles(svc, files);
  await forgetInLogs(svc, userId);
}

/** I registri non hanno chiavi esterne verso la persona: errori e indirizzo email si tolgono a parte. */
async function forgetInLogs(svc: AnyClient, userId: string): Promise<void> {
  const { error } = await svc.from('error_logs').delete().eq('user_id', userId);
  if (error) console.error('[delete-account] error_logs', error.message);
  const { data, error: readError } = await svc.from('admin_action_log').select('id, details').eq('target_id', userId);
  if (readError) console.error('[delete-account] admin_action_log', readError.message);
  for (const row of (data ?? []) as { id: string; details: Record<string, unknown> | null }[]) {
    if (!row.details || !('email' in row.details)) continue;
    const { email: _email, ...details } = row.details;
    const { error: updateError } = await svc.from('admin_action_log').update({ details }).eq('id', row.id);
    if (updateError) console.error('[delete-account] admin_action_log', updateError.message);
  }
}
