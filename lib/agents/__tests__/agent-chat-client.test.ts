import { afterEach, describe, expect, it, vi } from 'vitest';

const body = vi.fn<() => string>();
vi.mock('@/lib/auth-token', () => ({ fetchWithAgentAuth: async () => new Response(body(), { status: 200 }) }));

import { streamAgentChat } from '@/lib/agents/agent-chat-client';

const run = (onEvent = vi.fn()) =>
  streamAgentChat({ agentType: 'echo', message: 'ciao', language: 'it' }, onEvent).then(() => onEvent);
const TOKEN = 'event: token\ndata: {"content":"Ciao"}\n\n';

afterEach(() => void body.mockReset());

describe('risposta di Echo', () => {
  it('con l\'evento finale va a buon fine', async () => {
    body.mockReturnValue(`${TOKEN}event: done\ndata: {"threadId":"t"}\n\n`);
    expect(await run()).toHaveBeenCalledTimes(2);
  });

  it('un errore a metà fallisce con un codice, mai con il testo tecnico', async () => {
    body.mockReturnValue(`${TOKEN}event: error\ndata: {"message":"Upstream 502 Bad Gateway"}\n\n`);
    await expect(run()).rejects.toThrow('reply_failed');
    body.mockReturnValue('event: error\ndata: {"message":"rate_limit_daily"}\n\n');
    await expect(run()).rejects.toThrow('rate_limit_daily');
  });

  it('una risposta tronca non passa per completa', async () => {
    body.mockReturnValue(TOKEN);
    await expect(run()).rejects.toThrow('reply_interrupted');
  });
});
