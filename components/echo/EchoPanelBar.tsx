'use client';

import { useRef, type PointerEvent } from 'react';
import { ChevronDown, ChevronUp, Maximize2, Minimize2 } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/i18n-context';

/** Metà schermo, tutto lo spazio, o l'altezza in pixel scelta trascinando. */
export type EchoPanelSize = 'half' | 'full' | number;

const BAR_HEIGHT = 48;
const SNAP = 48;
/** Sotto questo spostamento è un tocco, non un trascinamento. */
const TAP_SLOP = 6;

interface EchoPanelBarProps {
  title: string;
  open: boolean;
  size: EchoPanelSize;
  onOpenChange: (open: boolean) => void;
  onSizeChange: (size: EchoPanelSize) => void;
}

/** Barra nera fra foglio ed Echo: si trascina, si tocca, o si usano i pulsanti. */
export function EchoPanelBar({ title, open, size, onOpenChange, onSizeChange }: EchoPanelBarProps) {
  const { t } = useTranslation();
  const dragRef = useRef<{ y: number; height: number; room: number; moved: boolean; last: number } | null>(
    null
  );
  const full = open && size === 'full';

  const toggleSize = () => {
    onOpenChange(true);
    onSizeChange(full ? 'half' : 'full');
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
    const panel = e.currentTarget.parentElement;
    const room = panel?.parentElement?.clientHeight ?? 0;
    const height = panel?.offsetHeight ?? 0;
    dragRef.current = { y: e.clientY, height, room, moved: false, last: height };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const delta = drag.y - e.clientY;
    if (!drag.moved && Math.abs(delta) < TAP_SLOP) return;
    drag.moved = true;
    drag.last = Math.max(BAR_HEIGHT, Math.min(drag.room, drag.height + delta));
    onOpenChange(true);
    onSizeChange(drag.last);
  };

  const up = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;
    if (!drag.moved) toggleSize();
    else if (drag.last < BAR_HEIGHT + 2 * SNAP) {
      onOpenChange(false);
      onSizeChange('half');
    } else if (drag.last > drag.room - SNAP) onSizeChange('full');
  };

  return (
    <div
      data-testid="echo-panel-bar"
      className="relative flex h-12 w-full shrink-0 cursor-ns-resize touch-none select-none items-center gap-1 bg-black pl-3 pr-1 text-sm text-white"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => {
        dragRef.current = null;
      }}
    >
      <span
        aria-hidden
        className="absolute left-1/2 top-1.5 h-1 w-12 -translate-x-1/2 rounded-full bg-white/70"
      />
      <span className="min-w-0 flex-1 truncate pt-1 text-left">{title}</span>
      <button
        type="button"
        className="flex h-11 items-center gap-1.5 px-2 pt-1"
        aria-pressed={full}
        onClick={toggleSize}
      >
        {full ? <Minimize2 aria-hidden className="h-4 w-4" /> : <Maximize2 aria-hidden className="h-4 w-4" />}
        {full ? t.echo.panelReduce : t.echo.panelEnlarge}
      </button>
      <button
        type="button"
        className="flex h-11 w-11 items-center justify-center pt-1"
        aria-expanded={open}
        aria-label={open ? t.echo.panelClose : t.echo.panelOpen}
        onClick={() => onOpenChange(!open)}
      >
        {open ? <ChevronDown aria-hidden className="h-5 w-5" /> : <ChevronUp aria-hidden className="h-5 w-5" />}
      </button>
    </div>
  );
}
