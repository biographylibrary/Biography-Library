import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const store = vi.hoisted(() => ({
  deleteRecording: vi.fn(async () => {}),
  saveRecordingText: vi.fn(async () => {}),
  setRecordingBusy: vi.fn(async () => {}),
}));
vi.mock('@/lib/echo/recording-store', () => store);
const transcribe = vi.hoisted(() => vi.fn());
vi.mock('@/lib/echo/whisper-stt', async (original) => ({
  ...(await original<typeof import('@/lib/echo/whisper-stt')>()),
  transcribeAudioWithWhisper: transcribe,
}));

import { deliverRecording } from '@/lib/echo/deliver-recording';
import { EchoTranscriptionError, LEFT_PAGE } from '@/lib/echo/whisper-stt';

const controller = { current: new AbortController() };
const onText = vi.fn();
const run = (count = 1, more: Partial<Parameters<typeof deliverRecording>[0]> = {}) => {
  const result = deliverRecording({
    parts: Array.from({ length: count }, (_, index) => ({ index, blob: new Blob([String(index)]) })),
    savedId: 'r1',
    getAccessToken: () => 'token',
    signal: controller.current.signal,
    onText,
    ...more,
  });
  result.catch(() => {});
  return result;
};
const fails = (code: ConstructorParameters<typeof EchoTranscriptionError>[1]) => new EchoTranscriptionError('x', code);

beforeEach(() => {
  vi.useFakeTimers();
  Object.values(store).forEach((mock) => mock.mockClear());
  transcribe.mockReset().mockResolvedValue('testo');
  onText.mockReset();
  controller.current = new AbortController();
});
afterEach(() => vi.useRealTimers());

describe('trascrivi, consegna, cancella', () => {
  it('cancella la copia solo dopo la consegna', async () => {
    onText.mockImplementation(async () => {
      expect(store.deleteRecording).not.toHaveBeenCalled();
    });
    expect(await run()).toBe(true);
    expect(store.deleteRecording).toHaveBeenCalledWith('r1');
  });

  it('non consegnato: la copia resta e torna libera', async () => {
    onText.mockResolvedValue(false);
    expect(await run()).toBe(false);
    expect(store.deleteRecording).not.toHaveBeenCalled();
    expect(store.setRecordingBusy).toHaveBeenLastCalledWith('r1', false);
  });

  it('se la copia non si cancella, il testo è comunque arrivato', async () => {
    store.deleteRecording.mockRejectedValueOnce(new Error('disco'));
    expect(await run()).toBe(true);
  });

  it('con tante parti il limite al minuto si aspetta, quello del giorno no', async () => {
    transcribe.mockResolvedValueOnce('uno').mockRejectedValueOnce(fails('limit_burst')).mockResolvedValueOnce('due');
    const result = run(2);
    await vi.advanceTimersByTimeAsync(25_000);
    expect(await result).toBe(true);
    expect(onText).toHaveBeenCalledWith('uno due');

    transcribe.mockReset().mockRejectedValue(fails('limit_daily'));
    await expect(run(2)).rejects.toMatchObject({ code: 'limit_daily' });
    expect(transcribe).toHaveBeenCalledTimes(1);
  });

  it('non aspetta per sempre', async () => {
    transcribe.mockRejectedValue(fails('limit_burst'));
    const result = run(2);
    await vi.advanceTimersByTimeAsync(3 * 60_000);
    await expect(result).rejects.toMatchObject({ code: 'limit_burst' });
  });

  it('chi lascia la pagina ritrova tutto; chi annulla decide se tenere la copia', async () => {
    transcribe.mockImplementationOnce(async () => {
      controller.current.abort(LEFT_PAGE);
      return 'uno';
    });
    await expect(run(2, { discardOn: () => true })).rejects.toMatchObject({ code: 'cancelled' });
    expect(store.saveRecordingText).toHaveBeenCalledWith('r1', 0, 'uno');
    expect(store.deleteRecording).not.toHaveBeenCalled();

    controller.current = new AbortController();
    controller.current.abort();
    await expect(run(2, { discardOn: () => true })).rejects.toMatchObject({ code: 'cancelled' });
    expect(store.deleteRecording).toHaveBeenCalledWith('r1');
    expect(onText).not.toHaveBeenCalled();
  });

  it('una registrazione lunga resta «occupata» finché si lavora', async () => {
    transcribe.mockReturnValue(new Promise(() => {}));
    void run();
    await vi.advanceTimersByTimeAsync(150_000);
    expect(store.setRecordingBusy.mock.calls.length).toBeGreaterThanOrEqual(5);
  });
});
