import type { translations } from '@/lib/i18n/translations';
import { EchoTranscriptionError } from '@/lib/echo/whisper-stt';

type EchoCopy = (typeof translations)['it']['echo'];

/** Messaggio già tradotto per una trascrizione non riuscita. */
export function transcriptionErrorText(err: unknown, echo: EchoCopy): string {
  if (!(err instanceof EchoTranscriptionError)) return echo.voiceErrorServer;
  switch (err.code) {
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
