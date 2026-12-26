import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const getAuthenticatedUser = vi.fn();
const chat = vi.fn();
const isOverMinuteLimit = vi.fn();
const recordMinuteHit = vi.fn();
const checkAndIncrementUsage = vi.fn();
const releaseUsage = vi.fn();
const checkAuthorTokenCap = vi.fn();

const tables: Record<string, Record<string, unknown> | null> = {};

vi.mock('@/lib/server/onboarding-api-auth', () => ({
  getAuthenticatedUser: (req: unknown) => getAuthenticatedUser(req),
}));

vi.mock('@/lib/server/service-client', () => ({
  buildServiceClient: () => ({
    from: (table: string) => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: tables[table] ?? null, error: null }) }),
      }),
    }),
  }),
}));

vi.mock('@/lib/server/biography-view-access', () => ({
  resolveBiographyId: async (_c: unknown, id: string) => id,
}));

vi.mock('@/lib/agents/infomaniak-client', () => ({
  chat: (opts: unknown) => chat(opts),
}));

vi.mock('@/lib/ai/grammar-limits', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/ai/grammar-limits')>();
  return {
    ...actual,
    isOverMinuteLimit: (...a: unknown[]) => isOverMinuteLimit(...a),
    recordMinuteHit: (...a: unknown[]) => recordMinuteHit(...a),
    checkAndIncrementUsage: (...a: unknown[]) => checkAndIncrementUsage(...a),
    releaseUsage: (...a: unknown[]) => releaseUsage(...a),
  };
});

vi.mock('@/lib/ai/token-caps', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/ai/token-caps')>();
  return { ...actual, checkAuthorTokenCap: (...a: unknown[]) => checkAuthorTokenCap(...a) };
});

const assertAiFeaturesEnabled = vi.fn();

vi.mock('@/lib/server/require-ai-features', () => ({
  assertAiFeaturesEnabled: (...a: unknown[]) => assertAiFeaturesEnabled(...a),
  AI_FEATURES_DISABLED_ERROR: 'ai_features_disabled',
}));

import { POST } from '@/app/api/biography/[id]/grammar/route';
import { GRAMMAR_MAX_CHARS } from '@/lib/ai/grammar';

const BIO_ID = 'bio-1';

function request(body: unknown) {
  return new NextRequest(`http://localhost/api/biography/${BIO_ID}/grammar`, {
    method: 'POST',
    headers: { authorization: 'Bearer jwt', 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

const call = (body: unknown) => POST(request(body), { params: Promise.resolve({ id: BIO_ID }) });

const validBody = { content: '<p>Ciao a tutti, questo è il mio testo.</p>', sectionTitle: 'Infanzia', language: 'it' };

beforeEach(() => {
  vi.clearAllMocks();
  getAuthenticatedUser.mockResolvedValue({ user: { id: 'owner-1' } });
  assertAiFeaturesEnabled.mockResolvedValue({ ok: true });
  tables.profiles = { role: 'user', account_status: 'active' };
  tables.biographies = { user_id: 'owner-1', is_frozen: false, translation_of: null };
  isOverMinuteLimit.mockResolvedValue(false);
  checkAuthorTokenCap.mockResolvedValue({ allowed: true });
  checkAndIncrementUsage.mockResolvedValue({ allowed: true });
  releaseUsage.mockResolvedValue(undefined);
  chat.mockResolvedValue({
    content: JSON.stringify([
      { id: '1', original: 'questo è', suggestion: 'questo e', explanation: 'x' },
      { id: '2', original: 'uguale', suggestion: 'uguale  ', explanation: 'identico: da scartare' },
    ]),
    modelUsed: 'swiss-ai/Apertus-v1.5-70B',
  });
});

describe('POST /api/biography/[id]/grammar: preferenza IA', () => {
  it('403 ai_features_disabled quando il flag è falso (prova di rottura)', async () => {
    assertAiFeaturesEnabled.mockResolvedValue({
      ok: false,
      status: 403,
      error: 'ai_features_disabled',
    });
    const res = await call(validBody);
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: 'ai_features_disabled' });
    expect(chat).not.toHaveBeenCalled();
    expect(assertAiFeaturesEnabled).toHaveBeenCalled();
  });
});

describe('POST /api/biography/[id]/grammar: edizioni', () => {
  it('proprietario su edizione: 403 grammar_not_available_for_edition senza uso né modello', async () => {
    tables.biographies = {
      user_id: 'owner-1',
      is_frozen: false,
      translation_of: 'orig-1',
    };
    const res = await call(validBody);
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: 'grammar_not_available_for_edition' });
    expect(chat).not.toHaveBeenCalled();
    expect(checkAndIncrementUsage).not.toHaveBeenCalled();
    expect(recordMinuteHit).not.toHaveBeenCalled();
  });

  it('staff su edizione altrui: stesso 403, senza modello né conteggio', async () => {
    tables.profiles = { role: 'reviewer', account_status: 'active' };
    tables.biographies = {
      user_id: 'someone-else',
      is_frozen: false,
      translation_of: 'orig-1',
    };
    const res = await call(validBody);
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: 'grammar_not_available_for_edition' });
    expect(chat).not.toHaveBeenCalled();
    expect(checkAndIncrementUsage).not.toHaveBeenCalled();
  });

  it('originale invariato: procede come prima', async () => {
    const res = await call(validBody);
    expect(res.status).toBe(200);
    expect(chat).toHaveBeenCalled();
  });
});

