import { cronRoute } from '@/lib/server/cron-route';
import { FILES_LEFT_MESSAGE } from '@/lib/server/user-files';
import { buildServiceClient } from '@/lib/server/service-client';

export const dynamic = 'force-dynamic';

/** Per quanto si tiene una riga del registro errori: contiene account, pagina e browser. */
const ERROR_LOG_KEEP_DAYS = 90;

/**
 * Pulizia quotidiana: contatori ai_rate_limits oltre 30 giorni e registro errori oltre 90.
 * Never touches ai_token_usage (caps / audit history).
 */
export const POST = cronRoute(async () => {
  const svc = buildServiceClient();
  const { error } = await svc.rpc('cleanup_ai_rate_limits_30d');
  const oldest = new Date(Date.now() - ERROR_LOG_KEEP_DAYS * 86_400_000).toISOString();
  // L'elenco dei file rimasti dopo un'eliminazione resta finché qualcuno non completa la rimozione.
  // Vale solo se l'ha scritto il server: dal browser arriva qualunque messaggio, mai quella provenienza.
  const { error: logsError } = await svc
    .from('error_logs')
    .delete()
    .lt('created_at', oldest)
    .or(`message.neq.${FILES_LEFT_MESSAGE},source.is.null,source.neq.server`);
  const failed = error ?? logsError;
  if (failed) throw new Error(failed.message);
  return { ok: true };
});
