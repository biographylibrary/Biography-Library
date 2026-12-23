/** @vitest-environment jsdom */
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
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
import { EchoTranscriptionError } from '@/lib/echo/whisper-stt';
import { listRecoverable } from '@/lib/echo/recording-store';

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
    await waitFor(() => expect(onTranscript).toHaveBeenCalledWith('testo'));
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
    await waitFor(() => expect(onTranscript).toHaveBeenCalledWith('ritrovato'));
    await waitFor(() => expect(screen.queryByText(echo.savedRecordingTitle)).toBeNull());
    expect(onTranscript).toHaveBeenCalledTimes(1);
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
