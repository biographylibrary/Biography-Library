// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { translations } from '@/lib/i18n/translations';
import { createFakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

const t = translations.it;
const state = vi.hoisted(() => ({
  client: null as unknown as { from: (table: string) => unknown },
  issues: [] as string[],
}));
const generate = vi.hoisted(() => vi.fn());
const saveAs = vi.hoisted(() => vi.fn((_blob: Blob, _name: string) => undefined));

vi.mock('file-saver', () => ({ saveAs }));
vi.mock('@/lib/supabase', () => ({ supabase: { from: (table: string) => state.client.from(table) } }));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ t, language: 'it' }) }));
vi.mock('@/hooks/use-analysis-job', () => ({ useAnalysisJob: () => ({ watch: vi.fn(), polling: false }) }));
vi.mock('@/lib/um-id-url-client', () => ({ fetchUmIdBaseUrl: async () => 'https://id.example.test' }));
vi.mock('@/lib/pdf-export', () => ({ generateBiographyPDF: generate, findUnprintableCharacters: async () => ['😀'] }));
vi.mock('@/lib/pdf-readiness', async (original) => ({
  ...(await original<typeof import('@/lib/pdf-readiness')>()),
  checkBiographyPdfReadiness: async () => ({ ok: state.issues.length === 0, issues: state.issues }),
}));

import { AdvancedExportDialog } from '@/components/export/AdvancedExportDialog';

const RECORD = {
  id: 'b', um_id: null, translation_of: null, record_language_tag: 'it', title: 'Una vita', author_name: 'Anna',
  content_freeflow: 'testo salvato', final_version: null, biography_mode: 'freeflow', status: 'draft',
};
const close = vi.fn();
let lastProps: React.ComponentProps<typeof AdvancedExportDialog>;

function open(over: Record<string, unknown> = {}, props: Record<string, unknown> = {}) {
  const biography = {
    id: 'b', title: 'Una vita', author_name: 'Anna', created_at: '2026-01-02T00:00:00Z', content: {},
    biography_mode: 'freeflow' as const, content_freeflow: 'testo aperto', final_version: 'testo aperto',
    status: 'draft', record_language_tag: 'it', ...over,
  };
  lastProps = { open: true, onOpenChange: close, biography, ...props };
  return render(<AdvancedExportDialog {...lastProps} />);
}

/** Il motore del PDF è caricato quando compare l'avviso sui segni che non stanno nel libro. */
const engineLoaded = () => screen.findByText(/😀/);
const choose = (label: string) => fireEvent.click(screen.getByLabelText(label));
const download = () => fireEvent.click(screen.getByRole('button', { name: t.exportDialog.export }));
const savedText = () =>
  new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsText(saveAs.mock.calls[0][0]);
  });

beforeEach(() => {
  state.client = createFakeDb({ biographies: [RECORD] }).client;
  state.issues = [];
  generate.mockReset();
  saveAs.mockClear();
  close.mockClear();
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('finestra di esportazione', () => {
  it('il testo semplice porta la scheda e il testo aperto nell\'editor', async () => {
    open();
    choose(t.exportDialog.txtFormat);
    download();
    await waitFor(() => expect(saveAs).toHaveBeenCalled());
    const text = await savedText();
    expect(text).toContain('IDENTIFICATIVO | IDENTIFIER:');
    expect(text).toContain('testo aperto');
    expect(text).not.toContain('testo salvato');
    expect(close).toHaveBeenCalledWith(false);
  });

  it('nella revisione vale la versione finale', async () => {
    open({ status: 'pdf_draft', content_freeflow: 'bozza vecchia', final_version: 'testo finale' });
    choose(t.exportDialog.txtFormat);
    download();
    await waitFor(() => expect(saveAs).toHaveBeenCalled());
    const text = await savedText();
    expect(text).toContain('testo finale');
    expect(text).not.toContain('bozza vecchia');
  });

  it.each([
    ['la lettura fallisce', () => createFakeDb({ biographies: [RECORD] }, { failSelect: (table) => (table === 'biographies' ? { message: 'rete' } : null) })],
    ['la scheda non c\'è', () => createFakeDb({ biographies: [] })],
  ])('senza scheda il file non si crea: %s', async (_name, db) => {
    state.client = db().client;
    open();
    choose(t.exportDialog.txtFormat);
    download();
    expect((await screen.findByRole('alert')).textContent).toContain(t.exportDialog.recordUnavailable);
    expect(saveAs).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
  });

  it('se non si leggono le parti del libro lo dice, senza dare la colpa alla scheda', async () => {
    state.client = createFakeDb(
      { biographies: [RECORD] },
      { failSelect: (table) => (table === 'biography_book_structure' ? { message: 'rete' } : null) }
    ).client;
    open();
    choose(t.exportDialog.txtFormat);
    download();
    expect((await screen.findByRole('alert')).textContent).toContain(t.exportDialog.bookPartsUnavailable);
    expect(saveAs).not.toHaveBeenCalled();
  });

  it('dice nella lingua dell\'interfaccia che cosa manca, e per un\'edizione rimanda all\'originale', async () => {
    state.issues = ['missing-title', 'missing-author', 'missing-content', 'cover-unreachable'];
    open();
    for (const message of [
      t.exportDialog.missingTitle, t.exportDialog.missingAuthor, t.exportDialog.missingText, t.exportDialog.coverUnreachable,
    ]) {
      expect(await screen.findByText(message)).toBeTruthy();
    }
    cleanup();
    state.issues = ['missing-cover'];
    open({}, { isEdition: true, originalId: 'orig' });
    expect(await screen.findByText(new RegExp(t.translate.coverMissingOnOriginal.slice(0, 25)))).toBeTruthy();
  });

  it('dopo un aggiornamento dell\'app invita a ricaricare', async () => {
    generate.mockRejectedValue(Object.assign(new Error('Loading chunk 12 failed'), { name: 'ChunkLoadError' }));
    open();
    await engineLoaded();
    download();
    expect((await screen.findByRole('alert')).textContent).toContain(t.errors.appUpdated);
  });

  it('libera la memoria dell\'anteprima quando si chiude', async () => {
    const revoke = vi.fn();
    vi.stubGlobal('URL', Object.assign(URL, { revokeObjectURL: revoke }));
    generate.mockResolvedValue('blob:libro');
    const view = open();
    await engineLoaded();
    fireEvent.click(screen.getByRole('button', { name: t.exportDialog.previewAction }));
    expect((await screen.findByTitle(t.exportDialog.pdfPreview)).getAttribute('src')).toBe('blob:libro');
    expect(revoke).not.toHaveBeenCalled();
    view.unmount();
    expect(revoke).toHaveBeenCalledWith('blob:libro');
  });

  it('non tiene un\'anteprima arrivata dopo la chiusura', async () => {
    const revoke = vi.fn();
    vi.stubGlobal('URL', Object.assign(URL, { revokeObjectURL: revoke }));
    let deliver = (_url: string) => {};
    generate.mockReturnValue(new Promise<string>((resolve) => { deliver = resolve; }));
    const view = open();
    await engineLoaded();
    fireEvent.click(screen.getByRole('button', { name: t.exportDialog.previewAction }));
    await waitFor(() => expect(generate).toHaveBeenCalled());
    view.rerender(<AdvancedExportDialog {...lastProps} open={false} />);
    deliver('blob:tardi');
    await waitFor(() => expect(revoke).toHaveBeenCalledWith('blob:tardi'));
  });
});
