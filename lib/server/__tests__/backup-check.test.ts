import { beforeEach, describe, expect, it, vi } from 'vitest';

const send = vi.hoisted(() => vi.fn(async (_params: Record<string, unknown>) => ({ sent: true })));
vi.mock('@/lib/server/email', () => ({ sendTemplateEmail: send }));

import { backupTime, checkBackup } from '@/lib/server/backup-check';
import { createFakeDb } from './helpers/fake-supabase';

const NOW = new Date('2026-12-26T08:20:00Z');
const person = (id: string, role: string, extra = {}) => ({
  id, role, email: `${id}@example.com`, language: 'it', account_status: 'active', ...extra,
});
const db = () =>
  createFakeDb({
    profiles: [
      person('capo', 'super_admin'),
      person('admin', 'admin', { language: 'de' }),
      person('revisore', 'reviewer'),
      person('utente', 'user'),
      person('sospeso', 'admin', { account_status: 'suspended' }),
    ],
  }).client;

beforeEach(() => {
  send.mockReset();
  send.mockResolvedValue({ sent: true });
});

describe('controllo delle copie', () => {
  it('tace se la copia di stanotte c’è', async () => {
    expect(await checkBackup(db(), '20261226T024000Z', NOW)).toEqual({ late: false, notified: 0 });
    expect(send).not.toHaveBeenCalled();
  });

  it('se l’ultima è di ieri scrive solo agli amministratori attivi, ognuno nella sua lingua', async () => {
    expect(await checkBackup(db(), '20261225T182921Z', NOW)).toEqual({ late: true, notified: 2 });
    const sent = send.mock.calls.map(([p]) => p);
    expect(sent.map((p) => [p.to, p.locale])).toEqual([['capo@example.com', 'it'], ['admin@example.com', 'de']]);
    // Ora svizzera, non UTC.
    expect((sent[0].vars as { lastBackup: string }).lastBackup).toMatch(/25 dicembre 2026.*19:29/);
    expect(sent[0].idempotencyKey).toBe('backup-late/capo/2026-12-26');
  });

  it('avvisa anche senza nessuna copia o con una data illeggibile', async () => {
    for (const stamp of [null, '', 'ieri', '20269999T999999Z', 42]) {
      send.mockClear();
      expect((await checkBackup(db(), stamp, NOW)).late).toBe(true);
      expect((send.mock.calls[0][0].vars as { lastBackup?: string }).lastBackup).toBeUndefined();
    }
    expect(backupTime('20261225T182921Z')?.toISOString()).toBe('2026-12-25T18:29:21.000Z');
  });

  it('un’email che non parte non ferma le altre', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    send.mockRejectedValueOnce(new Error('giù'));
    expect(await checkBackup(db(), null, NOW)).toEqual({ late: true, notified: 1 });
  });
});
