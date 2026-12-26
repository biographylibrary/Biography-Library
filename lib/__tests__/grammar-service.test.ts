import { afterEach, describe, expect, it, vi } from 'vitest';

const respond = vi.fn<() => Response>();
vi.mock('@/lib/auth-token', () => ({ fetchWithAgentAuth: async () => respond() }));

import { AiLimitError, checkGrammar } from '@/lib/grammar-service';

const check = (status: number, body: unknown) => {
  respond.mockReturnValue(new Response(typeof body === 'string' ? body : JSON.stringify(body), { status }));
  return checkGrammar('bio', 'Infanzia', 'Testo.', 'it');
};

afterEach(() => void respond.mockReset());

describe('errori del controllo grammaticale', () => {
  it('nessuna frase in inglese arriva all\'autore', async () => {
    await expect(check(429, { error: 'Rate limit exceeded. Please wait a moment.' })).rejects.toThrow(/^rate_limit_burst$/);
    await expect(check(502, { error: 'AI service is not configured yet.' })).rejects.toThrow(/^reply_failed$/);
    await expect(check(504, '<html>')).rejects.toThrow(/^reply_failed$/);
    await expect(check(403, { error: 'biography_frozen' })).rejects.toThrow(/^biography_frozen$/);
  });

  it('tetto in token e testo troppo lungo portano il messaggio già nella lingua dell\'autore', async () => {
    await expect(check(429, { error: 'token_cap_exceeded', message: 'Limite raggiunto.' })).rejects.toThrow('Limite raggiunto.');
    await expect(check(413, { error: 'text_too_long', message: 'Testo troppo lungo.' })).rejects.toThrow('Testo troppo lungo.');
  });

  it('i tetti giornalieri restano un errore a parte, con le date', async () => {
    await expect(
      check(429, { limitType: 'daily', resetAt: '2027-01-01T00:00:00Z', dailyLimit: 40, weeklyLimit: 200 })
    ).rejects.toBeInstanceOf(AiLimitError);
  });
});
