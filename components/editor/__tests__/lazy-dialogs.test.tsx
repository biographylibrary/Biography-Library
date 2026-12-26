/** @vitest-environment jsdom */
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { translations } from '@/lib/i18n/translations';

const { toastError, loaded } = vi.hoisted(() => ({ toastError: vi.fn(), loaded: vi.fn() }));
vi.mock('sonner', () => ({ toast: { error: toastError } }));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ language: 'it', t: translations.it }) }));
vi.mock('@/components/editor/import-text-dialog', () => {
  loaded();
  return { ImportTextDialog: ({ open }: { open: boolean }) => <p>{open ? 'aperta' : 'chiusa'}</p> };
});
vi.mock('@/components/export/AdvancedExportDialog', () => {
  throw new Error('ChunkLoadError');
});

import { AdvancedExportDialog, ImportTextDialog } from '@/components/editor/lazy-dialogs';

afterEach(cleanup);

it('si scarica alla prima apertura e poi resta montata', async () => {
  const props = { onOpenChange: vi.fn(), biographyId: 'b' } as never as React.ComponentProps<typeof ImportTextDialog>;
  const { rerender } = render(<ImportTextDialog {...props} open={false} />);
  expect(loaded).not.toHaveBeenCalled();
  rerender(<ImportTextDialog {...props} open />);
  expect(await screen.findByText('aperta')).toBeTruthy();
  rerender(<ImportTextDialog {...props} open={false} />);
  expect(screen.getByText('chiusa')).toBeTruthy();
});

it('se il file non arriva avvisa e si richiude, senza far cadere l’editor', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const onOpenChange = vi.fn();
  render(<AdvancedExportDialog {...({ open: true, onOpenChange } as never as React.ComponentProps<typeof AdvancedExportDialog>)} />);
  await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  expect(toastError).toHaveBeenCalledWith(translations.it.toast.requestFailed);
  log.mockRestore();
});
