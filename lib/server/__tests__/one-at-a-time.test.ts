import { afterEach, expect, it, vi } from 'vitest';
import { MAX_WAIT_MS, oneAtATime } from '@/lib/server/one-at-a-time';

afterEach(() => vi.useRealTimers());

it('un lavoro che non finisce mai non ferma quelli dopo', async () => {
  vi.useFakeTimers();
  const queue = oneAtATime();
  const next = vi.fn(async () => 'fatto');
  void queue(() => new Promise(() => undefined));
  const result = queue(next);
  await vi.advanceTimersByTimeAsync(MAX_WAIT_MS - 1);
  expect(next).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);
  expect(await result).toBe('fatto');
});

it('uno alla volta, anche dopo un errore, senza lasciare attese in sospeso', async () => {
  vi.useFakeTimers();
  const queue = oneAtATime();
  const order: string[] = [];
  const job = (name: string, fails = false) => async () => {
    order.push(`${name} inizia`);
    await Promise.resolve();
    order.push(`${name} finisce`);
    if (fails) throw new Error(name);
  };
  const results = await Promise.allSettled([queue(job('a', true)), queue(job('b'))]);
  expect(results.map((r) => r.status)).toEqual(['rejected', 'fulfilled']);
  expect(order).toEqual(['a inizia', 'a finisce', 'b inizia', 'b finisce']);
  expect(vi.getTimerCount()).toBe(0);
});
