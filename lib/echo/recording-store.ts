/**
 * Copia di sicurezza della registrazione sul telefono (IndexedDB), scritta un
 * secondo alla volta mentre si parla. Se l'app si chiude o manca la rete, il
 * racconto si ritrova alla riapertura. Un racconto lungo è fatto di più parti. Si cancella
 * solo quando il testo è arrivato a destinazione (`deliver-recording.ts`).
 * Se la memoria locale non è disponibile si registra lo stesso, solo in memoria.
 */

import type { RecordingPart } from '@/lib/echo/transcribe-parts';
import type { StoryContext } from '@/lib/story/draft';

const DB_NAME = 'bl-recordings';
const RECORDINGS = 'recordings';
const CHUNKS = 'chunks';

export const RECORDING_KEEP_DAYS = 30;
/** Una registrazione viva scrive ogni secondo: ferma da più di così, è interrotta. */
const ALIVE_MS = 10_000;
/** Il segno «occupata» si rinnova finché si lavora: scade da solo se la scheda si chiude. */
const TRANSCRIBING_MS = 120_000;

export const RECORDINGS_CHANGED_EVENT = 'bl-recordings-changed';

/** Da dove viene e a che cosa serve. Le copie salvate prima non hanno nessuno dei due campi. */
export interface RecordingOrigin {
  /** Nome del file, se è una registrazione importata. */
  fileName?: string;
  /** Il punto di «Racconta» da cui è partita. */
  context?: StoryContext;
}

export interface StoredRecording extends RecordingOrigin {
  id: string;
  userId: string;
  biographyId: string;
  mimeType: string;
  startedAt: number;
  seconds: number;
  /** Fino a quando qualcuno (anche un'altra scheda) ci sta lavorando. */
  busyUntil: number;
  /** Testo delle parti già trascritte, per numero di parte. */
  texts?: Record<number, string>;
}

