import { spawn } from 'node:child_process';
import { appendFile, mkdir, readdir, readFile, rename, rm, stat, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  AUDIO_IMPORT_MAX_BYTES,
  AUDIO_IMPORT_MAX_SECONDS,
  type AudioImportError,
  type AudioImportState,
} from '@/lib/audio-import-limits';
import { ECHO_PART_MAX_SECONDS, ECHO_PART_SPLIT_FROM_SECONDS } from '@/lib/echo/recording-limits';

/**
 * File audio registrati fuori dall'app: si ricevono a pezzi, si convertono in Opus mono a
 * 32 kbit/s e si dividono nelle pause. Restano solo in una cartella temporanea: l'originale
 * sparisce appena convertito, le parti quando il telefono le ha prese, il resto dopo un'ora.
 */
const ROOT = join(tmpdir(), 'bl-audio-import');
const KEEP_MS = 60 * 60_000;
/** Persone che possono avere un file qui nello stesso momento: il disco non è infinito. */
const MAX_IMPORTS = 6;
const CONVERSION_TIMEOUT_MS = 15 * 60_000;

/** Solo formati audio: un elenco di brani (m3u, concat) potrebbe far leggere altri file del server. */
export const AUDIO_FORMATS = 'mov,mp3,aac,ogg,wav,w64,flac,amr,matroska,asf,caf,aiff';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function importDir(userId: string, id: string): string | null {
  return UUID.test(userId) && UUID.test(id) ? join(ROOT, `${userId}_${id}`) : null;
}

const source = (dir: string) => join(dir, 'source');
const partFile = (dir: string, index: number) => join(dir, `part-${String(index).padStart(3, '0')}.ogg`);

async function sizeOf(path: string): Promise<number> {
  return (await stat(path).catch(() => null))?.size ?? 0;
}

/** Ferma da un'ora. Una conversione in corso non scade: la cartella non cambia finché lavora. */
async function isExpired(dir: string): Promise<boolean> {
  const info = await stat(dir).catch(() => null);
  return !!info && !running.has(dir) && Date.now() - info.mtimeMs > KEEP_MS;
}

/** Toglie i resti vecchi e gli altri file della stessa persona: se ne importa uno per volta. */
async function makeRoom(dir: string, userId: string): Promise<boolean> {
  await mkdir(ROOT, { recursive: true, mode: 0o700 });
  let others = 0;
  for (const name of await readdir(ROOT)) {
    const path = join(ROOT, name);
    if (path === dir) continue;
    if (name.startsWith(`${userId}_`) || (await isExpired(path))) await discardImport(path);
    else others += 1;
  }
  return others < MAX_IMPORTS;
}

/** Chi abbandona a metà non lascia la sua voce qui: dopo un'ora ferma, la cartella sparisce. */
function forgetLater(dir: string, delay = KEEP_MS): void {
  setTimeout(async () => {
    const info = await stat(dir).catch(() => null);
    if (!info) return;
    const left = info.mtimeMs + KEEP_MS - Date.now();
    if (running.has(dir)) forgetLater(dir);
    else if (left > 0) forgetLater(dir, left);
    else await discardImport(dir).catch(() => {});
  }, delay).unref();
}

/** Lo stesso, dal lavoro periodico: se il server si riavvia, i conti alla rovescia si perdono. */
export async function sweepAudioImports(): Promise<void> {
  for (const name of await readdir(ROOT).catch(() => [] as string[])) {
    const path = join(ROOT, name);
    if (await isExpired(path)) await discardImport(path);
  }
}

export type ChunkResult = { ok: true; received: number } | { ok: false; error: 'offset' | 'too_big' | 'busy'; received: number };

