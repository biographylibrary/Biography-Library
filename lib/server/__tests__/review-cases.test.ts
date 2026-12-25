import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb } from './helpers/fake-supabase';

const send = vi.fn();
vi.mock('@shared/email/send', () => ({ sendTransactionalEmail: (...a: unknown[]) => send(...a) }));

import { openScreeningReport } from '@/lib/server/review-submit-pipeline';
import { overdueReminderDay } from '@/lib/moderation/report-deadlines';
import { runReportDeadlines } from '@/lib/server/report-deadlines-run';

const NOW = new Date('2026-12-25T12:00:00Z');
const seed = (bio: Record<string, unknown> = {}, reports: Record<string, unknown>[] = []) => ({
  profiles: [
    { id: 'autore', role: 'user', language: 'fr', account_status: 'active', email: 'autore@example.com' },
    { id: 'rev', role: 'reviewer', language: 'it', account_status: 'active', email: 'rev@example.com' },
  ],
  biographies: [{
    id: 'b1', user_id: 'autore', title: 'Vita', record_language_tag: 'it-CH', status: 'under_review',
    ai_screening_status: 'ai_error', updated_at: '2026-12-25T08:00:00Z', ...bio,
  }],
  moderation_reports: reports,
  reviewer_languages: [],
  user_notifications: [],
  moderation_messages: [],
});
const args = {
  biographyId: 'b1', authorId: 'autore', contentLanguage: 'it-CH', previousReviewerId: null,
  cause: 'flagged' as const, description: 'd', summary: 's',
};

beforeEach(() => {
  send.mockReset();
  send.mockResolvedValue(undefined);
});

describe('openScreeningReport', () => {
  it('assegna per lingua, chiude il caso precedente e avvisa ciascuno nella sua lingua', async () => {
    const db = createFakeDb(seed({}, [{ id: 'vecchio', biography_id: 'b1', status: 'in_review' }]));
    const { reportId } = await openScreeningReport({ ...args, serviceClient: db.client, previousReportId: 'vecchio' });
    expect(db.tables.moderation_reports.find((r) => r.id === reportId)).toMatchObject({
      assigned_to: 'rev', status: 'assigned', ai_analysis: { cause: 'flagged', language_match: true },
    });
    expect(db.tables.moderation_reports.find((r) => r.id === 'vecchio')).toMatchObject({ status: 'decided' });
    const notes = Object.fromEntries(db.tables.user_notifications.map((n) => [n.user_id as string, n]));
    expect(notes.rev).toMatchObject({ link: '/admin/review?biography=b1' });
    expect(notes.rev.message).toContain('assegnata');
    expect(notes.autore.message).toContain('révision humaine');
  });

  it('un’email che non parte non ferma l’altra né il caso', async () => {
    const db = createFakeDb(seed());
    send.mockRejectedValue(new Error('resend giù'));
    await openScreeningReport({ ...args, serviceClient: db.client });
    expect(send).toHaveBeenCalledTimes(2);
    expect(db.tables.moderation_reports).toHaveLength(1);
    expect(db.tables.user_notifications).toHaveLength(2);
  });

  it('se il caso non si scrive lo dice e lascia aperto quello di prima', async () => {
    const db = createFakeDb(seed({}, [{ id: 'vecchio', biography_id: 'b1', status: 'assigned' }]), {
      failInsert: (table) => (table === 'moderation_reports' ? { message: 'giù' } : null),
    });
    await expect(
      openScreeningReport({ ...args, serviceClient: db.client, previousReportId: 'vecchio' })
    ).rejects.toThrow('moderation_report_failed');
    expect(db.tables.moderation_reports[0].status).toBe('assigned');
  });

  it('ogni nuovo caso ha la sua email, anche nella stessa giornata', async () => {
    const db = createFakeDb(seed());
    await openScreeningReport({ ...args, serviceClient: db.client });
    await openScreeningReport({ ...args, serviceClient: db.client });
    const keys = send.mock.calls.map((c) => c[0]).filter((c) => c.templateId === 'reviewer_assigned').map((c) => c.idempotencyKey);
    expect(new Set(keys).size).toBe(2);
  });
});

describe('controllo quotidiano', () => {
  it('una biografia ferma senza caso ne riceve uno e non si pubblica', async () => {
    const db = createFakeDb(seed({ ai_screening_status: 'pending' }));
    expect((await runReportDeadlines(db.client, NOW)).repaired).toBe(1);
    expect(db.tables.biographies[0]).toMatchObject({ status: 'under_review', ai_screening_status: 'ai_error' });
    expect(db.tables.moderation_reports[0]).toMatchObject({ origin: 'screening', assigned_to: 'rev' });
  });

  it('non tocca un controllo in corso né un caso già aperto', async () => {
    const running = createFakeDb(seed({ ai_screening_status: 'pending', updated_at: '2026-12-25T11:30:00Z' }));
    expect((await runReportDeadlines(running.client, NOW)).repaired).toBe(0);
    const open = createFakeDb(seed({}, [{ id: 'r', biography_id: 'b1', status: 'assigned', created_at: NOW.toISOString() }]));
    expect((await runReportDeadlines(open.client, NOW)).repaired).toBe(0);
  });

  it('dopo il 28° giorno ricorda ogni settimana', () => {
    const created = '2026-11-01T00:00:00Z';
    const at = (d: string) => new Date(`${d}T00:00:00Z`);
    expect(overdueReminderDay(created, at('2026-12-02'), '2026-11-29T00:00:00Z', null)).toBeNull();
    expect(overdueReminderDay(created, at('2026-12-06'), '2026-11-29T00:00:00Z', null)).toBe(35);
    expect(overdueReminderDay(created, at('2026-12-10'), '2026-11-29T00:00:00Z', '2026-12-06T00:00:00Z')).toBeNull();
    expect(overdueReminderDay(created, at('2026-12-13'), '2026-11-29T00:00:00Z', '2026-12-06T00:00:00Z')).toBe(42);
  });
});
