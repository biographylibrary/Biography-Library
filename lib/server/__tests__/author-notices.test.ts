import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb } from './helpers/fake-supabase';

const send = vi.fn();
vi.mock('@shared/email/send', () => ({ sendTransactionalEmail: (...a: unknown[]) => send(...a) }));

import { notifyAuthorPublicationEmail } from '@/lib/server/email/publication-helpers';
import { AUTHOR_NOTICES } from '@/lib/server/moderation-notices';

const DAY_MS = 86_400_000;
const removed = async (report?: { decision: string; daysAgo: number; appeal_status?: string }) => {
  const db = createFakeDb({
    profiles: [{ id: 'autore', language: 'fr', email: 'autore@example.com' }],
    biographies: [{ id: 'b1', user_id: 'autore', title: 'Vita' }],
    moderation_reports: report
      ? [{
          id: 'r1', biography_id: 'b1', decision: report.decision, appeal_status: report.appeal_status ?? null,
          decided_at: new Date(Date.now() - report.daysAgo * DAY_MS).toISOString(),
        }]
      : [],
    user_notifications: [],
  });
  await notifyAuthorPublicationEmail({
    client: db.client, authorId: 'autore', biographyId: 'b1',
    templateId: 'publication_removed', notificationMessage: AUTHOR_NOTICES.removed.text,
  });
  return { notice: db.tables.user_notifications[0], canAppeal: send.mock.calls[0][0].vars.canAppeal };
};

beforeEach(() => {
  send.mockReset();
  send.mockResolvedValue({ sent: true });
});

describe('avviso di rimozione', () => {
  it('è breve, nella lingua dell’autore, e porta alla biografia', async () => {
    expect((await removed()).notice).toMatchObject({ message: AUTHOR_NOTICES.removed.text.fr, link: '/biography/b1/edit' });
  });

  it('parla del ricorso solo se una persona ha rifiutato e il termine è aperto', async () => {
    expect((await removed({ decision: 'removed', daysAgo: 0 })).canAppeal).toBe('yes');
  });

  it.each([
    ['rimozione automatica', undefined],
    ['rimozione automatica dopo un’approvazione recente', { decision: 'publish', daysAgo: 2 }],
    ['termine passato', { decision: 'removed', daysAgo: 15 }],
    ['ricorso già presentato', { decision: 'removed', daysAgo: 1, appeal_status: 'pending' }],
  ])('non lo promette: %s', async (_case, report) => {
    expect((await removed(report)).canAppeal).toBeUndefined();
  });
});
