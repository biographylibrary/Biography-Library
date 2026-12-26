import { NextRequest } from 'next/server';
import { getBearerJwt, buildUserClient } from '@/lib/server/admin-api-auth';
import { buildServiceClient } from '@/lib/server/service-client';
import { checkAuthorTokenCap, tokenCapResponseBody } from '@/lib/ai/token-caps';
import { assertAiFeaturesEnabled } from '@/lib/server/require-ai-features';
import { isPlatformStaffRole } from '@/lib/server/staff-roles';
import type { AgentType } from '@/lib/agents/models';
import {
  checkAgentRateLimit,
  getOrCreateThread,
  verifyBiographyOwnership,
} from '@/lib/agents/thread-service';
import type { PreparedAgentTurn } from '@/lib/agents/run-agent-turn';
import { buildEchoSystemPrompt } from '@/lib/agents/prompts/echo';
import { ECHO_TOOL_DEFINITIONS } from '@/lib/agents/tools/echo-tools';
import { buildKbQuery } from '@/lib/agents/rag/kb-ranking';
import { ensureHelpKbIndexed, retrieveKbContext } from '@/lib/agents/rag/kb-rag';
import { buildAgentContext } from '@/lib/agents/thread-memory';
import { buildMemorialNarrativeBlock, isMemorialNarrative } from '@/lib/biography-narrative-context';

export type AgentChatRequest = {
  agentType: AgentType;
  message: string;
  biographyId: string;
  language?: string;
};

export type AuthResult =
  | { ok: false; status: number; error: string }
  | { ok: true; userId: string; jwt: string; isStaff: boolean };

export type PreparedTurnResult =
  | {
      ok: false;
      status: number;
      error: string;
      message?: string;
      period?: string;
      resetsAt?: string;
      limit?: number;
      used?: number;
    }
  | (PreparedAgentTurn & { ok: true; kbSources: string[] });

/**
 * Chi chiama le rotte di Echo. L'account deve essere attivo: chi è sospeso o in lista d'attesa ha
 * ancora una sessione valida, ma non usa l'IA. Lo staff è esente, come per la grammatica.
 */
export async function authenticateAgentRequest(req: NextRequest): Promise<AuthResult> {
  const jwt = getBearerJwt(req);
  if (!jwt) return { ok: false, status: 401, error: 'Authentication required' };

  const userClient = buildUserClient(jwt);
  const {
    data: { user },
    error,
  } = await userClient.auth.getUser();
  if (error || !user) return { ok: false, status: 401, error: 'Authentication required' };

  const { data: profile } = await buildServiceClient()
    .from('profiles')
    .select('role, account_status')
    .eq('id', user.id)
    .maybeSingle();
  const { role, account_status } = (profile ?? {}) as { role?: string; account_status?: string };
  const isStaff = isPlatformStaffRole(role);
  if (!isStaff && account_status !== 'active') {
    return { ok: false, status: 403, error: 'account_not_active' };
  }

  return { ok: true, userId: user.id, jwt, isStaff };
}

/** L'app già aperta nei browser manda anche altri campi (pagina, sezione, conversazione): si ignorano. */
export async function parseAgentChatBody(req: NextRequest): Promise<AgentChatRequest | { error: string }> {
  const body = await req.json();
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (body?.agentType !== 'echo') return { error: 'Invalid agentType' };
  if (!message) return { error: 'message is required' };
  if (typeof body.biographyId !== 'string' || !body.biographyId) return { error: 'biographyId is required' };
  return {
    agentType: 'echo',
    message,
    biographyId: body.biographyId,
    language: typeof body.language === 'string' ? body.language : 'en',
  };
}

export async function prepareAgentTurn(
  { userId, isStaff }: { userId: string; isStaff: boolean },
  payload: AgentChatRequest
): Promise<PreparedTurnResult> {
  const serviceClient = buildServiceClient();
  const locale = (payload.language ?? 'en').slice(0, 2);
  const { agentType, message, biographyId } = payload;

  const aiGate = await assertAiFeaturesEnabled(serviceClient, userId);
  if (!aiGate.ok) {
    return { ok: false, status: aiGate.status, error: aiGate.error };
  }

  const rate = await checkAgentRateLimit(serviceClient, userId, { skip: isStaff });
  if (!rate.allowed) {
    return {
      ok: false,
      status: 429,
      error: rate.reason === 'burst' ? 'rate_limit_burst' : 'rate_limit_daily',
    };
  }

  const cap = await checkAuthorTokenCap(serviceClient, userId, { isStaff });
  if (!cap.allowed) {
    const body = tokenCapResponseBody(cap, payload.language);
    return { ok: false, status: 429, ...body };
  }

  const biography = await verifyBiographyOwnership(serviceClient, biographyId, userId);
  if (!biography.ok) {
    return { ok: false, status: 403, error: 'Forbidden' };
  }
  if (biography.isEdition) {
    return { ok: false, status: 403, error: 'echo_not_available_for_edition' };
  }
  const { narrative } = biography;

  const thread = await getOrCreateThread(serviceClient, { userId, agentType, biographyId, locale });

  const { history, memoryBlock } = await buildAgentContext(serviceClient, thread);

  let kbContext = '';
  let kbSources: string[] = [];
  try {
    await ensureHelpKbIndexed(serviceClient, locale, userId);
    const kb = await retrieveKbContext(serviceClient, buildKbQuery(message, history), locale, undefined, userId);
    kbContext = kb.context;
    kbSources = kb.sources;
  } catch (err) {
    console.warn('[agents] kb retrieve failed:', err);
  }

  let systemPrompt = buildEchoSystemPrompt(locale, { publicationStatus: biography.status, narrative });
  if (narrative && isMemorialNarrative(narrative)) {
    systemPrompt += buildMemorialNarrativeBlock(narrative, locale);
  }
  systemPrompt += memoryBlock;
  if (kbContext) {
    systemPrompt += `\n\nKnowledge base excerpts:\n${kbContext}`;
  }

  return {
    ok: true,
    threadId: thread.id,
    history,
    userMessage: message,
    locale,
    systemPrompt,
    role: 'coach',
    tools: ECHO_TOOL_DEFINITIONS,
    biographyId,
    userId,
    kbSources,
  };
}

export function sseEncode(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}
