import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPatchSaver, PATCH_RETRY_MS } from '@/lib/editor/patch-saver';

type Fields = { dedica: string; epigrafe: string };

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe('salvataggio dei campi', () => {
  it('due campi toccati di fila si salvano entrambi', async () => {
    const save = vi.fn(async () => true);
    const saver = createPatchSaver<Fields>(save);
    saver.add({ dedica: 'A mia madre' });
    saver.add({ epigrafe: 'Una frase' });
    await vi.advanceTimersByTimeAsync(1500);
    expect(save.mock.calls).toEqual([[{ dedica: 'A mia madre', epigrafe: 'Una frase' }]]);
  });

  it('se fallisce lo dice e riprova, senza perdere ciò che si è scritto intanto', async () => {
    const save = vi.fn<(p: Partial<Fields>) => Promise<boolean>>().mockResolvedValueOnce(false).mockResolvedValue(true);
    const states: string[] = [];
    const saver = createPatchSaver<Fields>(save, (s) => states.push(s));
    saver.add({ dedica: 'uno' });
    await vi.advanceTimersByTimeAsync(1500);
    expect(states.at(-1)).toBe('error');
    saver.add({ dedica: 'due' }, PATCH_RETRY_MS);
    await vi.advanceTimersByTimeAsync(PATCH_RETRY_MS);
    expect(save).toHaveBeenLastCalledWith({ dedica: 'due' });
    expect(states.at(-1)).toBe('saved');
  });

  it('alla chiusura salva subito', async () => {
    const save = vi.fn(async () => true);
    const saver = createPatchSaver<Fields>(save);
    saver.add({ dedica: 'ultima' });
    expect(await saver.flush()).toBe(true);
    expect(save).toHaveBeenCalledTimes(1);
  });
});
