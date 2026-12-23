import { describe, expect, it } from 'vitest';
import { createPauseTracker } from '@/lib/echo/pause-detector';

describe('riconoscimento delle pause', () => {
  it('una pausa vale dopo due misure silenziose, non per un respiro', () => {
    const isPause = createPauseTracker();
    for (let i = 0; i < 20; i += 1) expect(isPause(0.1)).toBe(false);
    expect(isPause(0.005)).toBe(false);
    expect(isPause(0.1)).toBe(false);
    expect(isPause(0.005)).toBe(false);
    expect(isPause(0.005)).toBe(true);
  });

  it('funziona anche con un brusio di fondo', () => {
    const isPause = createPauseTracker();
    for (let i = 0; i < 40; i += 1) isPause(0.2);
    isPause(0.03);
    expect(isPause(0.03)).toBe(true);
  });
});
