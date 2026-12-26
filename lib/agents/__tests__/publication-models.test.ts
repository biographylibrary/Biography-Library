import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  correctionModelChain,
  getModelForRole,
  grammarModelChain,
  listAvailableModelIds,
} from '@/lib/agents/models';

describe('scelta dei modelli', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('uses Gemma 4 as default reviewer model for publication screening', () => {
    expect(getModelForRole('reviewer').primary).toBe('google/gemma-4-31B-it');
  });

  it('respects AGENT_MODEL_REVIEWER override for publication flows', () => {
    vi.stubEnv('AGENT_MODEL_REVIEWER', 'altro/modello');
    expect(getModelForRole('reviewer').primary).toBe('altro/modello');
  });

  it('per i vettori non esiste una riserva: modelli diversi non sono confrontabili', () => {
    vi.stubEnv('AGENT_EMBEDDING_MODEL_FALLBACK', 'altro');
    expect(getModelForRole('embedding').fallback).toBe(getModelForRole('embedding').primary);
  });

  it('grammatica e correzione a voce tengono l\'ordine di sempre', () => {
    expect(grammarModelChain()).toEqual([
      'swiss-ai/Apertus-v1.5-70B',
      'google/gemma-4-31B-it',
      'mistralai/Mistral-Small-4-119B-2603',
    ]);
    expect(correctionModelChain()).toEqual(grammarModelChain().slice(1));
    vi.stubEnv('INFOMANIAK_AI_MODEL_FALLBACK', 'google/gemma-4-31B-it');
    expect(correctionModelChain()).toEqual(['google/gemma-4-31B-it']);
  });

  it('un catalogo vuoto non si conserva: la volta dopo si richiede', async () => {
    const fetchModels = vi.fn().mockResolvedValueOnce([]).mockResolvedValue(['a']);
    expect((await listAvailableModelIds(fetchModels)).size).toBe(0);
    expect(await listAvailableModelIds(fetchModels)).toEqual(new Set(['a']));
    await listAvailableModelIds(fetchModels);
    expect(fetchModels).toHaveBeenCalledTimes(2);
  });
});
