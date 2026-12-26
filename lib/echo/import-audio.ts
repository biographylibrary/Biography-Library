import {
  AUDIO_IMPORT_CHUNK_BYTES,
  AUDIO_IMPORT_MAX_BYTES,
  isAudioFile,
  type AudioImportState,
} from '@/lib/audio-import-limits';
import { abortableWait } from '@/lib/echo/abortable-wait';
import { createRecordingWriter, deleteRecording } from '@/lib/echo/recording-store';
import type { RecordingPart } from '@/lib/echo/transcribe-parts';
import type { StoryContext } from '@/lib/story/draft';

export type ImportAudioErrorCode =
  | 'not_audio'
  | 'too_long'
  | 'too_big'
  | 'busy'
  | 'network'
  | 'unauthorized'
  | 'ai_off'
  | 'failed'
  | 'cancelled';

export class ImportAudioError extends Error {
  constructor(readonly code: ImportAudioErrorCode) {
    super(code);
    this.name = 'ImportAudioError';
  }
}

export type ImportStep = { step: 'sending'; percent: number } | { step: 'preparing' };

interface ImportOptions {
  userId: string;
  biographyId: string;
  context?: StoryContext;
  /** Letto a ogni richiesta: con un file grande l'accesso si rinnova a metà. */
  getAccessToken: () => string | undefined;
  onStep: (step: ImportStep) => void;
  signal: AbortSignal;
}

const RETRY_MS = [1000, 3000, 8000, 15_000];
const POLL_MS = 1500;

async function wait(ms: number, signal: AbortSignal): Promise<void> {
  if (!(await abortableWait(ms, signal))) throw new ImportAudioError('cancelled');
}

/**
 * Manda il file al server, che lo converte e lo divide, e riporta le parti sul telefono: da
 * qui in poi è una registrazione come le altre, con la stessa copia di sicurezza.
 */
export async function importAudioFile(
  file: File,
  { userId, biographyId, context, getAccessToken, onStep, signal }: ImportOptions
): Promise<{ parts: RecordingPart[]; savedId: string | null }> {
  if (!isAudioFile(file)) throw new ImportAudioError('not_audio');
  if (file.size > AUDIO_IMPORT_MAX_BYTES) throw new ImportAudioError('too_big');
  const url = `/api/audio-import/${crypto.randomUUID()}`;

  /** Riprova quando manca la rete o il server si riavvia; gli altri rifiuti li decide chi chiama. */
  const send = async (query: string, init: RequestInit = {}): Promise<Response> => {
    for (let attempt = 0; ; attempt += 1) {
      const token = getAccessToken();
      if (!token) throw new ImportAudioError('unauthorized');
      let res: Response | null = null;
      try {
        res = await fetch(url + query, { ...init, signal, headers: { Authorization: `Bearer ${token}` } });
      } catch {
        if (signal.aborted) throw new ImportAudioError('cancelled');
      }
      if (res?.status === 503) throw new ImportAudioError('busy');
      if (res && res.status < 500 && res.status !== 401) return res;
      if (attempt >= RETRY_MS.length) {
        throw new ImportAudioError(res?.status === 401 ? 'unauthorized' : res ? 'failed' : 'network');
      }
      await wait(RETRY_MS[attempt], signal);
    }
  };

  try {
    let sent = 0;
    while (sent < file.size) {
      onStep({ step: 'sending', percent: Math.floor((sent / file.size) * 100) });
      const chunk = file.slice(sent, sent + AUDIO_IMPORT_CHUNK_BYTES);
      const res = await send(`?offset=${sent}`, { method: 'PUT', body: chunk });
      if (res.status === 403) throw new ImportAudioError('ai_off');
      if (res.status === 413) throw new ImportAudioError('too_big');
      const body = (await res.json().catch(() => null)) as { received?: number } | null;
      // 409: il server dice a che punto è; zero vuol dire che si è riavviato, e si ricomincia.
      if ((!res.ok && res.status !== 409) || typeof body?.received !== 'number') {
        throw new ImportAudioError('failed');
      }
      sent = body.received;
    }

    onStep({ step: 'preparing' });
    if (!(await send('', { method: 'POST' })).ok) throw new ImportAudioError('failed');
    let lengths: number[] | null = null;
    while (!lengths) {
      await wait(POLL_MS, signal);
      const res = await send('');
      if (!res.ok) throw new ImportAudioError('failed');
      const state = (await res.json()) as AudioImportState;
      if (state.state === 'failed') throw new ImportAudioError(state.error);
      if (state.state === 'ready') lengths = state.parts;
    }

    const writer = createRecordingWriter({
      userId,
      biographyId,
      mimeType: 'audio/ogg',
      fileName: file.name,
      context,
    });
    const parts: RecordingPart[] = [];
    let seconds = 0;
    try {
      for (let index = 0; index < lengths.length; index += 1) {
        const res = await send(`?part=${index}`);
        if (!res.ok) throw new ImportAudioError('failed');
        const blob = new Blob([await res.arrayBuffer()], { type: 'audio/ogg' });
        seconds += lengths[index];
        parts.push({ index, blob });
        writer.append(blob, seconds, index);
      }
    } catch (err) {
      // Una copia a metà sembrerebbe intera: chi importa ha ancora il suo file.
      await writer.flush();
      await deleteRecording(writer.id).catch(() => {});
      throw err;
    }
    return { parts, savedId: (await writer.flush()) ? writer.id : null };
  } finally {
    // Sul server non resta niente, comunque sia andata.
    const token = getAccessToken();
    if (token) {
      void fetch(url, { method: 'DELETE', keepalive: true, headers: { Authorization: `Bearer ${token}` } }).catch(
        () => {}
      );
    }
  }
}
