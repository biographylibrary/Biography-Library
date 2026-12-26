'use client';

import { cn } from '@/lib/utils';
import type { EchoIcebreakerItem } from '@/lib/echo/echo-icebreakers';

interface EchoIcebreakersProps {
  hint: string;
  guideHint: string;
  items: EchoIcebreakerItem[];
  onSelect: (text: string) => void;
  onRecallUsageGuide: () => void;
}

export function EchoIcebreakers({
  hint,
  guideHint,
  items,
  onSelect,
  onRecallUsageGuide,
}: EchoIcebreakersProps) {
  if (items.length === 0) return null;

  const dynamicItems = items.filter((item) => item.kind !== 'usage-guide');
  const guideItem = items.find((item) => item.kind === 'usage-guide');

  return (
    <div className="py-2 space-y-2 text-left">
      {dynamicItems.length > 0 && (
        <>
          <p className="text-xs text-muted-foreground italic">{hint}</p>
          <ul className="space-y-1.5">
            {dynamicItems.map((item) => (
              <li key={item.text}>
                <button
                  type="button"
                  onClick={() => onSelect(item.text)}
                  className={cn(
                    'text-sm text-muted-foreground italic',
                    'hover:text-foreground/90 hover:underline underline-offset-2',
                    'transition-colors text-left max-w-full'
                  )}
                >
                  «{item.text}»
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {guideItem && (
        <div className="pt-1">
          <p className="text-xs text-muted-foreground not-italic">
            {guideHint}
          </p>
          <button
            type="button"
            onClick={onRecallUsageGuide}
            className={cn(
              'mt-1 text-sm text-primary/90 not-italic',
              'hover:text-primary hover:underline underline-offset-2',
              'transition-colors text-left max-w-full'
            )}
          >
            «{guideItem.text}»
          </button>
        </div>
      )}
    </div>
  );
}
