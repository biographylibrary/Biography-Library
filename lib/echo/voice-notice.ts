import type { Translations } from '@/lib/i18n/translations';
import { EchoTranscriptionError } from '@/lib/echo/whisper-stt';

/** Messaggio già tradotto per una trascrizione non riuscita; `null` se l'ha fermata la persona. */
export function transcriptionErrorText(err: unknown, { echo, audioImport }: Translations): string | null {
  if (!(err instanceof EchoTranscriptionError)) return echo.voiceErrorServer;
  switch (err.code) {
    case 'cancelled':
      return null;
    case 'ai_off':
      return audioImport.errors.ai_off;
    case 'empty':
      return echo.voiceErrorEmpty;
    case 'network':
      return echo.voiceErrorNetwork;
    case 'unauthorized':
      return echo.voiceErrorExpired;
    case 'too_large':
      return echo.voiceErrorTooLong;
    case 'limit_burst':
      return echo.voiceErrorLimitBurst;
    case 'limit_daily':
      return echo.voiceErrorLimitDaily;
    default:
      return echo.voiceErrorServer;
  }
}
