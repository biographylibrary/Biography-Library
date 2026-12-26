import type { Translations } from '@/lib/i18n/translations';

const WRITING_COUNT = 2;
const CAPABILITY_COUNT = 1;

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export type EchoIcebreakerItem = {
  text: string;
  kind: 'writing' | 'capability' | 'usage-guide';
};

export function pickEchoIcebreakers(params: {
  trigger: 'initial' | 'after_reply';
  t: Translations;
  exclude?: string[];
}): EchoIcebreakerItem[] {
  const { trigger, t, exclude = [] } = params;
  const pools = t.echo.icebreakerPools;
  const pool = trigger === 'after_reply' ? pools.nudge : pools.editorFreeflow;
  const pick = (lines: string[], count: number) =>
    shuffle(lines.filter((line) => !exclude.includes(line))).slice(0, count);

  return [
    ...pick(pool.writing, WRITING_COUNT).map((text) => ({ text, kind: 'writing' as const })),
    ...pick(pool.capabilities, CAPABILITY_COUNT).map((text) => ({ text, kind: 'capability' as const })),
    { text: t.echo.usageGuideIcebreaker, kind: 'usage-guide' },
  ];
}
