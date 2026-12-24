'use client';

import { useEffect, useSyncExternalStore } from 'react';

/**
 * Lavoro che un ricaricamento interromperebbe: una registrazione, un messaggio
 * non inviato, un testo non salvato. Finché ce n'è, non si propone di aggiornare.
 */
let active = 0;
const listeners = new Set<() => void>();

function change(delta: number) {
  active += delta;
  listeners.forEach((listener) => listener());
}

/** Da chiamare nel componente che custodisce il lavoro. */
export function useWorkInProgress(busy: boolean): void {
  useEffect(() => {
    if (!busy) return;
    change(1);
    return () => change(-1);
  }, [busy]);
}

export function useHasWorkInProgress(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => active > 0,
    () => false
  );
}
