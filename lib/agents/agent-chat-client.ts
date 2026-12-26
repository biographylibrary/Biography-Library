import type { AgentType } from './models';
import { fetchWithAgentAuth } from '@/lib/auth-token';
import { aiErrorCode } from '@/lib/ai-constants';

export type AgentStreamEvent =
  | { event: 'thread'; data: { threadId: string } }
  | { event: 'token'; data: { content: string } }
  | { event: 'tool_result'; data: { tool: string; sectionKey?: string; draftText?: string; replaceText?: string; replaceAll?: boolean; insertBefore?: string; insertAfter?: string; preview?: boolean; wordCount?: number; assistantMessageId?: string } }
  | { event: 'kb_sources'; data: { sources: string[] } }
  | { event: 'done'; data: { threadId: string } }
  | { event: 'error'; data: { message: string } };

/**
 * Lancia un errore anche quando la risposta si interrompe a metà: senza l'evento finale `done`
 * una frase tronca sembrerebbe completa, e il messaggio dettato andrebbe perso.
 */
export async function streamAgentChat(
  params: {
    agentType: AgentType;
    message: string;
    biographyId: string;
    language: string;
  },
  onEvent: (ev: AgentStreamEvent) => void
): Promise<void> {
  const res = await fetchWithAgentAuth('/api/agents/chat/stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    throw new Error(aiErrorCode(await res.json().catch(() => null)));
  }

  if (!res.body) throw new Error('No response body');

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let finished = false;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split('\n\n');
    buffer = parts.pop() ?? '';

    for (const part of parts) {
      if (!part.trim()) continue;
      let eventName = 'message';
      let dataStr = '';
      for (const line of part.split('\n')) {
        if (line.startsWith('event:')) eventName = line.slice(6).trim();
        if (line.startsWith('data:')) dataStr = line.slice(5).trim();
      }
      if (!dataStr) continue;
      let ev: AgentStreamEvent;
      try {
        ev = { event: eventName, data: JSON.parse(dataStr) } as AgentStreamEvent;
      } catch {
        continue;
      }
      if (ev.event === 'error') {
        throw new Error(aiErrorCode({ error: ev.data.message }));
      }
      if (ev.event === 'done') finished = true;
      onEvent(ev);
    }
  }
  if (!finished) throw new Error('reply_interrupted');
}
