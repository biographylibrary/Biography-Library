/** @vitest-environment jsdom */
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';

vi.mock('@/lib/i18n/i18n-context', () => ({
  useTranslation: () => ({ language: 'it', t: translations.it }),
}));
const transcribeMock = vi.fn();
vi.mock('@/lib/echo/whisper-stt', async (orig) => {
  const actual = await orig<typeof import('@/lib/echo/whisper-stt')>();
  return { ...actual, transcribeAudioWithWhisper: (...a: unknown[]) => transcribeMock(...a) };
});

import { EchoSavedRecordings } from '@/components/echo/EchoSavedRecordings';
import { EchoVoiceSession } from '@/components/echo/EchoVoiceSession';
import { useVoiceRecorder } from '@/lib/echo/use-voice-recorder';
import { EchoTranscriptionError } from '@/lib/echo/whisper-stt';
import { createRecordingWriter, listRecoverable, saveRecordingText } from '@/lib/echo/recording-store';

class FakeRecorder {
  static isTypeSupported = () => true;
  state: 'inactive' | 'recording' = 'inactive';
  mimeType = 'audio/webm';
  ondataavailable: ((e: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  start() {
    this.state = 'recording';
  }
  requestData() {}
  stop() {
    this.state = 'inactive';
    const data = new Blob(['voce'], { type: 'audio/webm' });
    data.arrayBuffer = async () => new TextEncoder().encode('voce').buffer as ArrayBuffer;
    this.ondataavailable?.({ data });
    this.onstop?.();
  }
}

const echo = translations.it.echo;
const onTranscript = vi.fn();
const onNotice = vi.fn();
const props = { userId: 'u1', biographyId: 'b1', accessToken: 'tok', onTranscript, onNotice };
const saved = async () => (await listRecoverable('u1', 'b1')).recordings;

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  transcribeMock.mockReset();
  onTranscript.mockReset();
  onNotice.mockReset();
  const track = { stop: vi.fn(), onended: null };
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: {
      getUserMedia: async () => ({ getTracks: () => [track], getAudioTracks: () => [track] }),
    },
  });
  (window as unknown as { MediaRecorder: unknown }).MediaRecorder = FakeRecorder;
});
afterEach(cleanup);

async function record() {
  await act(async () => fireEvent.click(screen.getByRole('button', { name: echo.microphone })));
  await act(async () => fireEvent.click(screen.getByRole('button', { name: echo.recordingStopSend })));
}

