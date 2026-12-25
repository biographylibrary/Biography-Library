/**
 * Esegue un lavoro dopo aver risposto alla richiesta HTTP.
 * Il server è un processo Node che resta acceso (Docker su Jelastic), quindi un
 * promise non atteso continua: `after()` di Next non serve.
 */
export function runAfterResponse(task: () => Promise<void>): void {
  void task().catch((err) => {
    console.error('[runAfterResponse]', err);
  });
}
