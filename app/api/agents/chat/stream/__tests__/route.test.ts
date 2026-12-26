import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const prepareAgentTurn = vi.fn();
const appendMessage = vi.fn();
const runStreamingAgentTurn = vi.fn();

vi.mock('@/lib/agents/agent-chat-handler', () => ({
  authenticateAgentRequest: async () => ({ ok: true, userId: 'u', jwt: 'jwt', isStaff: false }),
  parseAgentChatBody: async (req: NextRequest) => req.json(),
  prepareAgentTurn: (...a: unknown[]) => prepareAgentTurn(...a),
  sseEncode: (event: string, data: unknown) => `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`,
}));
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => ({}) }));
vi.mock('@/lib/agents/thread-service', () => ({ appendMessage: (...a: unknown[]) => appendMessage(...a) }));
vi.mock('@/lib/agents/run-agent-turn', () => ({
  runStreamingAgentTurn: (...a: unknown[]) => runStreamingAgentTurn(...a),
}));

import { POST } from '@/app/api/agents/chat/stream/route';

type Send = (event: string, data: unknown) => void;
const call = () =>
  POST(new NextRequest('http://localhost/api/agents/chat/stream', { method: 'POST', body: '{"message":"ciao"}' }));

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  prepareAgentTurn.mockResolvedValue({ ok: true, threadId: 't', userMessage: 'ciao', kbSources: [] });
});

describe('risposta di Echo in streaming', () => {
  it('un guasto esce come codice, mai con il testo tecnico', async () => {
    runStreamingAgentTurn.mockRejectedValue(new Error('Infomaniak HTTP 502 secret detail'));
    const text = await (await call()).text();
    expect(text).toContain('event: error\ndata: {"message":"reply_failed"}');
    expect(text).not.toContain('502');

    prepareAgentTurn.mockRejectedValue(new Error('relation missing'));
    const res = await call();
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: 'server_error' });
  });

  it('se l\'autore chiude la pagina la risposta si completa e nessun errore resta sospeso', async () => {
    let resume = () => {};
    const waiting = new Promise<void>((resolve) => (resume = resolve));
    let completed: unknown = null;
    runStreamingAgentTurn.mockImplementation(async (_turn: unknown, _client: unknown, send: Send) => {
      send('token', { content: 'Ciao' });
      await waiting;
      try {
        send('token', { content: ' ancora' });
        completed = 'ok';
      } catch (err) {
        completed = err;
      }
    });
    const res = await call();
    const reader = res.body!.getReader();
    await reader.read();
    await reader.cancel();
    resume();
    await vi.waitFor(() => expect(completed).toBe('ok'));
  });
});