/** Trascritta e risultata muta: si conserva, ma non riparte da sola. */
export function isSilentRecording({ texts }: StoredRecording): boolean {
  const known = Object.values(texts ?? {});
  return known.length > 0 && known.every((text) => !text);
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function completed(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

async function withDb<T>(work: (db: IDBDatabase) => Promise<T>): Promise<T> {
  if (typeof indexedDB === 'undefined') throw new Error('IndexedDB unavailable');
  const open = indexedDB.open(DB_NAME, 1);
  open.onupgradeneeded = () => {
    open.result.createObjectStore(RECORDINGS, { keyPath: 'id' });
    open.result.createObjectStore(CHUNKS, { keyPath: ['recordingId', 'seq'] });
  };
  const db = await request(open);
  try {
    return await work(db);
  } finally {
    db.close();
  }
}

function announce(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(RECORDINGS_CHANGED_EVENT));
}

const chunkRange = (id: string) => IDBKeyRange.bound([id, 0], [id, Number.MAX_SAFE_INTEGER]);

export async function deleteRecording(id: string): Promise<void> {
  await withDb(async (db) => {
    const tx = db.transaction([RECORDINGS, CHUNKS], 'readwrite');
    tx.objectStore(RECORDINGS).delete(id);
    tx.objectStore(CHUNKS).delete(chunkRange(id));
    await completed(tx);
  });
  announce();
}

export async function setRecordingBusy(id: string, busy: boolean): Promise<void> {
  await withDb(async (db) => {
    const tx = db.transaction(RECORDINGS, 'readwrite');
    const store = tx.objectStore(RECORDINGS);
    const row = (await request(store.get(id))) as StoredRecording | undefined;
    if (row) store.put({ ...row, busyUntil: busy ? Date.now() + TRANSCRIBING_MS : 0 });
    await completed(tx);
  });
  if (!busy) announce();
}

/** Le parti del racconto, in ordine, con il testo di quelle già trascritte. */
export async function loadRecordingParts(recording: StoredRecording): Promise<RecordingPart[]> {
  const chunks = (await withDb((db) =>
    request(db.transaction(CHUNKS).objectStore(CHUNKS).getAll(chunkRange(recording.id)))
  )) as { part: number; data: ArrayBuffer }[];
  const byPart = new Map<number, ArrayBuffer[]>();
  for (const c of chunks) byPart.set(c.part, [...(byPart.get(c.part) ?? []), c.data]);
  return Array.from(byPart.entries())
    .sort(([a], [b]) => a - b)
    .map(([index, data]) => ({
      index,
      blob: new Blob(data, { type: recording.mimeType }),
      text: recording.texts?.[index],
    }));
}

/** Annota il testo di una parte: se il resto fallisce, questa non si rimanda. */
export async function saveRecordingText(id: string, part: number, text: string): Promise<void> {
  await withDb(async (db) => {
    const tx = db.transaction(RECORDINGS, 'readwrite');
    const store = tx.objectStore(RECORDINGS);
    const row = (await request(store.get(id))) as StoredRecording | undefined;
    if (row) store.put({ ...row, texts: { ...row.texts, [part]: text } });
    await completed(tx);
  });
}

/** Racconti interrotti di questa biografia, dal più vecchio; `recheckInMs` se altri sono occupati. */
export async function listRecoverable(
  userId: string,
  biographyId: string
): Promise<{ recordings: StoredRecording[]; recheckInMs: number | null }> {
  const now = Date.now();
  const all = (await withDb((db) =>
    request(db.transaction(RECORDINGS).objectStore(RECORDINGS).getAll())
  )) as StoredRecording[];

  for (const old of all) {
    if (now - old.startedAt > RECORDING_KEEP_DAYS * 86_400_000) await deleteRecording(old.id);
  }

  const mine = all.filter(
    (r) =>
      r.userId === userId &&
      r.biographyId === biographyId &&
      now - r.startedAt <= RECORDING_KEEP_DAYS * 86_400_000
  );
  const busy = mine.filter((r) => r.busyUntil > now);
  return {
    recordings: mine
      .filter((r) => r.busyUntil <= now && r.seconds > 0)
      .sort((a, b) => a.startedAt - b.startedAt),
    recheckInMs: busy.length ? Math.min(...busy.map((r) => r.busyUntil)) - now + 200 : null,
  };
}

/** Alla cancellazione dell'account, o di una sola biografia, la sua voce non resta sul telefono. */
export async function deleteAllRecordings(userId: string, biographyId?: string): Promise<void> {
  const all = (await withDb((db) =>
    request(db.transaction(RECORDINGS).objectStore(RECORDINGS).getAll())
  )) as StoredRecording[];
  for (const r of all) {
    if (r.userId === userId && (!biographyId || r.biographyId === biographyId)) await deleteRecording(r.id);
  }
}

export interface RecordingWriter {
  id: string;
  append(chunk: Blob, seconds: number, part?: number): void;
  /** Aspetta le scritture in corso; `false` se la copia locale è incompleta. */
  flush(): Promise<boolean>;
}

/** Non lancia mai: un guasto della memoria locale non deve fermare chi parla. */
export function createRecordingWriter(
  input: { userId: string; biographyId: string; mimeType: string } & RecordingOrigin
): RecordingWriter {
  const id = crypto.randomUUID();
  const meta: StoredRecording = { ...input, id, startedAt: Date.now(), seconds: 0, busyUntil: 0 };
  let seq = 0;
  let healthy = true;
  let queue: Promise<void> = Promise.resolve();

  // Chiede al browser di non sfrattare i dati quando lo spazio scarseggia.
  void navigator.storage?.persist?.().catch(() => {});

  return {
    id,
    append(chunk, seconds, part = 0) {
      const n = seq++;
      queue = queue.then(async () => {
        // Con un buco in mezzo l'audio non si aprirebbe: ci si ferma all'ultimo pezzo buono.
        if (!healthy) return;
        try {
          const data = await chunk.arrayBuffer();
          await withDb(async (db) => {
            const tx = db.transaction([RECORDINGS, CHUNKS], 'readwrite');
            tx.objectStore(CHUNKS).put({ recordingId: id, seq: n, part, data });
            const store = tx.objectStore(RECORDINGS);
            const row = (await request(store.get(id))) as StoredRecording | undefined;
            store.put({
              ...(row ?? meta),
              seconds: Math.max(1, Math.round(seconds)),
              busyUntil: Date.now() + ALIVE_MS,
            });
            await completed(tx);
          });
        } catch {
          healthy = false;
        }
      });
    },
    async flush() {
      await queue;
      return healthy && seq > 0;
    },
  };
}
