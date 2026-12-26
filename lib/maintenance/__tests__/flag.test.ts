import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearMaintenanceFlagCache,
  fetchMaintenanceEnabled,
  seedMaintenanceFlagCache,
} from '@/lib/maintenance/flag';

describe('fetchMaintenanceEnabled', () => {
  const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const prevKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  afterEach(() => {
    clearMaintenanceFlagCache();
    if (prevUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    if (prevKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevKey;
  });

  it('returns cached value without fetching', async () => {
    seedMaintenanceFlagCache(true);
    const fetchImpl = vi.fn();
    await expect(fetchMaintenanceEnabled({ fetchImpl })).resolves.toBe(true);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('reads enabled=true from REST', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon';
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ value: { enabled: true } }],
    });
    await expect(fetchMaintenanceEnabled({ fetchImpl })).resolves.toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('fail-open on network error', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon';
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const fetchImpl = vi.fn().mockRejectedValue(new Error('network'));
    await expect(fetchMaintenanceEnabled({ fetchImpl })).resolves.toBe(false);
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  it('fail-open on non-OK response', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon';
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const fetchImpl = vi.fn().mockResolvedValue({ ok: false, status: 500 });
    await expect(fetchMaintenanceEnabled({ fetchImpl })).resolves.toBe(false);
    spy.mockRestore();
  });

  describe('quando la lettura non riesce', () => {
    const on = () => ({ ok: true, json: async () => [{ value: { enabled: true } }] }) as unknown as Response;
    const start = Date.parse('2026-12-26T10:00:00Z');

    beforeEach(() => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon';
      vi.spyOn(console, 'error').mockImplementation(() => {});
    });
    afterEach(() => vi.restoreAllMocks());

    it('non ripete la chiamata a ogni richiesta', async () => {
      const fetchImpl = vi.fn().mockRejectedValue(new Error('network'));
      await fetchMaintenanceEnabled({ fetchImpl, now: () => start });
      await fetchMaintenanceEnabled({ fetchImpl, now: () => start + 1_000 });
      expect(fetchImpl).toHaveBeenCalledTimes(1);
      await fetchMaintenanceEnabled({ fetchImpl, now: () => start + 6_000 });
      expect(fetchImpl).toHaveBeenCalledTimes(2);
    });

    it('tiene «accesa» per cinque minuti, poi riapre', async () => {
      const fetchImpl = vi.fn().mockResolvedValueOnce(on()).mockRejectedValue(new Error('network'));
      const at = (seconds: number) =>
        fetchMaintenanceEnabled({ fetchImpl, now: () => start + seconds * 1_000 });
      await expect(at(0)).resolves.toBe(true);
      await expect(at(60)).resolves.toBe(true);
      await expect(at(299)).resolves.toBe(true);
      await expect(at(310)).resolves.toBe(false);
    });

    it('una sola lettura per le richieste insieme, con un tempo massimo', async () => {
      const fetchImpl = vi.fn(async (_url: unknown, _init?: RequestInit) => on());
      const both = await Promise.all([
        fetchMaintenanceEnabled({ fetchImpl: fetchImpl as unknown as typeof fetch }),
        fetchMaintenanceEnabled({ fetchImpl: fetchImpl as unknown as typeof fetch }),
      ]);
      expect(both).toEqual([true, true]);
      expect(fetchImpl).toHaveBeenCalledTimes(1);
      expect(fetchImpl.mock.calls[0][1]?.signal).toBeInstanceOf(AbortSignal);
    });
  });
});
