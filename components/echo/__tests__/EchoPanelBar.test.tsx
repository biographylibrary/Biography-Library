/** @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { EchoPanelBar } from '@/components/echo/EchoPanelBar';
import { translations } from '@/lib/i18n/translations';

vi.mock('@/lib/i18n/i18n-context', () => ({
  useTranslation: () => ({ language: 'it', t: translations.it }),
}));

function setup(height = 300) {
  const onOpenChange = vi.fn();
  const onSizeChange = vi.fn();
  render(
    <div data-testid="room">
      <div data-testid="panel">
        <EchoPanelBar title="Echo" open size="half" onOpenChange={onOpenChange} onSizeChange={onSizeChange} />
      </div>
    </div>
  );
  Object.defineProperty(screen.getByTestId('room'), 'clientHeight', { value: 700 });
  Object.defineProperty(screen.getByTestId('panel'), 'offsetHeight', { value: height });
  const bar = screen.getByTestId('echo-panel-bar');
  const drag = (to: number) => {
    fireEvent(bar, new MouseEvent('pointerdown', { bubbles: true, clientY: 400, button: 0 }));
    if (to !== 400) fireEvent(bar, new MouseEvent('pointermove', { bubbles: true, clientY: to }));
    fireEvent(bar, new MouseEvent('pointerup', { bubbles: true, clientY: to }));
  };
  return { onOpenChange, onSizeChange, drag };
}

describe('EchoPanelBar', () => {
  afterEach(() => cleanup());

  it('un tocco apre a tutta altezza', () => {
    const { drag, onSizeChange } = setup();
    drag(400);
    expect(onSizeChange).toHaveBeenLastCalledWith('full');
  });
  it('trascinando si sceglie l’altezza', () => {
    const { drag, onSizeChange } = setup();
    drag(300);
    expect(onSizeChange).toHaveBeenLastCalledWith(400);
  });
  it('trascinata in fondo si chiude, in cima riempie', () => {
    const { drag, onOpenChange, onSizeChange } = setup();
    drag(690);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    drag(0);
    expect(onSizeChange).toHaveBeenLastCalledWith('full');
  });
  it('i pulsanti fanno lo stesso senza trascinare', () => {
    const { onOpenChange, onSizeChange } = setup();
    fireEvent.click(screen.getByText(translations.it.echo.panelEnlarge));
    expect(onSizeChange).toHaveBeenLastCalledWith('full');
    fireEvent.click(screen.getByLabelText(translations.it.echo.panelClose));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });
});
