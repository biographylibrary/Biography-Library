import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AUDIO_IMPORT_CHUNK_BYTES, AUDIO_IMPORT_MAX_BYTES } from '@/lib/audio-import-limits';

const store = vi.hoisted(() => ({ createRecordingWriter: vi.fn(), deleteRecording: vi.fn(async () => {}) }));
vi.mock('@/lib/echo/recording-store', () => store);

import { importAudioFile } from '@/lib/echo/import-audio';

const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>();
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const audio = (bytes: number, name = 'nonna.m4a') => new File([new Uint8Array(bytes)], name);

/** Un server che tiene il conto dei byte, come quello vero. */
function server({ dropAnswerAt = -1, state = { state: 'ready', parts: [240, 30] } as unknown } = {}) {
  let received = 0;
  fetchMock.mockImplementation(async (url, init) => {
    const query = new URL(url, 'http://x').searchParams;
    if (init?.method === 'PUT') {
      if (Number(query.get('offset')) !== received) return json({ received }, 409);
      received += (init.body as Blob).size;
      if (received === dropAnswerAt) {
        dropAnswerAt = -1;
        throw new TypeError('Failed to fetch');
      }
      return json({ received });
    }
    if (init?.method) return json({});
    return query.has('part') ? new Response('OggS') : json(state);
  });
  return () => received;
}

const run = (file: File, signal = new AbortController().signal, onStep = vi.fn()) => {
  const result = importAudioFile(file, {
    userId: 'u1',
    biographyId: 'b1',
    getAccessToken: () => 'token',
    onStep,
    signal,
  });
  result.catch(() => {});
  return result;
};

beforeEach(() => {
  vi.useFakeTimers();
  store.deleteRecording.mockClear();
  store.createRecordingWriter.mockReset().mockReturnValue({ id: 'r1', append: vi.fn(), flush: async () => true });
  vi.stubGlobal('fetch', fetchMock.mockReset());
  // Node 20, usato dai controlli automatici, non ha `navigator`.
  vi.stubGlobal('navigator', {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('importazione di un file audio', () => {
  it('manda il file a pezzi, prende le parti e non lascia nulla sul server', async () => {
    const received = server();
    const size = AUDIO_IMPORT_CHUNK_BYTES * 2 + 10;
    const result = run(audio(size));
    await vi.runAllTimersAsync();
    const { parts, savedId } = await result;
    expect(savedId).toBe('r1');
    expect(store.createRecordingWriter).toHaveBeenCalledWith(expect.objectContaining({ fileName: 'nonna.m4a' }));
    expect(store.deleteRecording).not.toHaveBeenCalled();
    expect(received()).toBe(size);
    expect(parts.map((p) => p.index)).toEqual([0, 1]);
    expect(fetchMock.mock.lastCall?.[1]?.method).toBe('DELETE');
  });

  it('se si perde una risposta riparte dal punto giusto, senza raddoppiare', async () => {
    const received = server({ dropAnswerAt: AUDIO_IMPORT_CHUNK_BYTES });
    const size = AUDIO_IMPORT_CHUNK_BYTES + 5;
    const result = run(audio(size));
    await vi.runAllTimersAsync();
    await result;
    expect(received()).toBe(size);
  });

  it('dice perché non va, e cancella comunque', async () => {
    server({ state: { state: 'failed', error: 'too_long' } });
    const result = run(audio(10));
    await vi.runAllTimersAsync();
    await expect(result).rejects.toMatchObject({ code: 'too_long' });
    expect(fetchMock.mock.lastCall?.[1]?.method).toBe('DELETE');
  });

  it('se una parte non arriva, sul telefono non resta una copia a metà', async () => {
    server({ state: { state: 'ready', parts: [240, 30] } });
    const answer = fetchMock.getMockImplementation()!;
    fetchMock.mockImplementation(async (url, init) =>
      url.includes('part=1') ? json({ error: 'not_found' }, 404) : answer(url, init)
    );
    const result = run(audio(10));
    await vi.runAllTimersAsync();
    await expect(result).rejects.toMatchObject({ code: 'failed' });
    expect(store.deleteRecording).toHaveBeenCalledWith('r1');
  });

  it('senza rete si arrende dopo qualche tentativo', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    const result = run(audio(10));
    await vi.runAllTimersAsync();
    await expect(result).rejects.toMatchObject({ code: 'network' });
  });

  it('annullare ferma tutto', async () => {
    server({ state: { state: 'working' } });
    const controller = new AbortController();
    const result = run(audio(10), controller.signal);
    await vi.advanceTimersByTimeAsync(5000);
    controller.abort();
    await expect(result).rejects.toMatchObject({ code: 'cancelled' });
  });

  it('rifiuta subito un file che non è audio o troppo grande', async () => {
    await expect(run(audio(10, 'foto.jpg'))).rejects.toMatchObject({ code: 'not_audio' });
    const huge = audio(1);
    Object.defineProperty(huge, 'size', { value: AUDIO_IMPORT_MAX_BYTES + 1 });
    await expect(run(huge)).rejects.toMatchObject({ code: 'too_big' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
