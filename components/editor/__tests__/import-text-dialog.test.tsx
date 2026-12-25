/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';

const t = translations.it;
const importAudioFile = vi.fn();
const transcribe = vi.fn();

vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('@/lib/auth-context', () => ({
  useAuth: () => ({ user: { id: 'u1' }, session: { access_token: 'token' } }),
}));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ t, language: 'it' }) }));
vi.mock('@/lib/editor/save-original-cover', () => ({ saveOriginalCoverJpeg: vi.fn() }));
vi.mock('@/lib/echo/import-audio', async (original) => ({
  ...(await original<typeof import('@/lib/echo/import-audio')>()),
  importAudioFile: (...a: unknown[]) => importAudioFile(...a),
}));
vi.mock('@/lib/echo/whisper-stt', async (original) => ({
  ...(await original<typeof import('@/lib/echo/whisper-stt')>()),
  transcribeAudioWithWhisper: (...a: unknown[]) => transcribe(...a),
}));

import { ImportTextDialog } from '@/components/editor/import-text-dialog';
import { ImportAudioError } from '@/lib/echo/import-audio';

const onImported = vi.fn();
const show = (sheet = '', variant: 'original' | 'edition' = 'original') =>
  render(
    <ImportTextDialog
      open
      onOpenChange={vi.fn()}
      biographyId="b1"
      currentFreeflowContent={sheet}
      onImportedToFreeflow={onImported}
      variant={variant}
    />
  );
const choose = (...files: File[]) =>
  fireEvent.change(screen.getByLabelText(t.audioImport.button), { target: { files } });
const recording = new File(['x'], 'nonna.m4a', { type: 'audio/mp4' });

beforeEach(() => {
  onImported.mockReset();
  transcribe.mockReset().mockResolvedValueOnce('Sono nata a Locarno.').mockResolvedValueOnce('Poi la guerra.');
  importAudioFile.mockReset().mockResolvedValue({
    savedId: null,
    parts: [
      { index: 0, blob: new Blob(['1']) },
      { index: 1, blob: new Blob(['2']) },
    ],
  });
});
afterEach(cleanup);

describe('importare una registrazione', () => {
  it('diventa testo da rileggere, e si aggiunge in fondo senza toccare ciò che c\'è', async () => {
    show('Prima.');
    choose(recording);
    await waitFor(() => expect(screen.getByText('Sono nata a Locarno.')).toBeTruthy());
    expect(onImported).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: t.importDialog.import }));
    fireEvent.click(screen.getByRole('button', { name: t.editor.importFreeFlowAppend }));
    await waitFor(() => expect(onImported).toHaveBeenCalledTimes(1));
    expect(onImported.mock.calls[0][0]).toBe('Prima.\n\nSono nata a Locarno.\n\nPoi la guerra.');
  });

  it('un errore si legge, e il file si può scegliere di nuovo', async () => {
    importAudioFile.mockRejectedValue(new ImportAudioError('too_long'));
    show();
    choose(recording);
    await waitFor(() => expect(screen.getByText(t.audioImport.errors.too_long)).toBeTruthy());
    expect(screen.getByRole('button', { name: t.audioImport.button })).toBeTruthy();
  });

  it('una registrazione alla volta, e non nelle traduzioni', () => {
    const view = show();
    choose(recording, recording);
    expect(screen.getByText(t.audioImport.oneAtATime)).toBeTruthy();
    expect(importAudioFile).not.toHaveBeenCalled();
    view.unmount();
    show('', 'edition');
    expect(screen.queryByRole('button', { name: t.audioImport.button })).toBeNull();
  });
});

describe('incollare un testo', () => {
  it('un segno come «&» resta com\'era', async () => {
    show();
    const box = document.getElementById('paste-text') as HTMLElement;
    box.innerHTML = 'Rossi &amp; figli';
    // jsdom non calcola innerText.
    Object.defineProperty(box, 'innerText', { value: 'Rossi & figli', configurable: true });
    fireEvent.input(box);
    fireEvent.click(screen.getByRole('button', { name: t.importDialog.import }));
    await waitFor(() => expect(screen.getByText('Rossi & figli')).toBeTruthy());
  });
});
