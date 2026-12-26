/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { EchoVoiceSession } from '@/components/echo/EchoVoiceSession';
import { EchoTranscriptionError } from '@/lib/echo/whisper-stt';
import { translations } from '@/lib/i18n/translations';

vi.mock('@/lib/i18n/i18n-context', () => ({
  useTranslation: () => ({ language: 'it', t: translations.it }),
}));

const transcribeMock = vi.fn();
vi.mock('@/lib/echo/whisper-stt', async (orig) => {
  const actual = await orig<typeof import('@/lib/echo/whisper-stt')>();
  return { ...actual, transcribeAudioWithWhisper: (...a: unknown[]) => transcribeMock(...a) };
});

class FakeRecorder {
  static isTypeSupported = () => true;
  state: 'inactive' | 'recording' = 'inactive';
  mimeType = 'audio/webm';
  ondataavailable: ((e: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  constructor(public stream: MediaStream) {}
  start() {
    this.state = 'recording';
  }
  stop() {
    this.state = 'inactive';
    this.ondataavailable?.({ data: new Blob(['x'], { type: 'audio/webm' }) });
    this.onstop?.();
  }
}

describe('EchoVoiceSession: racconti lunghi', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    transcribeMock.mockReset().mockResolvedValue('testo');
    const track = { stop: vi.fn(), onended: null };
    const stream = { getTracks: () => [track], getAudioTracks: () => [track] };
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn().mockResolvedValue(stream) },
    });
    (window as unknown as { MediaRecorder: unknown }).MediaRecorder = FakeRecorder;
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  const start = async () => {
    const onTranscript = vi.fn();
    const onNotice = vi.fn();
    const onElapsed = vi.fn();
    render(
      <EchoVoiceSession
        speechLanguage="it"
        accessToken="tok"
        onTranscript={onTranscript}
        onNotice={onNotice}
        onRecordingElapsed={onElapsed}
      />
    );
    await act(async () => {
      fireEvent.click(screen.getByRole('button'));
    });
    return { onTranscript, onNotice, onElapsed };
  };
  const pass = (seconds: number) =>
    act(async () => {
      await vi.advanceTimersByTimeAsync(seconds * 1000);
    });
  const stop = () =>
    act(async () => {
      fireEvent.click(screen.getByRole('button'));
    });

  it('a 5 minuti continua a registrare; allo stop arriva un solo racconto, in ordine', async () => {
    transcribeMock.mockResolvedValueOnce('uno').mockResolvedValueOnce('due').mockResolvedValueOnce('tre');
    const { onTranscript, onElapsed, onNotice } = await start();
    await pass(301);
    expect(transcribeMock).toHaveBeenCalledTimes(1);
    expect(onTranscript).not.toHaveBeenCalled();
    expect(onElapsed).not.toHaveBeenCalledWith(null);
    await pass(400);
    await stop();
    expect(onTranscript).toHaveBeenCalledTimes(1);
    expect(onTranscript).toHaveBeenCalledWith('uno due tre', { saved: false });
    expect(onNotice).toHaveBeenCalledTimes(1); // solo la pulizia iniziale
  });

  it('una parte fallita mentre si parla si riprova alla fine, senza rimandare le altre', async () => {
    transcribeMock
      .mockRejectedValueOnce(new EchoTranscriptionError('x', 'network'))
      .mockResolvedValueOnce('due')
      .mockResolvedValueOnce('uno')
      .mockResolvedValueOnce('tre');
    const { onTranscript, onNotice } = await start();
    await pass(610);
    await stop();
    expect(transcribeMock).toHaveBeenCalledTimes(4);
    expect(onTranscript).toHaveBeenCalledWith('uno due tre', { saved: false });
    expect(onNotice).not.toHaveBeenCalledWith(expect.objectContaining({ kind: 'error' }));
  });

  it('una coda di un attimo dopo il taglio non si invia', async () => {
    const { onTranscript } = await start();
    await pass(300.1);
    await stop();
    expect(transcribeMock).toHaveBeenCalledTimes(1);
    expect(onTranscript).toHaveBeenCalledWith('testo', { saved: false });
  });

  it('a 60 minuti si ferma da sola, invia e avvisa', async () => {
    const { onTranscript, onNotice, onElapsed } = await start();
    await pass(3601);
    expect(onTranscript).toHaveBeenCalledTimes(1);
    expect(onNotice).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'info', text: expect.stringContaining('60 minuti') })
    );
    expect(onElapsed).toHaveBeenLastCalledWith(null);
  });
});
