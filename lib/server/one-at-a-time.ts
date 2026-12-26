/** Oltre questo tempo la fila non aspetta più: un lavoro che non finisce mai la fermerebbe per tutti. */
export const MAX_WAIT_MS = 5 * 60_000;

/** Mette in fila i lavori che occupano molta memoria: ne gira uno per volta, anche se il precedente fallisce. */
export function oneAtATime() {
  let last: Promise<void> = Promise.resolve();
  return <T>(task: () => Promise<T>): Promise<T> => {
    const run = last.then(task);
    last = last.then(
      () =>
        new Promise<void>((resolve) => {
          const timer = setTimeout(resolve, MAX_WAIT_MS);
          const done = () => {
            clearTimeout(timer);
            resolve();
          };
          run.then(done, done);
        })
    );
    return run;
  };
}
