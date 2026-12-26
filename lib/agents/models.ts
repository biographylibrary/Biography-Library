/**
 * Agent model registry — single source of truth for Infomaniak model slugs.
 * Slugs verified via GET {INFOMANIAK_AI_BASE_URL}/models (product 107001, 2026-06).
 */

export type AgentRole =
  | 'coach'
  | 'reviewer'
  | 'onboarding'
  | 'embedding';

/** Un solo agente conversazionale: Echo (che include la guida alla piattaforma). */
export type AgentType = 'echo';

export const DEFAULT_MODELS: Record<AgentRole, { primary: string; fallback: string }> = {
  coach: {
    primary: 'google/gemma-4-31B-it',
    fallback: 'mistralai/Mistral-Small-4-119B-2603',
  },
  reviewer: {
    primary: 'google/gemma-4-31B-it',
    fallback: 'mistralai/Mistral-Small-4-119B-2603',
  },
  onboarding: {
    primary: 'google/gemma-4-31B-it',
    fallback: 'mistralai/Ministral-3-14B-Instruct-2512',
  },
  embedding: {
    // Nessuna riserva: vettori di modelli diversi non si possono confrontare.
    primary: 'bge_multilingual_gemma2',
    fallback: 'bge_multilingual_gemma2',
  },
};

/** Modelli della correzione dei testi, fuori dai ruoli di Echo: stessi nomi di variabile di sempre. */
const TEXT_MODELS = {
  grammar: { env: 'INFOMANIAK_AI_MODEL_GRAMMAR', model: 'swiss-ai/Apertus-v1.5-70B' },
  primary: { env: 'INFOMANIAK_AI_MODEL_PRIMARY', model: 'google/gemma-4-31B-it' },
  fallback: { env: 'INFOMANIAK_AI_MODEL_FALLBACK', model: 'mistralai/Mistral-Small-4-119B-2603' },
};

function textModelChain(...keys: (keyof typeof TEXT_MODELS)[]): string[] {
  return Array.from(new Set(keys.map((key) => process.env[TEXT_MODELS[key].env] ?? TEXT_MODELS[key].model)));
}

/** Apertus 1.5 per primo, poi Gemma, poi Mistral. */
export const grammarModelChain = (): string[] => textModelChain('grammar', 'primary', 'fallback');

/**
 * Provati con chiamate vere: Gemma esegue tutte le richieste della stessa frase detta a
 * voce, Apertus (primo per la grammatica) spesso ne esegue una sola.
 */
export const correctionModelChain = (): string[] => textModelChain('primary', 'fallback');

const ENV_KEYS: Record<AgentRole, { primary: string; fallback: string }> = {
  coach: { primary: 'AGENT_MODEL_COACH', fallback: 'AGENT_MODEL_COACH_FALLBACK' },
  reviewer: { primary: 'AGENT_MODEL_REVIEWER', fallback: 'AGENT_MODEL_REVIEWER_FALLBACK' },
  onboarding: { primary: 'AGENT_MODEL_ONBOARDING', fallback: 'AGENT_MODEL_ONBOARDING_FALLBACK' },
  embedding: { primary: 'AGENT_EMBEDDING_MODEL', fallback: 'AGENT_EMBEDDING_MODEL' },
};

export interface ModelParams {
  max_tokens: number;
  temperature: number;
}

const MODEL_PARAMS: Record<AgentRole, ModelParams> = {
  // Echo nell'editor riscrive il testo dell'autore: temperatura bassa per restare fedele.
  coach: { max_tokens: 2048, temperature: 0.3 },
  reviewer: { max_tokens: 2048, temperature: 0.2 },
  onboarding: { max_tokens: 1024, temperature: 0.5 },
  embedding: { max_tokens: 0, temperature: 0 },
};

export function getModelForRole(role: AgentRole): { primary: string; fallback: string } {
  const defaults = DEFAULT_MODELS[role];
  const keys = ENV_KEYS[role];
  return {
    primary: process.env[keys.primary] ?? defaults.primary,
    fallback: process.env[keys.fallback] ?? defaults.fallback,
  };
}

export function getModelParams(role: AgentRole): ModelParams {
  return MODEL_PARAMS[role];
}

let cachedModelIds: Set<string> | null = null;
let cacheExpiry = 0;
const CACHE_TTL_MS = 60 * 60 * 1000;

export async function listAvailableModelIds(
  fetchModels: () => Promise<string[]>
): Promise<Set<string>> {
  const now = Date.now();
  if (cachedModelIds && now < cacheExpiry) return cachedModelIds;
  const ids = new Set(await fetchModels());
  // Un catalogo vuoto è un guasto del fornitore, non un'informazione: si richiede la volta dopo.
  if (ids.size > 0) {
    cachedModelIds = ids;
    cacheExpiry = now + CACHE_TTL_MS;
  }
  return ids;
}

export function resolveInfomaniakBaseUrl(): string {
  const explicit = process.env.INFOMANIAK_AI_BASE_URL?.replace(/\/$/, '');
  if (explicit) return explicit;
  const endpoint = process.env.INFOMANIAK_AI_ENDPOINT ?? '';
  return endpoint.replace(/\/chat\/completions\/?$/, '');
}

export function isInfomaniakConfigured(): boolean {
  return Boolean(process.env.INFOMANIAK_AI_TOKEN && resolveInfomaniakBaseUrl());
}
