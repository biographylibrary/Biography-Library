export type PatchState = 'saved' | 'pending' | 'error';

export type PatchSaver<T extends object> = {
  /** Aggiunge le modifiche a quelle in attesa: due campi toccati di fila si salvano entrambi. */
  add: (patch: Partial<T>, delayMs?: number) => void;
  /** Salva subito ciò che è in attesa. Vero se non resta nulla da salvare. */
  flush: () => Promise<boolean>;
};

export const PATCH_RETRY_MS = 5000;

/**
 * Salvataggio di piccoli campi (parti del libro, didascalie). Una richiesta alla volta, così l'ultima
 * versione arriva per ultima; se fallisce, le modifiche restano in attesa e si riprova.
 */
export function createPatchSaver<T extends object>(
  save: (patch: Partial<T>) => Promise<boolean>,
  onState: (state: PatchState) => void = () => {},
  delayMs = 1500
): PatchSaver<T> {
  let waiting: Partial<T> = {};
  let timer: ReturnType<typeof setTimeout> | null = null;
  let running: Promise<boolean> | null = null;
  const has = () => Object.keys(waiting).length > 0;

  const plan = (ms: number) => {
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(() => void flush(), ms);
  };

  async function run(): Promise<boolean> {
    while (has()) {
      const patch = waiting;
      waiting = {};
      const ok = await save(patch).catch(() => false);
      if (!ok) {
        waiting = { ...patch, ...waiting };
        onState('error');
        plan(PATCH_RETRY_MS);
        return false;
      }
    }
    onState('saved');
    return true;
  }

  function flush(): Promise<boolean> {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    if (running) return running;
    if (!has()) return Promise.resolve(true);
    running = run().finally(() => {
      running = null;
    });
    return running;
  }

  return {
    add(patch, ms = delayMs) {
      waiting = { ...waiting, ...patch };
      onState('pending');
      if (ms > 0) plan(ms);
      else void flush();
    },
    flush,
  };
}
