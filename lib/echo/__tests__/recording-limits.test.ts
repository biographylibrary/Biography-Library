import { describe, expect, it } from 'vitest';
import {
  ECHO_MAX_RECORDING_SECONDS,
  ECHO_RECORDING_WARNING_SECONDS,
  echoPartShouldSplit,
  echoRecordingLimitReached,
  echoRecordingRemainingSeconds,
  echoRecordingWarningActive,
  formatEchoClock,
} from '@/lib/echo/recording-limits';

describe('limiti di registrazione Echo', () => {
  it('il limite è di 5 minuti con avviso a 30 secondi dalla fine', () => {
    expect(ECHO_MAX_RECORDING_SECONDS).toBe(3600);
    expect(ECHO_RECORDING_WARNING_SECONDS).toBe(30);
  });

  it('calcola il tempo rimasto senza andare sotto zero', () => {
    expect(echoRecordingRemainingSeconds(0)).toBe(3600);
    expect(echoRecordingRemainingSeconds(59.9)).toBe(3541);
    expect(echoRecordingRemainingSeconds(4000)).toBe(0);
  });

  it("l'avviso compare solo negli ultimi 30 secondi", () => {
    expect(echoRecordingWarningActive(3569)).toBe(false);
    expect(echoRecordingWarningActive(3570)).toBe(true);
    expect(echoRecordingWarningActive(3599)).toBe(true);
    expect(echoRecordingWarningActive(3600)).toBe(false);
  });

  it('il limite scatta a 300 secondi', () => {
    expect(echoRecordingLimitReached(3599.9)).toBe(false);
    expect(echoRecordingLimitReached(3600)).toBe(true);
  });

  it('formatta il cronometro come m:ss', () => {
    expect(formatEchoClock(0)).toBe('0:00');
    expect(formatEchoClock(65)).toBe('1:05');
    expect(formatEchoClock(300)).toBe('5:00');
  });

  it('divide alla prima pausa dopo 4 minuti, a 5 minuti anche senza pause', () => {
    expect(echoPartShouldSplit(239, true)).toBe(false);
    expect(echoPartShouldSplit(240, true)).toBe(true);
    expect(echoPartShouldSplit(299, false)).toBe(false);
    expect(echoPartShouldSplit(300, false)).toBe(true);
  });
});