describe('POST /api/biography/[id]/grammar: chi può entrare', () => {
  it('rifiuta chi non è autenticato', async () => {
    getAuthenticatedUser.mockResolvedValue({ error: 'Authentication required', status: 401 });
    const res = await call(validBody);
    expect(res.status).toBe(401);
    expect(chat).not.toHaveBeenCalled();
  });

  it('rifiuta chi non è proprietario della biografia', async () => {
    tables.biographies = { user_id: 'someone-else', is_frozen: false };
    const res = await call(validBody);
    expect(res.status).toBe(403);
    expect(chat).not.toHaveBeenCalled();
  });

  it('rifiuta un account ancora in lista d\'attesa', async () => {
    tables.profiles = { role: 'user', account_status: 'waitlist' };
    const res = await call(validBody);
    expect(res.status).toBe(403);
    expect((await res.json()).error).toBe('account_not_active');
    expect(chat).not.toHaveBeenCalled();
  });

  it('rifiuta una biografia congelata', async () => {
    tables.biographies = { user_id: 'owner-1', is_frozen: true };
    const res = await call(validBody);
    expect(res.status).toBe(403);
    expect((await res.json()).error).toBe('biography_frozen');
  });

  it('lo staff entra anche su una biografia altrui, con le stesse regole della policy RLS', async () => {
    tables.profiles = { role: 'reviewer', account_status: 'active' };
    tables.biographies = { user_id: 'someone-else', is_frozen: true };
    const res = await call(validBody);
    expect(res.status).toBe(200);
  });

  it('404 se la biografia non esiste', async () => {
    tables.biographies = null;
    const res = await call(validBody);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/biography/[id]/grammar: lunghezza del testo', () => {
  it.each([
    ['it', 'più breve'],
    ['en', 'shorter part'],
    ['fr', 'plus courte'],
    ['de', 'kürzeren'],
  ])('oltre il tetto risponde 413 nella lingua %s senza chiamare il modello', async (lang, fragment) => {
    const res = await call({
      content: 'a'.repeat(GRAMMAR_MAX_CHARS + 1),
      sectionTitle: 'Infanzia',
      language: lang,
    });
    expect(res.status).toBe(413);
    const body = await res.json();
    expect(body.error).toBe('text_too_long');
    expect(body.message).toContain(fragment);
    expect(body.maxChars).toBe(GRAMMAR_MAX_CHARS);
    expect(chat).not.toHaveBeenCalled();
    expect(checkAndIncrementUsage).not.toHaveBeenCalled();
  });

  it('il tetto si misura dopo aver tolto l\'HTML: il markup non conta', async () => {
    const res = await call({
      content: `<p>${'a'.repeat(GRAMMAR_MAX_CHARS)}</p>`.replace(/<p>/, '<p class="x">'),
      sectionTitle: 'Infanzia',
    });
    expect(res.status).toBe(200);
  });

  it('un testo esattamente al tetto passa intero, senza troncamento silenzioso', async () => {
    const res = await call({ content: 'b'.repeat(GRAMMAR_MAX_CHARS), sectionTitle: 'Infanzia' });
    expect(res.status).toBe(200);
    const sent = chat.mock.calls[0][0].messages[1].content as string;
    expect(sent).toContain('b'.repeat(GRAMMAR_MAX_CHARS));
  });

  it('senza testo o titolo risponde 400', async () => {
    expect((await call({ content: '', sectionTitle: 'x' })).status).toBe(400);
    expect((await call({ content: 'x', sectionTitle: '' })).status).toBe(400);
  });
});

describe('POST /api/biography/[id]/grammar: lingua', () => {
  it('422 language_not_supported se la lingua del testo non è tra le quattro', async () => {
    const res = await call({ ...validBody, language: 'pt-BR' });
    expect(res.status).toBe(422);
    expect(await res.json()).toMatchObject({ error: 'language_not_supported' });
    expect(chat).not.toHaveBeenCalled();
  });

  it('accetta un tag con regione delle quattro lingue e usa uiLanguage per i messaggi', async () => {
    checkAuthorTokenCap.mockResolvedValue({
      allowed: false,
      period: 'week',
      limit: 1000,
      used: 1200,
      resetsAt: '2026-10-04T22:00:00.000Z',
    });
    const res = await call({
      ...validBody,
      language: 'de-CH',
      uiLanguage: 'it',
    });
    expect(res.status).toBe(429);
    const body = await res.json();
    expect(body.message).toContain('questa settimana');
    expect(chat).not.toHaveBeenCalled();
  });

  it('senza language resta il predefinito en e la chiamata procede', async () => {
    const { language: _omit, ...rest } = validBody;
    const res = await call(rest);
    expect(res.status).toBe(200);
    expect(chat).toHaveBeenCalled();
  });
});

describe('POST /api/biography/[id]/grammar: modelli, parametri, limiti', () => {
  it('chiama Apertus per primo, poi Gemma e Mistral, con i parametri di sempre e scopo grammar', async () => {
    const res = await call(validBody);
    expect(res.status).toBe(200);
    const opts = chat.mock.calls[0][0];
    expect(opts.models).toEqual([
      'swiss-ai/Apertus-v1.5-70B',
      'google/gemma-4-31B-it',
      'mistralai/Mistral-Small-4-119B-2603',
    ]);
    expect(opts).toMatchObject({
      max_tokens: 2048,
      temperature: 0.2,
      timeoutMs: 45_000,
      retry: { attempts: 3, baseDelayMs: 500 },
      stopOnClientError: true,
      usage: { purpose: 'grammar', userId: 'owner-1', biographyId: BIO_ID },
    });
  });

  it('scarta i suggerimenti identici al testo originale e restituisce il modello usato', async () => {
    const body = await (await call(validBody)).json();
    expect(body.action).toBe('grammar');
    expect(body.model_used).toBe('swiss-ai/Apertus-v1.5-70B');
    expect(body.data).toHaveLength(1);
    expect(body.data[0].original).toBe('questo è');
  });

  it('applica il limite di frequenza al minuto (5) prima di spendere token', async () => {
    isOverMinuteLimit.mockResolvedValue(true);
    const res = await call(validBody);
    expect(res.status).toBe(429);
    expect(await res.json()).toMatchObject({ error: 'rate_limit_burst' });
    expect(chat).not.toHaveBeenCalled();
    expect(checkAndIncrementUsage).not.toHaveBeenCalled();
  });

  it('applica i limiti giornaliero (40) e settimanale (200) con lo stesso formato di risposta', async () => {
    checkAndIncrementUsage.mockResolvedValue({ allowed: false, limitType: 'daily', resetAt: '2026-10-01T00:00:00.000Z' });
    const res = await call(validBody);
    expect(res.status).toBe(429);
    expect(await res.json()).toMatchObject({
      limitType: 'daily',
      resetAt: '2026-10-01T00:00:00.000Z',
      dailyLimit: 40,
      weeklyLimit: 200,
    });
    expect(chat).not.toHaveBeenCalled();
  });

  it('quando il tetto in token è superato risponde 429 con messaggio e data di riapertura nella lingua dell\'autore', async () => {
    checkAuthorTokenCap.mockResolvedValue({
      allowed: false,
      period: 'week',
      limit: 1000,
      used: 1200,
      resetsAt: '2026-10-04T22:00:00.000Z',
    });
    const res = await call({ ...validBody, language: 'it' });
    expect(res.status).toBe(429);
    const body = await res.json();
    expect(body.error).toBe('token_cap_exceeded');
    expect(body.period).toBe('week');
    expect(body.message).toContain('questa settimana');
    expect(body.message).toContain('2026');
    expect(chat).not.toHaveBeenCalled();
    expect(checkAndIncrementUsage).not.toHaveBeenCalled();
  });

  it('lo staff salta i limiti ma la chiamata viene registrata con scopo grammar', async () => {
    tables.profiles = { role: 'admin', account_status: 'active' };
    isOverMinuteLimit.mockResolvedValue(true);
    checkAndIncrementUsage.mockResolvedValue({ allowed: false, limitType: 'daily', resetAt: 'x' });
    const res = await call(validBody);
    expect(res.status).toBe(200);
    expect(chat.mock.calls[0][0].usage.purpose).toBe('grammar');
  });

  it('se tutti i modelli falliscono risponde 502 senza dettagli interni', async () => {
    chat.mockRejectedValue(new Error('AI HTTP 500: secret details'));
    const res = await call(validBody);
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: 'ai_failed' });
  });

  it('senza chiave del fornitore lo dice con un codice suo e restituisce l\'uso', async () => {
    chat.mockRejectedValue(new Error('INFOMANIAK_AI_TOKEN is not set'));
    const res = await call(validBody);
    expect(await res.json()).toEqual({ error: 'ai_not_configured' });
    expect(releaseUsage).toHaveBeenCalledTimes(1);
  });

  it('risposta del modello non valida: 502', async () => {
    chat.mockResolvedValue({ content: 'non è json', modelUsed: 'm' });
    const res = await call(validBody);
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: 'ai_invalid_response' });
  });
});

