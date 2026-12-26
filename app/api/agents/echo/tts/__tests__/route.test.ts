import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createFakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

const authenticateAgentRequest = vi.fn();
const withinBurstLimit = vi.fn();
const isEchoTtsConfigured = vi.fn();
const synthesizeVoxtralSpeech = vi.fn();
const recordAiUsage = vi.fn();
let ledger: Record<string, unknown>[] = [];
let ledgerError: { message: string } | null = null;

vi.mock('@/lib/agents/agent-chat-handler', () => ({
  authenticateAgentRequest: (req: unknown) => authenticateAgentRequest(req),
}));

vi.mock('@/lib/agents/thread-service', () => ({
  withinBurstLimit: (key: string, limit: number) => withinBurstLimit(key, limit),
}));

vi.mock('@/lib/echo/voice-config', () => ({
  isEchoTtsConfigured: () => isEchoTtsConfigured(),
  echoTtsModel: () => 'voxtral-test',
}));

vi.mock('@/lib/ai/usage-recorder', () => ({
  recordAiUsage: (r: unknown) => recordAiUsage(r),
}));

vi.mock('@/lib/echo/voxtral-tts', () => ({
  MAX_INPUT_CHARS: 4096,
  synthesizeVoxtralSpeech: (text: string, language: string) =>
    synthesizeVoxtralSpeech(text, language),
}));

vi.mock('@/lib/server/service-client', () => ({
  buildServiceClient: () => createFakeDb({ ai_token_usage: ledger }, { failSelect: () => ledgerError }).client,
}));

const assertAiFeaturesEnabled = vi.fn();

vi.mock('@/lib/server/require-ai-features', () => ({
  assertAiFeaturesEnabled: (...a: unknown[]) => assertAiFeaturesEnabled(...a),
  AI_FEATURES_DISABLED_ERROR: 'ai_features_disabled',
}));

