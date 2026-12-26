import { afterEach, describe, expect, it, vi } from 'vitest';

const body = vi.fn<() => string>();
let status = 200;
vi.mock('@/lib/auth-token', () => ({ fetchWithAgentAuth: async () => new Response(body(), { status }) }));

import { streamAgentChat } from '@/lib/agents/agent-chat-client';

const run = (onEvent = vi.fn()) =>
  streamAgentChat({ agentType: 'echo', message: 'ciao', biographyId: 'b', language: 'it' }, onEvent).then(() => onEvent);
const TOKEN = 'event: token\ndata: {"content":"Ciao"}\n\n';

afterEach(() => {
  body.mockReset();
  status = 200;
});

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

  it('un rifiuto del server arriva come codice; il testo solo quando è già nella lingua dell\'autore', async () => {
    status = 403;
    body.mockReturnValue('{"error":"account_not_active"}');
    await expect(run()).rejects.toThrow('account_not_active');
    status = 429;
    body.mockReturnValue('{"error":"rate_limit_burst","message":"Too many requests. Please wait a minute."}');
    await expect(run()).rejects.toThrow('rate_limit_burst');
    body.mockReturnValue('{"error":"token_cap_exceeded","message":"Hai raggiunto il limite di oggi."}');
    await expect(run()).rejects.toThrow('Hai raggiunto il limite di oggi.');
    status = 502;
    body.mockReturnValue('<html>Bad Gateway</html>');
    await expect(run()).rejects.toThrow('reply_failed');
  });
});