export async function receiveChunk(dir: string, userId: string, offset: number, data: Buffer): Promise<ChunkResult> {
  if (offset === 0) {
    if (!(await makeRoom(dir, userId))) return { ok: false, error: 'busy', received: 0 };
    await discardImport(dir);
    await mkdir(dir, { recursive: true, mode: 0o700 });
    forgetLater(dir);
  }
  const received = await sizeOf(source(dir));
  // La risposta precedente può essersi persa: si dice a che punto si è, e il telefono riparte da lì.
  if (offset !== received) return { ok: false, error: 'offset', received };
  if (received + data.length > AUDIO_IMPORT_MAX_BYTES) return { ok: false, error: 'too_big', received };
  await appendFile(source(dir), data, { mode: 0o600 });
  await utimes(dir, new Date(), new Date());
  return { ok: true, received: received + data.length };
}

/** Conversioni in corso o in attesa, con il modo di fermarle. */
const running = new Map<string, AbortController>();
/** Una conversione per volta: il server serve anche tutti gli altri. */
let queue: Promise<void> = Promise.resolve();

async function writeState(dir: string, state: AudioImportState): Promise<void> {
  // Due passaggi: chi legge non trova mai un file a metà.
  await writeFile(join(dir, 'state.tmp'), JSON.stringify(state));
  await rename(join(dir, 'state.tmp'), join(dir, 'state.json'));
}

/** `null` se qui non c'è più nulla: server riavviato o importazione scaduta. */
export async function importState(dir: string): Promise<AudioImportState | null> {
  if (running.has(dir)) return { state: 'working' };
  const raw = await readFile(join(dir, 'state.json'), 'utf8').catch(() => null);
  return raw ? (JSON.parse(raw) as AudioImportState) : null;
}

export async function startConversion(dir: string): Promise<boolean> {
  if (running.has(dir)) return true;
  if ((await importState(dir)) !== null) return true;
  if (!(await sizeOf(source(dir)))) return false;
  const controller = new AbortController();
  const { signal } = controller;
  running.set(dir, controller);
  queue = queue.then(async () => {
    if (signal.aborted) return;
    try {
      await writeState(dir, { state: 'ready', parts: await convert(dir, signal) });
    } catch (err) {
      // Annullata: la cartella è già sparita, o è di un file nuovo.
      if (signal.aborted) return;
      const error: AudioImportError = err instanceof ConversionError ? err.code : 'failed';
      if (error === 'failed') console.error('[audio-import]', err instanceof Error ? err.message : 'unknown');
      await writeState(dir, { state: 'failed', error }).catch(() => {});
    } finally {
      if (!signal.aborted) {
        await rm(source(dir), { force: true }).catch(() => {});
        running.delete(dir);
      }
    }
  });
  return true;
}

export async function readPart(dir: string, index: number): Promise<Buffer | null> {
  return Number.isInteger(index) && index >= 0 && index < 1000
    ? readFile(partFile(dir, index)).catch(() => null)
    : null;
}

/** Chi annulla ferma anche la conversione: altrimenti gli altri aspetterebbero un file che non serve più. */
export async function discardImport(dir: string): Promise<void> {
  running.get(dir)?.abort();
  running.delete(dir);
  await rm(dir, { recursive: true, force: true });
}

class ConversionError extends Error {
  constructor(readonly code: AudioImportError) {
    super(code);
  }
}

/** Avvia ffmpeg; `onOutput` riceve ciò che scrive sull'uscita. */
export function ffmpeg(
  args: string[],
  onOutput?: (data: Buffer) => void,
  signal?: AbortSignal
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', ...args], {
      stdio: ['ignore', onOutput ? 'pipe' : 'ignore', 'ignore'],
      timeout: CONVERSION_TIMEOUT_MS,
      killSignal: 'SIGKILL',
      signal,
    });
    child.stdout?.on('data', onOutput ?? (() => {}));
    child.on('error', reject);
    child.on('close', (code) =>
      code === 0 ? resolve() : reject(code === null ? new Error('ffmpeg timeout') : new ConversionError('not_audio'))
    );
  });
}