describe('racconti salvati sul telefono', () => {
  it('trascrizione riuscita: sul telefono non resta nulla', async () => {
    transcribeMock.mockResolvedValue('testo');
    render(<EchoVoiceSession {...props} />);
    await record();
    await waitFor(() => expect(onTranscript).toHaveBeenCalledWith('testo', { saved: true }));
    await waitFor(async () => {
      const all = await listRecoverable('u1', 'b1');
      expect(all).toEqual({ recordings: [], recheckInMs: null });
    });
  });

  it('senza rete il racconto resta, e al ritorno della rete riparte una volta sola', async () => {
    transcribeMock.mockRejectedValueOnce(new EchoTranscriptionError('x', 'network'));
    render(
      <>
        <EchoVoiceSession {...props} />
        <EchoSavedRecordings {...props} />
      </>
    );
    await record();
    await screen.findByText(echo.savedRecordingTitle);
    transcribeMock.mockResolvedValue('ritrovato');
    act(() => {
      window.dispatchEvent(new Event('online'));
      window.dispatchEvent(new Event('online'));
    });
    await waitFor(() => expect(onTranscript).toHaveBeenCalledWith('ritrovato', expect.objectContaining({ userId: 'u1' })));
    await waitFor(() => expect(screen.queryByText(echo.savedRecordingTitle)).toBeNull());
    expect(onTranscript).toHaveBeenCalledTimes(1);
  });

  it('se il testo non arriva a destinazione la copia resta, e non si trascrive due volte', async () => {
    transcribeMock.mockResolvedValue('testo');
    onTranscript.mockResolvedValue(false);
    render(
      <>
        <EchoVoiceSession {...props} />
        <EchoSavedRecordings {...props} />
      </>
    );
    await record();
    await waitFor(() => expect(onTranscript).toHaveBeenCalledTimes(1));
    onTranscript.mockResolvedValue(true);
    fireEvent.click(await screen.findByRole('button', { name: echo.voiceRetryTranscription }));
    await waitFor(async () => expect(await saved()).toHaveLength(0));
    expect(onTranscript).toHaveBeenCalledTimes(2);
    expect(transcribeMock).toHaveBeenCalledTimes(1);
  });

  it('pagina lasciata durante la trascrizione: il testo si annota e il racconto si ritrova', async () => {
    let finish: (text: string) => void = () => {};
    transcribeMock.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const view = render(<EchoVoiceSession {...props} />);
    await record();
    await waitFor(() => expect(transcribeMock).toHaveBeenCalled());
    view.unmount();
    finish('testo');
    await waitFor(async () => expect((await saved())[0]?.texts).toEqual({ 0: 'testo' }));
    expect(onTranscript).not.toHaveBeenCalled();
  });

  it('ripresa lasciata a metà: se poi manca la rete non compare un errore altrove', async () => {
    transcribeMock.mockRejectedValueOnce(new EchoTranscriptionError('x', 'network'));
    render(<EchoVoiceSession {...props} />);
    await record();
    await waitFor(async () => expect(await saved()).toHaveLength(1));
    onNotice.mockClear();
    let fail: (err: Error) => void = () => {};
    transcribeMock.mockReturnValue(new Promise((_, reject) => (fail = reject)));
    const view = render(<EchoSavedRecordings {...props} />);
    fireEvent.click(await screen.findByRole('button', { name: echo.voiceRetryTranscription }));
    await waitFor(() => expect(transcribeMock).toHaveBeenCalledTimes(2));
    view.unmount();
    await act(async () => fail(new EchoTranscriptionError('x', 'network')));
    await waitFor(async () => expect(await saved()).toHaveLength(1));
    expect(onNotice.mock.calls).toEqual([[null]]);
  });

  it('si può rimandare: la registrazione resta con il suo scopo, senza un errore', async () => {
    transcribeMock.mockImplementation(
      (_blob, _language, _token, signal: AbortSignal) =>
        new Promise((_, reject) =>
          signal.addEventListener('abort', () => reject(new EchoTranscriptionError('x', 'cancelled')))
        )
    );
    const { result } = renderHook(() => useVoiceRecorder(props));
    const context = { purpose: 'new' as const, question_key: 'childhood-1', question: 'Dove?' };
    await act(async () => result.current.start(context));
    await act(async () => result.current.stop());
    await waitFor(() => expect(result.current.canPostpone).toBe(true));
    await act(async () => result.current.postpone());
    await waitFor(() => expect(result.current.phase).toBe('idle'));
    await waitFor(async () => expect((await saved())[0]?.context).toEqual(context));
    expect(onNotice).not.toHaveBeenCalledWith(expect.objectContaining({ kind: 'error' }));
    expect(onTranscript).not.toHaveBeenCalled();
  });

  it('due tocchi veloci aprono un microfono solo, e chi esce prima del permesso lo chiude', async () => {
    let grant: () => void = () => {};
    const track = { stop: vi.fn() };
    const getUserMedia = vi.fn(
      () => new Promise((resolve) => (grant = () => resolve({ getTracks: () => [track], getAudioTracks: () => [track] })))
    );
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia } });
    const view = render(<EchoVoiceSession {...props} />);
    const button = screen.getByRole('button', { name: echo.microphone });
    act(() => {
      button.click();
      button.click();
    });
    expect(getUserMedia).toHaveBeenCalledTimes(1);
    view.unmount();
    await act(async () => grant());
    expect(track.stop).toHaveBeenCalled();
  });

  it('se il registratore non parte il microfono si chiude e lo si dice', async () => {
    const track = { stop: vi.fn() };
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: async () => ({ getTracks: () => [track], getAudioTracks: () => [track] }) },
    });
    (window as unknown as { MediaRecorder: unknown }).MediaRecorder = class extends FakeRecorder {
      start() {
        throw new Error('NotSupportedError');
      }
    };
    render(<EchoVoiceSession {...props} />);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: echo.microphone })));
    expect(track.stop).toHaveBeenCalled();
    expect(onNotice).toHaveBeenLastCalledWith({ kind: 'error', text: echo.voiceErrorMicrophone });
  });

  it('una registrazione muta o una correzione non ripartono da sole; «riprova» le ascolta di nuovo', async () => {
    const audio = new Blob(['voce']);
    audio.arrayBuffer = async () => new TextEncoder().encode('voce').buffer as ArrayBuffer;
    const writer = createRecordingWriter({ userId: 'u1', biographyId: 'b1', mimeType: 'audio/webm', fileName: 'nonna.m4a' });
    writer.append(audio, 30, 0);
    await writer.flush();
    await saveRecordingText(writer.id, 0, '');
    const { setRecordingBusy } = await import('@/lib/echo/recording-store');
    await setRecordingBusy(writer.id, false);
    render(<EchoSavedRecordings {...props} />);
    await screen.findByText(/nonna\.m4a/);
    act(() => void window.dispatchEvent(new Event('online')));
    await act(async () => {});
    expect(transcribeMock).not.toHaveBeenCalled();
    transcribeMock.mockResolvedValue('eccola');
    fireEvent.click(screen.getByRole('button', { name: echo.voiceRetryTranscription }));
    await waitFor(() => expect(onTranscript).toHaveBeenCalledWith('eccola', expect.objectContaining({ fileName: 'nonna.m4a' })));
  });

  it('pagina lasciata mentre si parla: il racconto si ritrova, senza inviarlo', async () => {
    const view = render(<EchoVoiceSession {...props} />);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: echo.microphone })));
    view.unmount();
    await waitFor(async () => expect(await saved()).toHaveLength(1));
    expect(transcribeMock).not.toHaveBeenCalled();
  });

  it('eliminare chiede conferma', async () => {
    transcribeMock.mockRejectedValue(new EchoTranscriptionError('x', 'server'));
    render(
      <>
        <EchoVoiceSession {...props} />
        <EchoSavedRecordings {...props} />
      </>
    );
    await record();
    fireEvent.click(await screen.findByRole('button', { name: echo.savedRecordingDelete }));
    expect(screen.getByText(echo.savedRecordingDeleteConfirm)).toBeTruthy();
    expect(await saved()).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: echo.savedRecordingDelete }));
    await waitFor(async () => expect(await saved()).toHaveLength(0));
  });
});
