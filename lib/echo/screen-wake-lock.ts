type Sentinel = { release(): Promise<void> };

/**
 * Tiene acceso lo schermo mentre si parla: su iPhone il blocco schermo ferma la
 * registrazione. Il sistema toglie il permesso quando l'app va in secondo piano,
 * quindi si richiede di nuovo al ritorno. Restituisce la funzione per smettere.
 */
export function keepScreenAwake(): () => void {
  const wakeLock = (navigator as { wakeLock?: { request(type: 'screen'): Promise<Sentinel> } })
    .wakeLock;
  if (!wakeLock) return () => {};

  let stopped = false;
  let sentinel: Sentinel | null = null;

  const acquire = async () => {
    if (stopped || document.visibilityState !== 'visible') return;
    try {
      const next = await wakeLock.request('screen');
      if (stopped) void next.release().catch(() => {});
      else sentinel = next;
    } catch {
      /* batteria scarica o non consentito: si registra lo stesso */
    }
  };
  const onVisibility = () => void acquire();

  document.addEventListener('visibilitychange', onVisibility);
  void acquire();

  return () => {
    stopped = true;
    document.removeEventListener('visibilitychange', onVisibility);
    void sentinel?.release().catch(() => {});
    sentinel = null;
  };
}
