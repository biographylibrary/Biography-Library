/** @vitest-environment jsdom */
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  RECORDING_KEEP_DAYS,
  createRecordingWriter,
  deleteAllRecordings,
  deleteRecording,
  listRecoverable,
  loadRecordingParts,
  saveRecordingText,
  setRecordingBusy,
} from '@/lib/echo/recording-store';

const NOW = new Date('2026-12-24T10:00:00Z').getTime();
const who = { userId: 'u1', biographyId: 'b1', mimeType: 'audio/mp4' };

/** Blob minimo: jsdom non implementa arrayBuffer(). */
const chunk = (text: string) =>
  ({ size: text.length, arrayBuffer: async () => new TextEncoder().encode(text).buffer }) as Blob;

function readBlob(blob: Blob): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsText(blob);
  });
}

describe('copia locale della registrazione', () => {
  let clock: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    globalThis.indexedDB = new IDBFactory();
    clock = vi.spyOn(Date, 'now').mockReturnValue(NOW);
  });
  afterEach(() => vi.restoreAllMocks());

  it('un racconto interrotto si ritrova intero e nell’ordine giusto', async () => {
    const writer = createRecordingWriter(who);
    writer.append(chunk('uno-'), 1);
    writer.append(chunk('due-'), 2);
    writer.append(chunk('tre'), 3);
    expect(await writer.flush()).toBe(true);

    // Ancora viva: potrebbe essere aperta in un'altra scheda.
    const alive = await listRecoverable('u1', 'b1');
    expect(alive.recordings).toEqual([]);
    expect(alive.recheckInMs).toBeGreaterThan(0);

    clock.mockReturnValue(NOW + 11_000);
    const { recordings } = await listRecoverable('u1', 'b1');
    expect(recordings).toHaveLength(1);
    expect(recordings[0].seconds).toBe(3);
    const [{ blob }] = await loadRecordingParts(recordings[0]);
    expect(blob.type).toBe('audio/mp4');
    expect(await readBlob(blob)).toBe('uno-due-tre');
  });

  it('le parti restano separate e il testo già trascritto non si perde continuando a parlare', async () => {
    const writer = createRecordingWriter(who);
    writer.append(chunk('a1'), 1, 0);
    writer.append(chunk('b1'), 2, 1);
    writer.append(chunk('a2'), 2, 0);
    await writer.flush();
    await saveRecordingText(writer.id, 0, 'prima parte');
    writer.append(chunk('b2'), 3, 1);
    await writer.flush();
    await setRecordingBusy(writer.id, false);
    const { recordings } = await listRecoverable('u1', 'b1');
    const parts = await loadRecordingParts(recordings[0]);
    expect(parts.map((p) => p.text)).toEqual(['prima parte', undefined]);
    expect(await Promise.all(parts.map((p) => readBlob(p.blob)))).toEqual(['a1a2', 'b1b2']);
  });

  it('non compare a un altro account né in un’altra biografia', async () => {
    const writer = createRecordingWriter(who);
    writer.append(chunk('x'), 1);
    await writer.flush();
    await setRecordingBusy(writer.id, false);
    expect((await listRecoverable('u2', 'b1')).recordings).toEqual([]);
    expect((await listRecoverable('u1', 'b2')).recordings).toEqual([]);
    expect((await listRecoverable('u1', 'b1')).recordings).toHaveLength(1);
  });

  it('mentre si trascrive non si offre due volte; dopo la cancellazione sparisce', async () => {
    const writer = createRecordingWriter(who);
    writer.append(chunk('x'), 1);
    await writer.flush();
    await setRecordingBusy(writer.id, true);
    clock.mockReturnValue(NOW + 60_000);
    expect((await listRecoverable('u1', 'b1')).recordings).toEqual([]);
    await deleteRecording(writer.id);
    clock.mockReturnValue(NOW + 300_000);
    expect((await listRecoverable('u1', 'b1')).recordings).toEqual([]);
  });

  it('dopo 30 giorni si cancella; con l’account si cancella tutto', async () => {
    const old = createRecordingWriter(who);
    old.append(chunk('x'), 1);
    await old.flush();
    clock.mockReturnValue(NOW + (RECORDING_KEEP_DAYS + 1) * 86_400_000);
    const fresh = createRecordingWriter(who);
    fresh.append(chunk('y'), 1);
    await fresh.flush();
    await setRecordingBusy(fresh.id, false);
    expect((await listRecoverable('u1', 'b1')).recordings.map((r) => r.id)).toEqual([fresh.id]);
    await deleteAllRecordings('u1');
    expect((await listRecoverable('u1', 'b1')).recordings).toEqual([]);
  });

  it('eliminando una biografia restano le registrazioni delle altre', async () => {
    for (const biographyId of ['b1', 'b2']) {
      const writer = createRecordingWriter({ ...who, biographyId });
      writer.append(chunk('x'), 1);
      await writer.flush();
      await setRecordingBusy(writer.id, false);
    }
    await deleteAllRecordings('u1', 'b1');
    expect((await listRecoverable('u1', 'b1')).recordings).toEqual([]);
    expect((await listRecoverable('u1', 'b2')).recordings).toHaveLength(1);
  });

  it('senza memoria locale non lancia: dice solo che la copia manca', async () => {
    // @ts-expect-error browser senza IndexedDB
    globalThis.indexedDB = undefined;
    const writer = createRecordingWriter(who);
    writer.append(chunk('x'), 1);
    expect(await writer.flush()).toBe(false);
  });
});
