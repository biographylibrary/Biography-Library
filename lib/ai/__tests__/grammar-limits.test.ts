import { describe, expect, it } from 'vitest';
import { GRAMMAR_RATE_LIMIT, isOverMinuteLimit } from '@/lib/ai/grammar-limits';
import { createFakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

const hits = (action: string) =>
  Array.from({ length: GRAMMAR_RATE_LIMIT }, () => ({ user_id: 'u', action, created_at: new Date().toISOString() }));

describe('isOverMinuteLimit', () => {
  it('conta solo le correzioni: un\'altra azione dello stesso minuto non blocca la grammatica', async () => {
    expect(await isOverMinuteLimit(createFakeDb({ ai_rate_limits: hits('publication') }).client, 'u')).toBe(false);
    expect(await isOverMinuteLimit(createFakeDb({ ai_rate_limits: hits('grammar') }).client, 'u')).toBe(true);
  });
});
