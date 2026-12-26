import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ECHO_MAX_AUDIO_BYTES } from '@/lib/echo/recording-limits';
import { LEFT_PAGE, transcribeAudioWithWhisper } from '@/lib/echo/whisper-stt';

const fetchMock = vi.fn();
const send = (signal?: AbortSignal, blob = new Blob(['x'], { type: 'audio/webm' })) => {
  const result = transcribeAudioWithWhisper(blob, 'it', 'token', signal);
  result.catch(() => {});
  return result;
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://x.test');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anon');
  vi.stubGlobal('fetch', fetchMock.mockReset());
  // Un server che non risponde mai, e si ferma solo se glielo si chiede.
  fetchMock.mockImplementation(
    (_url, { signal }: RequestInit) =>
      new Promise((_, reject) => signal?.addEventListener('abort', () => reject(new Error('aborted'))))
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('richiesta di trascrizione', () => {
  it('non aspetta per sempre un server muto', async () => {
    const result = send();
    await vi.advanceTimersByTimeAsync(181_000);
    await expect(result).rejects.toMatchObject({ code: 'network' });
  });

  it('chi rimanda la ferma subito; chi lascia la pagina la lascia finire', async () => {
    const later = new AbortController();
    const stopped = send(later.signal);
    later.abort();
    await expect(stopped).rejects.toMatchObject({ code: 'cancelled' });

    const left = new AbortController();
    void send(left.signal);
    left.abort(LEFT_PAGE);
    expect((fetchMock.mock.lastCall?.[1] as RequestInit).signal?.aborted).toBe(false);
  });

  it('funzioni IA spente e file troppo grande si dicono per quello che sono', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: 'ai_features_disabled' }), { status: 403 }));
    await expect(send()).rejects.toMatchObject({ code: 'ai_off' });
    fetchMock.mockClear();
    const huge = new Blob(['x']);
    Object.defineProperty(huge, 'size', { value: ECHO_MAX_AUDIO_BYTES + 1 });
    await expect(send(undefined, huge)).rejects.toMatchObject({ code: 'too_large' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