const RATE = 8000;
const WINDOW_SECONDS = 0.05;

/** Volume medio di ogni ventesimo di secondo, da un flusso a 16 bit. */
function createLevelMeter() {
  const perWindow = RATE * WINDOW_SECONDS;
  const levels: number[] = [];
  let sum = 0;
  let count = 0;
  let odd: Buffer | null = null;
  return {
    levels,
    add(chunk: Buffer) {
      const data: Buffer = odd ? Buffer.concat([odd, chunk]) : chunk;
      const even = data.length - (data.length % 2);
      for (let i = 0; i < even; i += 2) {
        const sample = data.readInt16LE(i);
        sum += sample * sample;
        count += 1;
        if (count === perWindow) {
          levels.push(Math.sqrt(sum / count));
          sum = 0;
          count = 0;
        }
      }
      odd = even < data.length ? data.subarray(even) : null;
    },
  };
}

/**
 * Dove tagliare: tra 4 e 5 minuti, nel mezzo secondo più silenzioso. Si confronta il file con
 * sé stesso, senza una soglia: vale anche per una vecchia cassetta con il fruscio.
 */
export function findCuts(levels: number[], windowSeconds = WINDOW_SECONDS): number[] {
  const at = (seconds: number) => Math.round(seconds / windowSeconds);
  const span = at(0.5);
  /** Una coda di pochi secondi non avrebbe parole da trascrivere. */
  const tail = at(10);
  const cuts: number[] = [];
  let start = 0;
  while (levels.length - start > at(ECHO_PART_MAX_SECONDS)) {
    const from = start + at(ECHO_PART_SPLIT_FROM_SECONDS);
    const to = Math.min(start + at(ECHO_PART_MAX_SECONDS), levels.length - tail) - span;
    let best = from;
    let bestSum = Infinity;
    for (let i = from; i <= to; i += 1) {
      let total = 0;
      for (let j = i; j < i + span; j += 1) total += levels[j];
      if (total < bestSum) {
        bestSum = total;
        best = i;
      }
    }
    start = best + Math.floor(span / 2);
    cuts.push(Number((start * windowSeconds).toFixed(2)));
  }
  return cuts;
}

async function convert(dir: string, signal: AbortSignal): Promise<number[]> {
  const whole = join(dir, 'whole.ogg');
  const meter = createLevelMeter();
  const limit = ['-t', String(AUDIO_IMPORT_MAX_SECONDS + 5)];
  await ffmpeg(
    [
      '-protocol_whitelist', 'file', '-format_whitelist', AUDIO_FORMATS, '-i', source(dir),
      // Luogo, data e nome del dispositivo non servono alla trascrizione.
      '-map', '0:a:0', ...limit, '-map_metadata', '-1', '-ac', '1', '-c:a', 'libopus', '-b:a', '32k', '-application', 'voip', whole,
      '-map', '0:a:0', ...limit, '-ac', '1', '-ar', String(RATE), '-f', 's16le', 'pipe:1',
    ],
    meter.add,
    signal
  );
  await rm(source(dir), { force: true });

  const seconds = meter.levels.length * WINDOW_SECONDS;
  if (seconds > AUDIO_IMPORT_MAX_SECONDS) throw new ConversionError('too_long');
  if (seconds < 0.5) throw new ConversionError('not_audio');

  const cuts = findCuts(meter.levels);
  if (cuts.length) {
    await ffmpeg(
      [
        '-i', whole, '-c', 'copy', '-f', 'segment', '-segment_times', cuts.join(','),
        '-segment_format', 'ogg', '-reset_timestamps', '1', join(dir, 'part-%03d.ogg'),
      ],
      undefined,
      signal
    );
    await rm(whole, { force: true });
  } else {
    await rename(whole, partFile(dir, 0));
  }
  return [...cuts, seconds].map((end, i) => Math.round(end - (cuts[i - 1] ?? 0)));
}
