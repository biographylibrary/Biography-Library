import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  checkBackup: vi.fn(async () => ({ late: false, notified: 0 })),
  reports: vi.fn(async () => ({ failed: 0 })),
  completion: vi.fn(async () => ({ reminded: 0, paused: 0 })),
}));
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => ({}) }));
vi.mock('@/lib/server/backup-check', () => ({ checkBackup: mocks.checkBackup }));
vi.mock('@/lib/server/report-deadlines-run', () => ({ runReportDeadlines: mocks.reports }));
vi.mock('@/lib/server/completion-deadline', () => ({ runCompletionDeadlines: mocks.completion }));
vi.mock('@/lib/maintenance/cron', () => ({ cronSkipIfMaintenance: async () => null }));

import { POST } from '../route';

const call = (body?: string, secret = 'segreto') =>
  POST(new NextRequest('http://localhost/api/cron/report-deadlines', {
    method: 'POST',
    headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
    body,
  }));

beforeEach(() => {
  vi.stubEnv('CRON_SECRET', 'segreto');
  vi.clearAllMocks();
});
afterEach(() => vi.unstubAllEnvs());

describe('POST /api/cron/report-deadlines', () => {
  it('passa la data dell’ultima copia, anche quando non ce n’è nessuna', async () => {
    expect((await call('{"lastBackup":"20261226T024000Z"}')).status).toBe(200);
    expect(mocks.checkBackup).toHaveBeenLastCalledWith(expect.anything(), '20261226T024000Z');
    await call('{"lastBackup":null}');
    expect(mocks.checkBackup).toHaveBeenLastCalledWith(expect.anything(), null);
  });

  it('senza il campo fa gli altri lavori e non dà falsi allarmi', async () => {
    for (const body of [undefined, '{}', 'null', 'non json']) expect((await call(body)).status).toBe(200);
    expect(mocks.checkBackup).not.toHaveBeenCalled();
    expect(mocks.reports).toHaveBeenCalledTimes(4);
  });

  it('se un altro lavoro si ferma, il controllo delle copie parte comunque', async () => {
    mocks.reports.mockRejectedValueOnce(new Error('giù'));
    expect((await call('{"lastBackup":null}')).status).toBe(500);
    expect(mocks.checkBackup).toHaveBeenCalledTimes(1);
  });

  it('se un caso è stato saltato lo segnala, dopo aver fatto tutti gli altri lavori', async () => {
    mocks.reports.mockResolvedValueOnce({ failed: 2 });
    expect((await call('{"lastBackup":null}')).status).toBe(500);
    expect(mocks.completion).toHaveBeenCalledTimes(1);
    expect(mocks.checkBackup).toHaveBeenCalledTimes(1);
  });

  it('respinge chi non ha la chiave', async () => {
    expect((await call('{"lastBackup":null}', 'altra')).status).toBe(401);
    expect(mocks.checkBackup).not.toHaveBeenCalled();
  });
});