describe('POST /api/biography/[id]/grammar: risposte difficili e proposte fuori tema', () => {
  const body = {
    content: '<p>Ho conosciuto mia moglie ad una festa di paese. Ci siamo sposati due anni dopo perchè eravamo felici.</p>',
    sectionTitle: 'Infanzia',
    language: 'it',
  };
  const ok = JSON.stringify([{ id: '1', original: 'ad una festa', suggestion: 'a una festa', explanation: 'x' }]);

  it('una risposta illeggibile si ripete una volta e poi riesce', async () => {
    chat
      .mockResolvedValueOnce({ content: 'Ecco le correzioni, spero ti vadano bene.', modelUsed: 'm' })
      .mockResolvedValueOnce({ content: ok, modelUsed: 'm' });
    const res = await call(body);
    expect(res.status).toBe(200);
    expect(chat).toHaveBeenCalledTimes(2);
    expect((await res.json()).data).toHaveLength(1);
    expect(releaseUsage).not.toHaveBeenCalled();
  });

  it('un apostrofo scritto \\\' dal modello non produce più «risposta non valida»', async () => {
    chat.mockResolvedValue({
      content:
        '[{"id":"1","original":"ad una festa","suggestion":"a una festa","explanation":"Correzione di \'ad una\' e dell\\\'uso della d eufonica."}]',
      modelUsed: 'm',
    });
    const res = await call(body);
    expect(res.status).toBe(200);
    expect(chat).toHaveBeenCalledTimes(1);
    expect((await res.json()).data).toHaveLength(1);
  });

  it('una risposta troncata a metà salva le proposte complete', async () => {
    chat.mockResolvedValue({
      content:
        '[{"id":"1","original":"ad una festa","suggestion":"a una festa","explanation":"a"},{"id":"2","original":"perchè","suggestion":"perché","explanation":"b"},{"id":"3","original":"due ann',
      modelUsed: 'm',
    });
    const res = await call(body);
    expect(res.status).toBe(200);
    expect((await res.json()).data.map((d: { id: string }) => d.id)).toEqual(['1', '2']);
    expect(chat).toHaveBeenCalledTimes(1);
  });

  it('scarta le proposte il cui «originale» non è nel testo controllato', async () => {
    chat.mockResolvedValue({
      content: JSON.stringify([
        { id: '1', original: 'ad una festa', suggestion: 'a una festa', explanation: 'x' },
        { id: '2', original: 'Il fiume è straripato', suggestion: 'Il fiume straripò', explanation: 'fuori tema' },
      ]),
      modelUsed: 'm',
    });
    const data = (await (await call(body)).json()).data;
    expect(data.map((d: { id: string }) => d.id)).toEqual(['1']);
  });

  it('riscrive «originale» con le parole esatte del testo se il modello cambia apostrofi o spazi', async () => {
    chat.mockResolvedValue({
      content: JSON.stringify([{ id: '1', original: "l'altra  volta", suggestion: "l'altra volta,", explanation: 'x' }]),
      modelUsed: 'm',
    });
    const res = await call({ ...body, content: '<p>Disse che l’altra volta non era andata così.</p>' });
    const data = (await res.json()).data;
    expect(data).toHaveLength(1);
    expect(data[0].original).toBe('l’altra volta');
  });

  it('se la IA fallisce del tutto, l\'errore non consuma il tetto giornaliero e settimanale', async () => {
    chat.mockRejectedValue(new Error('AI HTTP 503'));
    const res = await call(body);
    expect(res.status).toBe(502);
    expect(releaseUsage).toHaveBeenCalledTimes(1);
  });

  it('se la risposta resta illeggibile anche al secondo tentativo, si restituisce l\'uso', async () => {
    chat.mockResolvedValue({ content: 'niente json qui', modelUsed: 'm' });
    const res = await call(body);
    expect(res.status).toBe(502);
    expect(chat).toHaveBeenCalledTimes(2);
    expect(releaseUsage).toHaveBeenCalledTimes(1);
  });
});

