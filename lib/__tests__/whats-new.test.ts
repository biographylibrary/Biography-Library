/** @vitest-environment jsdom */
import { beforeEach, describe, expect, it } from 'vitest';
import { markNewsSeen, NEWS, unseenNews, type News } from '@/lib/whats-new';

const item = (at: string): News => ({ at, text: NEWS[0].text });
const list = [item('2027-02-01T10:00:00Z'), item('2027-01-01T10:00:00Z')];

describe('avviso delle novità', () => {
  beforeEach(() => localStorage.clear());

  it('chi si è iscritto dopo una novità non la vede', () => {
    expect(unseenNews('u', '2026-01-01T00:00:00Z', list)).toHaveLength(2);
    expect(unseenNews('u', '2027-01-15T00:00:00Z', list)).toEqual([list[0]]);
  });
  it('chiusa una volta non torna, ma la successiva sì, e vale per ogni account', () => {
    markNewsSeen('u', [list[1]]);
    expect(unseenNews('u', '2026-01-01T00:00:00Z', list)).toEqual([list[0]]);
    markNewsSeen('u', list);
    expect(unseenNews('u', '2026-01-01T00:00:00Z', list)).toEqual([]);
    expect(unseenNews('altra', '2026-01-01T00:00:00Z', list)).toHaveLength(2);
  });
  it('date valide, dalla più recente, e testi completi in ogni lingua', () => {
    const times = NEWS.map((news) => Date.parse(news.at));
    expect(times.every(Number.isFinite)).toBe(true);
    expect(times).toEqual([...times].sort((a, b) => b - a));
    expect(new Set(times).size).toBe(times.length);
    for (const news of NEWS)
      for (const text of Object.values(news.text)) {
        expect(text.title.trim()).not.toBe('');
        expect(text.body).toHaveLength(news.text.it.body.length);
      }
  });
});
