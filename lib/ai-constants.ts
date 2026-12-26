export interface AiSuggestion {
  id: string;
  original: string;
  suggestion: string;
  explanation: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface AiPanelState {
  type: 'grammar' | null;
  loading: boolean;
  suggestions: AiSuggestion[];
  error: string | null;
}

export const INITIAL_AI_STATE: AiPanelState = {
  type: null,
  loading: false,
  suggestions: [],
  error: null,
};

/** Errori per cui il server manda un testo già nella lingua dell'autore, con date e numeri. */
const EXPLAINED_BY_SERVER = new Set(['token_cap_exceeded', 'text_too_long']);

/**
 * Da una risposta di errore delle rotte IA: il codice, che l'interfaccia traduce
 * (`resolveAiErrorMessage`), mai una frase tecnica in inglese.
 */
export function aiErrorCode(body: unknown): string {
  const { error, message } = (body ?? {}) as { error?: unknown; message?: unknown };
  const code = typeof error === 'string' ? error.trim() : '';
  if (EXPLAINED_BY_SERVER.has(code) && typeof message === 'string' && message) return message;
  return /^[a-z][a-z0-9_]*$/.test(code) ? code : 'reply_failed';
}
