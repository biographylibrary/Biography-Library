/** Riconosce le pause di chi parla, per dividere l'audio senza tagliare le parole. */

/** Sotto questa frazione del volume medio si considera silenzio, anche con un brusio di fondo. */
const QUIET_RATIO = 0.35;
const QUIET_FLOOR = 0.004;

/** Riceve il volume a intervalli regolari; vero dopo due misure silenziose di fila. */
export function createPauseTracker(): (level: number) => boolean {
  let average = 0;
  let quiet = 0;
  return (level) => {
    average = average === 0 ? level : average * 0.98 + level * 0.02;
    quiet = level < Math.max(QUIET_FLOOR, average * QUIET_RATIO) ? quiet + 1 : 0;
    return quiet >= 2;
  };
}

export interface PauseDetector {
  /** Da chiamare a ogni battito del cronometro. */
  isPause(): boolean;
  close(): void;
}

/** Se il browser non permette la misura non si vedono pause: si taglia alla durata massima. */
export function createPauseDetector(stream: MediaStream): PauseDetector {
  try {
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    context.createMediaStreamSource(stream).connect(analyser);
    void context.resume().catch(() => {});
    const samples = new Float32Array(analyser.fftSize);
    const track = createPauseTracker();
    return {
      isPause() {
        // Un contesto sospeso legge zeri: non è silenzio, è assenza di misura.
        if (context.state !== 'running') return false;
        analyser.getFloatTimeDomainData(samples);
        let sum = 0;
        for (let i = 0; i < samples.length; i += 1) sum += samples[i] * samples[i];
        return track(Math.sqrt(sum / samples.length));
      },
      close: () => void context.close().catch(() => {}),
    };
  } catch {
    return { isPause: () => false, close: () => {} };
  }
}
