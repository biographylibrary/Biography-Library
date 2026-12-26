import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb, type FakeDb } from './helpers/fake-supabase';

const send = vi.fn(async (_mail: { to: string; templateId: string; vars: Record<string, string> }) => undefined);
vi.mock('@shared/email/send', () => ({ sendTransactionalEmail: (mail: never) => send(mail) }));

import type { ReportType } from '@/lib/moderation/types';
import { REPORT_NOTICES } from '@/lib/server/moderation-notices';
import { openModerationReport } from '@/lib/server/open-moderation-report';

let db: FakeDb;
const seed = (status = 'published') => {
  db = createFakeDb({
    profiles: [
      { id: 'autore', role: 'user', language: 'fr', account_status: 'active', email: 'autore@example.com' },
      { id: 'lettore', role: 'user', language: 'it', account_status: 'active', email: 'lettore@example.com' },
      { id: 'rev', role: 'reviewer', language: 'it', account_status: 'active', email: 'rev@example.com' },
      { id: 'capo', role: 'admin', language: 'de', account_status: 'active', email: 'capo@example.com' },
    ],
    biographies: [{ id: 'b1', user_id: 'autore', title: 'Vita', status }],
  });
};
const open = (reportType: ReportType, over = {}) =>
  openModerationReport(db.client, {
    biographyId: 'b1',
    reportType,
    description: 'Mi chiamo Rossi e abito accanto',
    origin: 'in_app',
    reporterId: 'lettore',
    reporterEmail: null,
    reporterName: null,
    senderId: 'lettore',
    ...over,
  });
const noticesFor = (user: string) => (db.tables.user_notifications ?? []).filter((n) => n.user_id === user);
const mailsTo = (to: string) => send.mock.calls.map(([mail]) => mail).filter((mail) => mail.to === to);

beforeEach(() => {
  send.mockClear();
  seed();
});

describe('arrivo di una segnalazione', () => {
  it('ordinaria: la biografia resta pubblica, lo staff e l’autore vengono avvisati', async () => {
    await open('defamation');
    expect(db.tables.biographies[0].status).toBe('published');
    for (const id of ['rev', 'capo']) expect(noticesFor(id)).toHaveLength(1);
    expect(mailsTo('rev@example.com')[0]).toMatchObject({ templateId: 'report_immediate_reviewer', vars: { effect: 'none' } });
    expect(noticesFor('autore')).toEqual([expect.objectContaining({ message: expect.stringContaining('signalement') })]);
  });

  it('di livello 1: la biografia è nascosta, non rimossa, e lo staff lo sa subito', async () => {
    await open('level1_content');
    expect(db.tables.biographies[0].status).toBe('suspended_pending_verification');
    expect(db.tables.moderation_reports[0]).toMatchObject({ status: 'unassigned', biography_status_before_decision: 'published' });
    expect(noticesFor('rev')[0].message).toContain('urgente');
    expect(mailsTo('rev@example.com')[0].vars).toMatchObject({ effect: 'hide', biographyTitle: 'Vita' });
    expect(noticesFor('autore')).toEqual([expect.objectContaining({ message: REPORT_NOTICES.authorHidden.fr })]);
    expect(mailsTo('autore@example.com')[0]).toMatchObject({ templateId: 'report_immediate_author', vars: { effect: 'hide' } });
  });

  it('all’autore non arriva mai chi ha segnalato né che cosa ha scritto', async () => {
    for (const type of ['defamation', 'living_person', 'level1_content'] as const) {
      seed();
      send.mockClear();
      await open(type);
      const seen = JSON.stringify([noticesFor('autore'), mailsTo('autore@example.com')]);
      expect(seen).not.toMatch(/Rossi|lettore|defamation/);
      expect(db.tables.moderation_messages.every((m) => m.is_internal === true)).toBe(true);
    }
  });

  it('chi registra una segnalazione arrivata per email non avvisa sé stesso', async () => {
    await open('copyright', { origin: 'email_channel', reporterId: null, reporterEmail: 'x@example.com', reporterName: 'X', senderId: 'rev' });
    expect(noticesFor('rev')).toHaveLength(0);
    expect(noticesFor('capo')).toHaveLength(1);
  });

  it('una scheda che non è pubblica non avvisa l’autore', async () => {
    seed('draft');
    await open('defamation');
    expect(noticesFor('autore')).toHaveLength(0);
    expect(noticesFor('rev')).toHaveLength(1);
  });
});
