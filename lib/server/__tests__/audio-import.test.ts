import { execFileSync, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  discardImport,
  findCuts,
  importDir,
  importState,
  readPart,
  receiveChunk,
  startConversion,
} from '@/lib/server/audio-import';

const USER = randomUUID();
const dirs: string[] = [];
const open = (user = USER) => {
  const dir = importDir(user, randomUUID())!;
  dirs.push(dir);
  return dir;
};
afterEach(async () => {
  for (const dir of dirs.splice(0)) await discardImport(dir);
});

describe('dove si divide un file lungo', () => {
  const minute = 60 * 20; // venti misure al secondo
  const voice = (minutes: number, level = 1000) => Array.from({ length: Math.round(minutes * minute) }, () => level);

  it('fino a 5 minuti resta intero', () => {
    expect(findCuts(voice(5))).toEqual([]);
  });

  it('taglia nella pausa, anche se sotto c\'è fruscio', () => {
    const levels = voice(8);
    const pause = Math.round(4.5 * minute);
    for (let i = pause; i < pause + 20; i += 1) levels[i] = 700;
    const [cut, ...rest] = findCuts(levels);
    expect(cut).toBeGreaterThan(4.5 * 60);
    expect(cut).toBeLessThan(4.5 * 60 + 1);
    expect(rest).toEqual([]);
  });

  it('senza pause ogni parte resta sotto i 5 minuti e la coda non è un frammento', () => {
    for (const minutes of [5.01, 9.02, 30, 120]) {
      const ends = [0, ...findCuts(voice(minutes)), minutes * 60];
      const lengths = ends.slice(1).map((end, i) => end - ends[i]);
      expect(Math.max(...lengths)).toBeLessThanOrEqual(300);
      expect(Math.min(...lengths)).toBeGreaterThan(9);
    }
  });
});

describe('ricezione a pezzi', () => {
  it('se un pezzo arriva due volte dice a che punto si è, senza raddoppiarlo', async () => {
    const dir = open();
    expect(await receiveChunk(dir, USER, 0, Buffer.from('abc'))).toEqual({ ok: true, received: 3 });
    expect(await receiveChunk(dir, USER, 3, Buffer.from('de'))).toEqual({ ok: true, received: 5 });
    expect(await receiveChunk(dir, USER, 3, Buffer.from('de'))).toEqual({ ok: false, error: 'offset', received: 5 });
  });

  it('un file nuovo della stessa persona prende il posto di quello vecchio, non di quello di un\'altra', async () => {
    const other = randomUUID();
    const [first, second, foreign] = [open(), open(), open(other)];
    await receiveChunk(first, USER, 0, Buffer.from('a'));
    await receiveChunk(foreign, other, 0, Buffer.from('a'));
    await receiveChunk(second, USER, 0, Buffer.from('a'));
    expect([first, second, foreign].map((dir) => existsSync(dir))).toEqual([false, true, true]);
  });

  it('il nome non può uscire dalla cartella', () => {
    expect(importDir(USER, '../../etc')).toBeNull();
  });
});

describe('annullare durante la conversione', () => {
  it('ferma il lavoro in corso, e chi viene dopo non aspetta più', async () => {
    // Un ffmpeg finto: la prima volta lavora a lungo, poi rifiuta subito.
    const bin = mkdtempSync(join(tmpdir(), 'ffmpeg-finto-'));
    writeFileSync(join(bin, 'ffmpeg'), '#!/bin/sh\n[ -e "$0.partito" ] && exit 1\n: > "$0.partito"\nexec sleep 20\n', { mode: 0o755 });
    vi.stubEnv('PATH', `${bin}:${process.env.PATH}`);
    try {
      const other = randomUUID();
      const [first, second] = [open(), open(other)];
      await receiveChunk(first, USER, 0, Buffer.from('a'));
      await receiveChunk(second, other, 0, Buffer.from('b'));
      await startConversion(first);
      await startConversion(second);
      await vi.waitFor(() => expect(existsSync(join(bin, 'ffmpeg.partito'))).toBe(true));
      expect(await importState(first)).toEqual({ state: 'working' });
      await discardImport(first);
      expect(await importState(first)).toBeNull();
      await vi.waitFor(async () => expect(await importState(second)).toEqual({ state: 'failed', error: 'not_audio' }), 3000);
      expect(existsSync(first)).toBe(false);
    } finally {
      vi.unstubAllEnvs();
      rmSync(bin, { recursive: true, force: true });
    }
  });
});

const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0;

describe.skipIf(!hasFfmpeg)('conversione (serve ffmpeg)', () => {
  const settled = async (dir: string) => {
    expect(await startConversion(dir)).toBe(true);
    for (;;) {
      const state = await importState(dir);
      if (state && state.state !== 'working') return state;
      await new Promise((r) => setTimeout(r, 50));
    }
  };
  /** Un tono con una pausa a 4:30. */
  const tone = (seconds: number, format: string[]) =>
    execFileSync(
      'ffmpeg',
      ['-loglevel', 'error', '-f', 'lavfi', '-i', `sine=440:d=${seconds}`, '-af', "volume=0:enable='between(t,270,271)'", ...format, 'pipe:1'],
      { maxBuffer: 100_000_000 }
    );

  it('un file lungo diventa parti apribili, tagliate nella pausa', async () => {
    const dir = open();
    await receiveChunk(dir, USER, 0, tone(400, ['-f', 'mp3']));
    const state = await settled(dir);
    expect(state).toMatchObject({ state: 'ready' });
    expect((state as { parts: number[] }).parts).toHaveLength(2);
    expect((state as { parts: number[] }).parts[0]).toBeGreaterThanOrEqual(270);
    expect((state as { parts: number[] }).parts[0]).toBeLessThanOrEqual(271);
    for (const index of [0, 1]) {
      expect((await readPart(dir, index))!.subarray(0, 4).toString()).toBe('OggS');
    }
    expect(await readPart(dir, 2)).toBeNull();
    expect(existsSync(`${dir}/source`)).toBe(false);
  }, 30_000);

  it('un file che non è audio, o un elenco di brani, si rifiuta', async () => {
    for (const content of ['non sono un audio', "ffconcat version 1.0\nfile '/etc/hosts'\n", '#EXTM3U\n/etc/hosts\n']) {
      const dir = open();
      await receiveChunk(dir, USER, 0, Buffer.from(content));
      expect(await settled(dir)).toEqual({ state: 'failed', error: 'not_audio' });
    }
  });
});