describe('POST /api/biography/[id]/grammar: correzione detta a voce', () => {
  const spoken = { content: 'Sono nata a Lugano.', sectionTitle: 'Infanzia', language: 'it', instruction: 'Era Locarno' };

  it('restituisce il brano intero corretto e usa la catena delle correzioni', async () => {
    chat.mockResolvedValue({
      content: JSON.stringify({ sentences: [{ n: 1, text: 'Sono nata a Locarno.' }] }),
      modelUsed: 'm',
    });
    const res = await (await call(spoken)).json();
    expect(res).toMatchObject({ action: 'correction', text: 'Sono nata a Locarno.' });
    const { messages, models } = chat.mock.calls[0][0];
    expect(messages[1].content).toContain('Era Locarno');
    expect(models[0]).toContain('gemma');
  });

  it('dopo due risposte illeggibili dà errore, senza cambiare nulla', async () => {
    chat.mockResolvedValue({ content: 'Certo!', modelUsed: 'm' });
    expect((await call(spoken)).status).toBe(502);
    expect(chat).toHaveBeenCalledTimes(2);
  });

  it('accetta un racconto più lungo del tetto grammaticale', async () => {
    chat.mockResolvedValue({ content: '{"sentences": []}', modelUsed: 'm' });
    const res = await call({ ...spoken, content: 'a'.repeat(GRAMMAR_MAX_CHARS + 1) });
    expect(res.status).toBe(200);
  });
});
