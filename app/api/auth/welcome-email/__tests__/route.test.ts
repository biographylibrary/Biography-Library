import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const send = vi.fn();
const update = vi.fn(() => ({ eq: async () => ({ error: null }) }));

vi.mock('@shared/email/send', () => ({ sendTransactionalEmail: (...args: unknown[]) => send(...args) }));
vi.mock('@/lib/server/service-client', () => ({
  buildServiceClient: () => ({
    auth: { admin: { getUserById: async () => ({ data: { user: null } }) } },
    from: () => {
      const chain: Record<string, unknown> = { update };
      chain.select = () => chain;
      chain.eq = () => chain;
      chain.maybeSingle = async () => ({
        data: { id: 'u1', email: 'a@example.com', language: 'it', welcome_email_sent_at: null, account_status: 'waitlist' },
        error: null,
      });
      return chain;
    },
  }),
}));

import { POST } from '../route';

const call = () =>
  POST(
    new NextRequest('https://example.com/api/auth/welcome-email', {
      method: 'POST',
      headers: { authorization: 'Bearer segreto' },
      body: JSON.stringify({ userId: 'u1' }),
    })
  );

beforeEach(() => {
  vi.stubEnv('CRON_SECRET', 'segreto');
  send.mockReset();
  update.mockClear();
});

describe('POST /api/auth/welcome-email', () => {
  it('segna l’email solo se è partita davvero', async () => {
    send.mockResolvedValueOnce({ sent: false, skipped: true });
    await call();
    expect(update).not.toHaveBeenCalled();

    send.mockResolvedValueOnce({ sent: true });
    await call();
    expect(update).toHaveBeenCalledTimes(1);
  });
});
