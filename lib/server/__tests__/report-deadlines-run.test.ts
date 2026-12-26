import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb, type Row } from './helpers/fake-supabase';

const send = vi.fn();
vi.mock('@shared/email/send', () => ({ sendTransactionalEmail: (...a: unknown[]) => send(...a) }));

import { runReportDeadlines } from '@/lib/server/report-deadlines-run';

const NOW = new Date('2026-12-25T12:00:00Z');
const daysAgo = (days: number) => new Date(NOW.getTime() - days * 86_400_000).toISOString();
const report = (over: Row = {}): Row => ({
  id: 'r1',
  biography_id: 'b1',
  status: 'assigned',
  report_type: 'defamation',
  origin: 'in_app',
  created_at: daysAgo(1),
  receipt_sent_at: daysAgo(1),
  biographies: { status: 'published', user_id: 'autore', title: 'Vita' },
  ...over,
});
const seed = (reports: Row[], options = {}) =>
  createFakeDb(
    {
      profiles: [{ id: 'rev', role: 'reviewer', language: 'it', account_status: 'active', email: 'rev@example.com' }],
      biographies: [{ id: 'b1', user_id: 'autore', status: 'published' }],
      moderation_reports: reports,
    },
    options,
  );

beforeEach(() => {
  send.mockReset();
  send.mockResolvedValue(undefined);
});

describe('scadenze delle segnalazioni', () => {
  it('guarda tutti i casi, non solo i primi 300', async () => {
    const old = Array.from({ length: 300 }, (_, i) => report({ id: `a${String(i).padStart(3, '0')}`, status: 'decided', decided_at: daysAgo(400) }));
    const db = seed([...old, report({ id: 'z', created_at: daysAgo(8) })]);
    expect((await runReportDeadlines(db.client, NOW)).reviewerReminders).toBe(1);
  });

  it('un caso che va in errore si conta e non ferma gli altri', async () => {
    const db = seed([report({ id: 'a', created_at: daysAgo(8) }), report({ id: 'b', created_at: daysAgo(8) })], {
      failUpdate: (_table: string, _patch: Row, row: Row) => (row.id === 'a' ? { message: 'giù' } : null),
    });
    expect(await runReportDeadlines(db.client, NOW)).toMatchObject({ failed: 1, reviewerReminders: 1 });
    expect(db.tables.moderation_reports[1].reviewer_reminder_7_sent_at).toBe(NOW.toISOString());
  });

  it('dopo giorni di fermo parte un promemoria solo, l’ultimo, anche senza assegnatario', async () => {
    const db = seed([report({ created_at: daysAgo(22) })]);
    await runReportDeadlines(db.client, NOW);
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][0]).toMatchObject({ templateId: 'report_reviewer_reminder', vars: { day: '21' } });
    expect(db.tables.moderation_reports[0]).toMatchObject({
      reviewer_reminder_7_sent_at: NOW.toISOString(),
      reviewer_reminder_21_sent_at: NOW.toISOString(),
    });
    expect(db.tables.moderation_messages[0].sender_id).toBeNull();
    await runReportDeadlines(db.client, NOW);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('una correzione rimandata ha di nuovo il suo mese', async () => {
    const db = seed([report({ created_at: daysAgo(60), reopened_at: daysAgo(2) })]);
    expect((await runReportDeadlines(db.client, NOW)).reviewerReminders).toBe(0);
    db.tables.moderation_reports[0].reopened_at = daysAgo(7);
    await runReportDeadlines(db.client, NOW);
    expect(send.mock.calls[0][0]).toMatchObject({ vars: { day: '7' } });
  });

  it('un ricorso in attesa si ricorda ogni settimana', async () => {
    const db = seed([
      report({ status: 'decided', decided_at: daysAgo(10), appeal_status: 'pending', appeal_submitted_at: daysAgo(8), reviewer_overdue_reminder_at: daysAgo(12) }),
    ]);
    await runReportDeadlines(db.client, NOW);
    await runReportDeadlines(db.client, NOW);
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][0]).toMatchObject({ templateId: 'report_appeal_opened' });
    await runReportDeadlines(db.client, new Date(NOW.getTime() + 7 * 86_400_000));
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('i 30 giorni dell’autore si contano dall’ultima richiesta, non da un caso vecchio', async () => {
    const asked = { status: 'decided', decision: 'request_edit', biographies: { status: 'revision_requested', user_id: 'autore', title: 'Vita' } };
    const db = seed([
      report({ ...asked, id: 'vecchio', author_revision_requested_at: daysAgo(200) }),
      report({ ...asked, id: 'nuovo', author_revision_requested_at: daysAgo(2) }),
    ]);
    db.tables.biographies[0].status = 'revision_requested';
    expect((await runReportDeadlines(db.client, NOW)).overdue).toBe(0);
    expect(db.tables.biographies[0].status).toBe('revision_requested');

    db.tables.moderation_reports[1].author_revision_requested_at = daysAgo(31);
    expect((await runReportDeadlines(db.client, NOW)).overdue).toBe(1);
    expect(db.tables.biographies[0].status).toBe('revision_overdue');
  });
});
