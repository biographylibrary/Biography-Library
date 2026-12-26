import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const rpc = vi.fn();
const or = vi.fn();
const lt = vi.fn();
const from = vi.fn(() => ({ delete: () => ({ lt }) }));
const buildServiceClient = vi.fn(() => ({ rpc, from }));
const cronSkipIfMaintenance = vi.fn<() => Promise<Response | null>>(async () => null);

vi.mock('@/lib/server/service-client', () => ({
  buildServiceClient: () => buildServiceClient(),
}));

vi.mock('@/lib/maintenance/cron', () => ({
  cronSkipIfMaintenance: () => cronSkipIfMaintenance(),
}));

describe('POST /api/cron/ai-rate-limits-cleanup', () => {
  const prevSecret = process.env.CRON_SECRET;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.CRON_SECRET = 'test-cron-secret';
    rpc.mockResolvedValue({ error: null });
    or.mockResolvedValue({ error: null });
    lt.mockReturnValue({ or });
    cronSkipIfMaintenance.mockResolvedValue(null);
  });

  afterEach(() => {
    if (prevSecret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = prevSecret;
  });

  it('401 senza il segreto', async () => {
    const { POST } = await import('@/app/api/cron/ai-rate-limits-cleanup/route');
    const res = await POST(
      new NextRequest('http://localhost/api/cron/ai-rate-limits-cleanup', { method: 'POST' })
    );
    expect(res.status).toBe(401);
    expect(rpc).not.toHaveBeenCalled();
  });

  it('200 chiama cleanup_ai_rate_limits_30d e non tocca ai_token_usage', async () => {
    const { POST } = await import('@/app/api/cron/ai-rate-limits-cleanup/route');
    const res = await POST(
      new NextRequest('http://localhost/api/cron/ai-rate-limits-cleanup', {
        method: 'POST',
        headers: { authorization: 'Bearer test-cron-secret' },
      })
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith('cleanup_ai_rate_limits_30d');
    const calledNames = rpc.mock.calls.map((c) => String(c[0]));
    expect(calledNames.every((n) => !n.includes('ai_token_usage'))).toBe(true);
  });

  it('cancella il registro errori oltre 90 giorni, anche se l’altra pulizia fallisce', async () => {
    rpc.mockResolvedValue({ error: { message: 'boom' } });
    const { POST } = await import('@/app/api/cron/ai-rate-limits-cleanup/route');
    await POST(
      new NextRequest('http://localhost/api/cron/ai-rate-limits-cleanup', {
        method: 'POST',
        headers: { authorization: 'Bearer test-cron-secret' },
      })
    );
    expect(from).toHaveBeenCalledWith('error_logs');
    const [column, before] = lt.mock.calls[0] as [string, string];
    expect(column).toBe('created_at');
    expect(Math.round((Date.now() - Date.parse(before)) / 86_400_000)).toBe(90);
    // Restano solo gli elenchi scritti dal server, non chi ne imita il messaggio dal browser.
    expect(or).toHaveBeenCalledWith('message.neq.files_left_after_deletion,source.is.null,source.neq.server');
  });

  it('500 se la RPC fallisce', async () => {
    rpc.mockResolvedValue({ error: { message: 'boom' } });
    const { POST } = await import('@/app/api/cron/ai-rate-limits-cleanup/route');
    const res = await POST(
      new NextRequest('http://localhost/api/cron/ai-rate-limits-cleanup', {
        method: 'POST',
        headers: { authorization: 'Bearer test-cron-secret' },
      })
    );
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: 'boom' });
  });

  it('200 skipped in manutenzione senza lavorare', async () => {
    const { NextResponse } = await import('next/server');
    cronSkipIfMaintenance.mockResolvedValue(
      NextResponse.json({ skipped: 'maintenance' })
    );
    const { POST } = await import('@/app/api/cron/ai-rate-limits-cleanup/route');
    const res = await POST(
      new NextRequest('http://localhost/api/cron/ai-rate-limits-cleanup', {
        method: 'POST',
        headers: { authorization: 'Bearer test-cron-secret' },
      })
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ skipped: 'maintenance' });
    expect(rpc).not.toHaveBeenCalled();
  });
});
