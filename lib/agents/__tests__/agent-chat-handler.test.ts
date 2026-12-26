import { beforeEach, describe, expect, it, vi } from 'vitest';

const checkAgentRateLimit = vi.fn();
const verifyBiographyOwnership = vi.fn();
const getOrCreateThread = vi.fn();
const buildAgentContext = vi.fn();
const ensureHelpKbIndexed = vi.fn();
const retrieveKbContext = vi.fn();

const getUser = vi.fn();
let profile: Record<string, unknown> | null = null;

vi.mock('@/lib/server/service-client', () => ({
  buildServiceClient: () => createFakeDb({ profiles: profile ? [{ id: 'user-1', ...profile }] : [] }).client,
}));

vi.mock('@/lib/server/admin-api-auth', () => ({
  getBearerJwt: () => 'jwt',
  buildUserClient: () => ({ auth: { getUser: () => getUser() } }),
}));

vi.mock('@/lib/agents/thread-service', () => ({
  checkAgentRateLimit: (...args: unknown[]) => checkAgentRateLimit(...args),
  verifyBiographyOwnership: (...args: unknown[]) => verifyBiographyOwnership(...args),
  getOrCreateThread: (...args: unknown[]) => getOrCreateThread(...args),
}));

vi.mock('@/lib/agents/thread-memory', () => ({
  buildAgentContext: (...args: unknown[]) => buildAgentContext(...args),
}));

vi.mock('@/lib/agents/rag/kb-rag', () => ({
  ensureHelpKbIndexed: (...args: unknown[]) => ensureHelpKbIndexed(...args),
  retrieveKbContext: (...args: unknown[]) => retrieveKbContext(...args),
}));

vi.mock('@/lib/agents/tools/echo-tools', () => ({
  ECHO_TOOL_DEFINITIONS: [],
  executeEchoTool: vi.fn(),
}));

const assertAiFeaturesEnabled = vi.fn();

vi.mock('@/lib/server/require-ai-features', () => ({
  assertAiFeaturesEnabled: (...args: unknown[]) => assertAiFeaturesEnabled(...args),
  AI_FEATURES_DISABLED_ERROR: 'ai_features_disabled',
}));

import { NextRequest } from 'next/server';
import { createFakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';
import {
  authenticateAgentRequest,
  parseAgentChatBody,
  prepareAgentTurn,
} from '@/lib/agents/agent-chat-handler';

const AUTHOR = { userId: 'user-1', isStaff: false };

describe('chi può usare Echo', () => {
  const authenticate = () => authenticateAgentRequest(new NextRequest('http://localhost/api/agents/chat/stream'));
  beforeEach(() => getUser.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null }));

  it.each(['suspended', 'waitlist'])('un account %s ha una sessione valida ma riceve 403', async (account_status) => {
    profile = { role: 'user', account_status };
    expect(await authenticate()).toEqual({ ok: false, status: 403, error: 'account_not_active' });
  });

  it('un account attivo passa, lo staff passa sempre ed è segnato come tale', async () => {
    profile = { role: 'user', account_status: 'active' };
    expect(await authenticate()).toMatchObject({ ok: true, isStaff: false });
    profile = { role: 'admin', account_status: 'waitlist' };
    expect(await authenticate()).toMatchObject({ ok: true, isStaff: true });
  });

  it('senza profilo non si passa', async () => {
    profile = null;
    expect(await authenticate()).toMatchObject({ ok: false, status: 403 });
  });
});

describe('parseAgentChatBody', () => {
  const parse = (body: unknown) =>
    parseAgentChatBody(new NextRequest('http://localhost', { method: 'POST', body: JSON.stringify(body) }));

  it('accetta la richiesta dell\'app già aperta, con i campi che non servono più', async () => {
    expect(
      await parse({
        agentType: 'echo',
        message: ' Ciao ',
        biographyId: 'bio-1',
        language: 'it',
        activeSection: 'freeflow',
        threadId: 't-1',
        echoPage: 'editor_freeflow',
        onboardingIncomplete: false,
      })
    ).toEqual({ agentType: 'echo', message: 'Ciao', biographyId: 'bio-1', language: 'it' });
  });

  it('rifiuta un messaggio vuoto o senza biografia', async () => {
    expect(await parse({ agentType: 'echo', message: '  ', biographyId: 'b' })).toHaveProperty('error');
    expect(await parse({ agentType: 'echo', message: 'Ciao' })).toHaveProperty('error');
  });
});

describe('prepareAgentTurn memorial context', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    assertAiFeaturesEnabled.mockResolvedValue({ ok: true });
    checkAgentRateLimit.mockResolvedValue({ allowed: true });
    getOrCreateThread.mockResolvedValue({ id: 'thread-1' });
    buildAgentContext.mockResolvedValue({ history: [], memoryBlock: '' });
    ensureHelpKbIndexed.mockResolvedValue(undefined);
    retrieveKbContext.mockResolvedValue({ context: '', sources: [] });
  });

  it('Echo: 403 ai_features_disabled quando le funzioni IA sono spente (prova di rottura)', async () => {
    assertAiFeaturesEnabled.mockResolvedValue({
      ok: false,
      status: 403,
      error: 'ai_features_disabled',
    });
    const result = await prepareAgentTurn(AUTHOR, {
      agentType: 'echo',
      message: 'Help',
      biographyId: 'bio-1',
      language: 'en',
    });
    expect(result).toEqual({
      ok: false,
      status: 403,
      error: 'ai_features_disabled',
    });
    expect(getOrCreateThread).not.toHaveBeenCalled();
    // Se qualcuno toglie il gate, questo deve diventare rosso: senza chiamare il gate
    // il turno proseguirebbe e getOrCreateThread verrebbe invocato.
    expect(assertAiFeaturesEnabled).toHaveBeenCalled();
  });


  it('injects memorial block and subject name into Echo system prompt', async () => {
    verifyBiographyOwnership.mockResolvedValue({
      ok: true,
      status: 'draft',
      narrative: {
        biographyType: 'memorial',
        subjectName: 'Francesco',
        writerName: 'Maria',
      },
    });

    const result = await prepareAgentTurn(AUTHOR, {
      agentType: 'echo',
      message: 'Help me with childhood',
      biographyId: 'bio-1',
      language: 'it',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.systemPrompt).toContain('Francesco');
    expect(result.systemPrompt).toContain('BIOGRAFIA MEMORIAL');
    expect(result.role).toBe('coach');
  });

  it('edizione: 403 echo_not_available_for_edition senza thread né indice', async () => {
    verifyBiographyOwnership.mockResolvedValue({
      ok: true,
      isEdition: true,
      status: 'draft',
    });

    const result = await prepareAgentTurn(AUTHOR, {
      agentType: 'echo',
      message: 'Aiutami',
      biographyId: 'edition-1',
      language: 'it',
    });

    expect(result).toEqual({
      ok: false,
      status: 403,
      error: 'echo_not_available_for_edition',
    });
    expect(getOrCreateThread).not.toHaveBeenCalled();
  });
});
