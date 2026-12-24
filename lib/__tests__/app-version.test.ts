import { readFileSync } from 'node:fs';
import { describe, expect, it, vi, afterEach } from 'vitest';
import { fetchServerVersion, isNewerVersion, versionDate } from '@/lib/app-version';

afterEach(() => vi.unstubAllGlobals());

describe('versione dell’app', () => {
  it('next.config.js produce una versione leggibile', () => {
    const config = readFileSync('next.config.js', 'utf8');
    const pattern = /\.replace\(\/(.+)\/, '(.+)'\)/.exec(config);
    const version = '2026-12-24T00:41:22.000Z'.replace(new RegExp(pattern![1]), pattern![2]);
    expect(version).toBe('2026.12.24-0041');
    expect(versionDate(version)?.toISOString()).toBe('2026-12-24T00:41:00.000Z');
  });

  it('propone solo una versione più recente, mai una più vecchia o illeggibile', () => {
    const current = '2026.12.24-0041';
    expect(isNewerVersion('2026.12.24-0042', current)).toBe(true);
    expect(isNewerVersion('2027.01.01-0000', current)).toBe(true);
    expect(isNewerVersion(current, current)).toBe(false);
    expect(isNewerVersion('2026.12.23-2359', current)).toBe(false);
    expect(isNewerVersion('zzz', current)).toBe(false);
    expect(isNewerVersion(null, current)).toBe(false);
    expect(isNewerVersion('2026.12.24-0042', '')).toBe(false);
  });

  it('senza rete o in manutenzione non sa la versione', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    expect(await fetchServerVersion()).toBeNull();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 503 })));
    expect(await fetchServerVersion()).toBeNull();
  });
});
