/** @vitest-environment jsdom */
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RichTextEditor } from '@/components/editor/rich-text-editor';
import { translations } from '@/lib/i18n/translations';

vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ language: 'it', t: translations.it }) }));
vi.mock('@/components/editor/rich-text-toolbar', () => ({ RichTextToolbar: () => null }));

afterEach(cleanup);

describe('aprire un testo non è una modifica', () => {
  it.each([true, false])('non segnala cambiamenti all’apertura, né quando si blocca o sblocca (bloccato: %s)', async (locked) => {
    const onChange = vi.fn();
    const sheet = (isPublished: boolean) => (
      <RichTextEditor content="Testo di *prova*." onChange={onChange} biographyId="b1" isPublished={isPublished} />
    );
    const { container, rerender } = render(sheet(locked));
    const editable = () => container.querySelector('.ProseMirror')?.getAttribute('contenteditable');
    await waitFor(() => expect(editable()).toBe(String(!locked)));
    await act(async () => rerender(sheet(!locked)));
    await waitFor(() => expect(editable()).toBe(String(locked)));
    expect(onChange).not.toHaveBeenCalled();
  });
});
