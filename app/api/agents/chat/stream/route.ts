import { NextRequest, NextResponse } from 'next/server';
import {
  authenticateAgentRequest,
  parseAgentChatBody,
  prepareAgentTurn,
  sseEncode,
  type PreparedTurnResult,
} from '@/lib/agents/agent-chat-handler';
import { buildServiceClient } from '@/lib/server/service-client';
import { appendMessage } from '@/lib/agents/thread-service';
import { runStreamingAgentTurn } from '@/lib/agents/run-agent-turn';

export const runtime = 'nodejs';

/** Gli errori escono come codici: il testo nella lingua dell'autore lo mette l'interfaccia. */
export async function POST(req: NextRequest) {
  const auth = await authenticateAgentRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let payload;
  try {
    payload = await parseAgentChatBody(req);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
  if ('error' in payload) {
    return NextResponse.json({ error: payload.error }, { status: 400 });
  }

  let prepared: PreparedTurnResult;
  try {
    prepared = await prepareAgentTurn(auth, payload);
  } catch (err) {
    console.error('[agents/chat/stream] prepareAgentTurn failed:', err);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
  if (!prepared.ok) {
    const { error, message, period, resetsAt, status } = prepared;
    return NextResponse.json({ error, message, period, resetsAt }, { status });
  }

  const turn = prepared;
  const serviceClient = buildServiceClient();
  try {
    await appendMessage(serviceClient, turn.threadId, {
      role: 'user',
      content: turn.userMessage,
      tool_calls: null,
    });
  } catch (err) {
    console.error('[agents/chat/stream] appendMessage failed:', err);
    return NextResponse.json({ error: 'thread_error' }, { status: 500 });
  }

  // Se l'autore chiude la pagina la risposta si completa lo stesso: la ritrova nella conversazione.
  let listening = true;
  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      const send = (event: string, data: unknown) => {
        if (listening) controller.enqueue(encoder.encode(sseEncode(event, data)));
      };

      try {
        send('thread', { threadId: turn.threadId });
        if (turn.kbSources.length) {
          send('kb_sources', { sources: turn.kbSources });
        }
        await runStreamingAgentTurn(turn, serviceClient, send);
      } catch (err) {
        console.error('[agents/chat/stream]', err);
        send('error', { message: 'reply_failed' });
      } finally {
        if (listening) controller.close();
      }
    },
    cancel() {
      listening = false;
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
