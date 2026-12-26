import { ECHO_MAX_AUDIO_BYTES } from '@/lib/echo/recording-limits';
import { whisperLanguageForTag } from '@/lib/echo/voice-config';

export class EchoTranscriptionError extends Error {
  constructor(
    message: string,
    readonly code:
      | 'unauthorized'
      | 'network'
      | 'empty'
      | 'server'
      | 'too_large'
      | 'limit_burst'
      | 'limit_daily'
      | 'ai_off'
      | 'cancelled'
  ) {
    super(message);
    this.name = 'EchoTranscriptionError';
  }
}

/** Motivo di un'interruzione per pagina lasciata: la parte in volo si lascia finire e si annota. */
export const LEFT_PAGE = 'left';

/** Più del tempo massimo del server (circa 105 secondi) e del caricamento con una rete lenta. */
const TRANSCRIPTION_TIMEOUT_MS = 180_000;

/** Safari registra in mp4: il nome del file deve dire la verità sul contenitore. */
function audioExtension(mimeType: string): string {
  if (mimeType.includes('mp4')) return 'mp4';
  if (mimeType.includes('ogg')) return 'ogg';
  return 'webm';
}

/**
 * Transcribe a recorded audio blob via Supabase `audio-transcription` (Infomaniak Whisper, CH).
 */
export async function transcribeAudioWithWhisper(
  blob: Blob,
  /** Lingua del testo della biografia (BCP 47), non quella dell'interfaccia. */
  speechLanguage: string | null | undefined,
  accessToken: string,
  signal?: AbortSignal
): Promise<string> {
  if (blob.size > ECHO_MAX_AUDIO_BYTES) {
    throw new EchoTranscriptionError('Recording too large', 'too_large');
  }
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !anonKey) {
    throw new EchoTranscriptionError('Supabase is not configured', 'server');
  }

  const form = new FormData();
  form.append('file', blob, `recording.${audioExtension(blob.type)}`);
  const whisperLanguage = whisperLanguageForTag(speechLanguage);
  if (whisperLanguage) form.append('language', whisperLanguage);

  // Un solo segnale fatto a mano: AbortSignal.any manca nei browser meno recenti.
  const request = new AbortController();
  const stop = () => {
    if (signal?.reason !== LEFT_PAGE) request.abort();
  };
  if (signal?.aborted) stop();
  signal?.addEventListener('abort', stop);
  const deadline = setTimeout(() => request.abort(), TRANSCRIPTION_TIMEOUT_MS);

  let res: Response;
  let json: { text?: string; error?: string } | null;
  try {
    res = await fetch(`${supabaseUrl}/functions/v1/audio-transcription`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Apikey: anonKey,
        // Zurich (eu-central-2): routing for Infomaniak Whisper region affinity
        'x-region': 'eu-central-2',
      },
      body: form,
      signal: request.signal,
    });
    json = await res.json().catch((err) => {
      if (request.signal.aborted) throw err;
      return null;
    });
  } catch {
    if (signal?.aborted && signal.reason !== LEFT_PAGE) {
      throw new EchoTranscriptionError('Interrupted', 'cancelled');
    }
    throw new EchoTranscriptionError('Network error during transcription', 'network');
  } finally {
    clearTimeout(deadline);
    signal?.removeEventListener('abort', stop);
  }

  if (res.status === 401) {
    throw new EchoTranscriptionError('Session expired', 'unauthorized');
  }

  if (res.status === 403 && json?.error === 'ai_features_disabled') {
    throw new EchoTranscriptionError('AI features are off', 'ai_off');
  }

  if (res.status === 413) {
    throw new EchoTranscriptionError('Recording too large', 'too_large');
  }

  if (res.status === 429) {
    throw new EchoTranscriptionError(
      'Transcription limit reached',
      json?.error === 'transcription_limit_daily' ? 'limit_daily' : 'limit_burst'
    );
  }

  if (!res.ok || !json) {
    throw new EchoTranscriptionError(json?.error ?? 'Transcription failed', 'server');
  }

  const text = (json.text ?? '').trim();
  if (!text) {
    throw new EchoTranscriptionError('No speech detected', 'empty');
  }

  return text;
}