describe('echo/tts route', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    assertAiFeaturesEnabled.mockResolvedValue({ ok: true });
    withinBurstLimit.mockReturnValue(true);
    ledger = [];
    ledgerError = null;
    isEchoTtsConfigured.mockReturnValue(true);
    synthesizeVoxtralSpeech.mockResolvedValue(new ArrayBuffer(8));
  });

  it('POST 403 ai_features_disabled quando le funzioni IA sono spente (prova di rottura)', async () => {
    authenticateAgentRequest.mockResolvedValue({ ok: true, userId: 'user-1', jwt: 'jwt' });
    assertAiFeaturesEnabled.mockResolvedValue({
      ok: false,
      status: 403,
      error: 'ai_features_disabled',
    });
    const { POST } = await import('@/app/api/agents/echo/tts/route');
    const res = await POST(
      new NextRequest('http://localhost/api/agents/echo/tts', {
        method: 'POST',
        headers: { authorization: 'Bearer jwt' },
        body: JSON.stringify({ text: 'Ciao', language: 'it' }),
      })
    );
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: 'ai_features_disabled' });
    expect(synthesizeVoxtralSpeech).not.toHaveBeenCalled();
    expect(assertAiFeaturesEnabled).toHaveBeenCalled();
  });


  it('GET returns public TTS config', async () => {
    isEchoTtsConfigured.mockReturnValue(false);
    const { GET } = await import('@/app/api/agents/echo/tts/route');
    const res = await GET();
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({
      configured: false,
      provider: 'voxtral',
      region: 'eu-mistral',
    });
  });

  it('POST synthesizes speech for authenticated users', async () => {
    authenticateAgentRequest.mockResolvedValue({ ok: true, userId: 'user-1', jwt: 'jwt' });
    const { POST } = await import('@/app/api/agents/echo/tts/route');
    const req = new NextRequest('http://localhost/api/agents/echo/tts', {
      method: 'POST',
      headers: { authorization: 'Bearer jwt' },
      body: JSON.stringify({ text: 'Ciao', language: 'it' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('audio/mpeg');
    expect(synthesizeVoxtralSpeech).toHaveBeenCalledWith('Ciao', 'it');
    // Sintesi su Mistral: si registrano i caratteri inviati, non token.
    expect(recordAiUsage).toHaveBeenCalledWith({
      purpose: 'tts',
      userId: 'user-1',
      model: 'voxtral-test',
      usageUnit: 'characters',
      usageUnits: 4,
      ok: true,
    });
  });

  it('POST registra anche la sintesi fallita, con i caratteri inviati', async () => {
    authenticateAgentRequest.mockResolvedValue({ ok: true, userId: 'user-1', jwt: 'jwt' });
    synthesizeVoxtralSpeech.mockResolvedValue(null);
    const { POST } = await import('@/app/api/agents/echo/tts/route');
    const res = await POST(
      new NextRequest('http://localhost/api/agents/echo/tts', {
        method: 'POST',
        headers: { authorization: 'Bearer jwt' },
        body: JSON.stringify({ text: 'Ciao', language: 'it' }),
      })
    );
    expect(res.status).toBe(502);
    expect(recordAiUsage).toHaveBeenCalledWith(expect.objectContaining({ purpose: 'tts', usageUnits: 4, ok: false }));
  });

  it('POST without auth returns 401', async () => {
    authenticateAgentRequest.mockResolvedValue({ ok: false, status: 401, error: 'Authentication required' });
    const { POST } = await import('@/app/api/agents/echo/tts/route');
    const req = new NextRequest('http://localhost/api/agents/echo/tts', {
      method: 'POST',
      body: JSON.stringify({ text: 'Hello' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it('POST without text returns 400', async () => {
    authenticateAgentRequest.mockResolvedValue({ ok: true, userId: 'user-1', jwt: 'jwt' });
    const { POST } = await import('@/app/api/agents/echo/tts/route');
    const req = new NextRequest('http://localhost/api/agents/echo/tts', {
      method: 'POST',
      headers: { authorization: 'Bearer jwt' },
      body: JSON.stringify({ text: '   ' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  const speak = async (isStaff = false) => {
    authenticateAgentRequest.mockResolvedValue({ ok: true, userId: 'user-1', jwt: 'jwt', isStaff });
    const { POST } = await import('@/app/api/agents/echo/tts/route');
    return POST(
      new NextRequest('http://localhost/api/agents/echo/tts', {
        method: 'POST',
        headers: { authorization: 'Bearer jwt' },
        body: JSON.stringify({ text: 'Ciao', language: 'it' }),
      })
    );
  };
  const spoken = (over: Record<string, unknown> = {}) => ({
    user_id: 'user-1',
    purpose: 'tts',
    ok: true,
    usage_units: 3000,
    created_at: new Date().toISOString(),
    ...over,
  });

  it('una biografia lunga si ascolta per intero: il limite è in caratteri, non in messaggi di Echo', async () => {
    ledger = Array.from({ length: 87 }, () => spoken());
    expect((await speak()).status).toBe(200);
    expect(withinBurstLimit).toHaveBeenCalledWith('tts:user-1', expect.any(Number));
  });

  it('429 oltre il tetto di caratteri delle ultime 24 ore; non contano altri utenti, scopi o giorni', async () => {
    const huge = { usage_units: 300_000 };
    ledger = [
      spoken({ ...huge, user_id: 'altro' }),
      spoken({ ...huge, purpose: 'embedding' }),
      spoken({ ...huge, created_at: new Date(Date.now() - 25 * 3_600_000).toISOString() }),
    ];
    expect((await speak()).status).toBe(200);
    ledger.push(spoken(huge));
    const res = await speak();
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ error: 'tts_limit_reached' });
    expect((await speak(true)).status).toBe(200);
  });

  it('429 con troppe letture in 24 ore, anche brevissime: il totale non si può nascondere dietro le righe', async () => {
    ledger = Array.from({ length: 499 }, () => spoken({ usage_units: 1 }));
    expect((await speak()).status).toBe(200);
    ledger.push(spoken({ usage_units: 1 }));
    expect((await speak()).status).toBe(429);
  });

  it('se il registro non si legge la voce continua', async () => {
    ledgerError = { message: 'boom' };
    expect((await speak()).status).toBe(200);
  });

  it('429 con troppe richieste in un minuto, senza chiamare il fornitore', async () => {
    withinBurstLimit.mockReturnValue(false);
    expect((await speak()).status).toBe(429);
    expect(synthesizeVoxtralSpeech).not.toHaveBeenCalled();
  });
});
