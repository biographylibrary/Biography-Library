/** Regola dei 6 mesi: una biografia mai pubblicata si conclude, si condivide o si rinvia. */
export const COMPLETION_MONTHS = 6;
/** Chi sceglie di pubblicare ha questo tempo per farlo. */
export const COMPLETION_PUBLISH_DAYS = 30;

export type CompletionChoice = 'publish' | 'link' | 'extend';
export const COMPLETION_CHOICES: readonly CompletionChoice[] = ['publish', 'link', 'extend'];

export interface CompletionFields {
  completion_due_at?: string | null;
  completion_extended_at?: string | null;
  frozen_reason?: string | null;
  is_frozen?: boolean | null;
  published_at?: string | null;
  visibility?: string | null;
  translation_of?: string | null;
}

/** Il 31 agosto più sei mesi è l'ultimo giorno di febbraio, non i primi di marzo. */
export function addMonths(date: Date, months: number): Date {
  const next = new Date(date);
  next.setUTCDate(1);
  next.setUTCMonth(next.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
  next.setUTCDate(Math.min(date.getUTCDate(), lastDay));
  return next;
}

/** 0: ancora lontana. 1: mancano tre mesi. 2: manca un mese. 3: scaduta. */
export function completionStage(dueAt: string, now: Date): 0 | 1 | 2 | 3 {
  const due = new Date(dueAt);
  if (now >= due) return 3;
  if (now >= addMonths(due, -1)) return 2;
  return now >= addMonths(due, -3) ? 1 : 0;
}

/** La regola riguarda solo le biografie mai pubblicate e non già condivise con il link. */
export function completionApplies(bio: CompletionFields): boolean {
  return Boolean(
    bio.completion_due_at && !bio.published_at && !bio.translation_of && bio.visibility !== 'link-only'
  );
}

export function pausedForDeadline(bio: CompletionFields): boolean {
  return Boolean(bio.is_frozen && bio.frozen_reason === 'deadline');
}
