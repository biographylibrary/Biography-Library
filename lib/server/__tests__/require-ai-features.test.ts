import { beforeEach, describe, expect, it } from 'vitest';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';
import {
  ACCOUNT_NOT_ACTIVE_ERROR,
  AI_FEATURES_DISABLED_ERROR,
  assertAiFeaturesEnabled,
} from '@/lib/server/require-ai-features';

let db: FakeDb;

beforeEach(() => {
  db = createFakeDb({
    profiles: [{ id: 'user-1', ai_features_enabled: true, account_status: 'active', role: 'user' }],
  });
});

describe('assertAiFeaturesEnabled', () => {
  it('ok quando il flag è true', async () => {
    expect(await assertAiFeaturesEnabled(db.client, 'user-1')).toEqual({ ok: true });
  });

  it('403 ai_features_disabled quando il flag è false', async () => {
    db.tables.profiles[0].ai_features_enabled = false;
    expect(await assertAiFeaturesEnabled(db.client, 'user-1')).toEqual({
      ok: false,
      status: 403,
      error: AI_FEATURES_DISABLED_ERROR,
    });
  });

  it.each(['suspended', 'waitlist'])('403 account_not_active per chi è %s, ma non per lo staff', async (status) => {
    db.tables.profiles[0].account_status = status;
    expect(await assertAiFeaturesEnabled(db.client, 'user-1')).toEqual({
      ok: false,
      status: 403,
      error: ACCOUNT_NOT_ACTIVE_ERROR,
    });
    db.tables.profiles[0].role = 'reviewer';
    expect(await assertAiFeaturesEnabled(db.client, 'user-1')).toEqual({ ok: true });
  });

  it('403 se il profilo non esiste', async () => {
    expect((await assertAiFeaturesEnabled(db.client, 'nessuno')).ok).toBe(false);
  });
});
