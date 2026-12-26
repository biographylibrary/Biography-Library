import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const convert = vi.hoisted(() => ({ fake: true }));
vi.mock('@/lib/server/audio-import', async (original) => {
  const real = await original<typeof import('@/lib/server/audio-import')>();
  return {
    ...real,
    ffmpeg: async (args: string[], onOutput?: (data: Buffer) => void) => {
      if (!convert.fake) return real.ffmpeg(args, onOutput);
      const { writeFile } = await import('node:fs/promises');
      await writeFile(args.find((a) => a.endsWith('.ogg')) as string, 'voce');
      onOutput?.(Buffer.alloc(36 * 8000 * 2));
    },
  };
});

import { cutVoiceClip, deleteVoiceClip, keepVoiceClip, readVoiceClip, readVoiceClips, revokeVoiceConsent } from '@/lib/server/voice-clips';
import { createFakeDb, type FakeDbOptions, type Row } from './helpers/fake-supabase';

function setup(consent: boolean, clips = 0, options: FakeDbOptions = {}) {
  const files = new Set<string>();
  const rows: Row[] = Array.from({ length: clips }, (_, i) => {
    files.add(`u1/${i}.ogg`);
    return { id: `c${i}`, user_id: 'u1', seconds: 36, storage_path: `u1/${i}.ogg`, created_at: `2026-12-2${i}` };
  });
  const db = createFakeDb(
    { voice_consents: consent ? [{ user_id: 'u1', signed_name: 'Ada Rossi', granted_at: 'x', consent_text: 'y' }] : [], voice_clips: rows },
    options
  );
  const bucket = {
    upload: vi.fn(async (path: string) => (files.add(path), { error: null })),
    remove: vi.fn(async (paths: string[]) => (paths.forEach((p) => files.delete(p)), { error: null })),
    list: async (folder: string) => ({
      data: [...files].filter((f) => f.startsWith(`${folder}/`)).map((f) => ({ name: f.slice(folder.length + 1) })),
      error: null,
    }),
    download: async (path: string) => ({ data: files.has(path) ? new Blob([path]) : null, error: null }),
    createSignedUrls: async (paths: string[]) => ({ data: paths.map((p) => ({ signedUrl: `https://x/${p}` })) }),
  };
  (db.client as unknown as { storage: unknown }).storage = { from: () => bucket };
  return { ...db, files, bucket };
}

beforeEach(() => {
  convert.fake = true;
});

describe('brani di voce', () => {
  it('senza consenso firmato non si conserva nulla', async () => {
    const { client, bucket } = setup(false);
    expect(await keepVoiceClip(client, 'u1', Buffer.from('x'))).toBe(false);
    expect(bucket.upload).not.toHaveBeenCalled();
  });

  it('se ne conservano al massimo cinque', async () => {
    const four = setup(true, 4);
    expect(await keepVoiceClip(four.client, 'u1', Buffer.from('x'))).toBe(true);
    expect(four.tables.voice_clips).toHaveLength(5);
    expect(await keepVoiceClip(four.client, 'u1', Buffer.from('x'))).toBe(false);
    expect(four.files.size).toBe(5);
  });

  it('se il consenso viene ritirato mentre arriva un brano, il file non resta', async () => {
    const { client, files } = setup(true, 0, { failInsert: () => ({ message: 'foreign key' }) });
    expect(await keepVoiceClip(client, 'u1', Buffer.from('x'))).toBe(false);
    expect(files.size).toBe(0);
  });

  it('il ritiro toglie tutti i file, anche quelli senza riga', async () => {
    const { client, files, tables } = setup(true, 2);
    files.add('u1/orfano.ogg');
    files.add('u2/altro.ogg');
    await revokeVoiceConsent(client, 'u1');
    expect([...files]).toEqual(['u2/altro.ogg']);
    expect(tables.voice_consents).toHaveLength(0);
  });

  it('si riascolta solo un brano proprio', async () => {
    const { client } = setup(true, 1);
    expect(await (await readVoiceClip(client, 'u1', 'c0'))?.text()).toBe('u1/0.ogg');
    expect(await readVoiceClip(client, 'u2', 'c0')).toBeNull();
  });

  it('si elimina un brano solo, e solo se è della persona', async () => {
    const { client, files } = setup(true, 2);
    expect(await deleteVoiceClip(client, 'u2', 'c0')).toBe(false);
    expect(await deleteVoiceClip(client, 'u1', 'c0')).toBe(true);
    expect([...files]).toEqual(['u1/1.ogg']);
    expect((await readVoiceClips(client, 'u1')).clips.map((c) => c.url)).toEqual(['https://x/u1/1.ogg']);
  });
});

describe.skipIf(spawnSync('ffmpeg', ['-version']).status !== 0)('taglio (serve ffmpeg)', () => {
  it('taglia 36 secondi anche da una registrazione arrivata a metà', async () => {
    convert.fake = false;
    const dir = mkdtempSync(join(tmpdir(), 'voce-'));
    try {
      const file = join(dir, 'a.webm');
      spawnSync('ffmpeg', ['-loglevel', 'error', '-f', 'lavfi', '-i', 'sine=duration=120', '-c:a', 'libopus', '-b:a', '32k', file]);
      const whole = readFileSync(file);
      const clip = await cutVoiceClip(whole.subarray(0, Math.floor(whole.length * 0.7)));
      expect(clip.seconds).toBeGreaterThan(35);
      expect(clip.seconds).toBeLessThan(37);
      expect(clip.data.subarray(0, 4).toString()).toBe('OggS');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 30_000);
});
