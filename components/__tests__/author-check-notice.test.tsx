/** @vitest-environment jsdom */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';

const t = translations.it;
const state = vi.hoisted(() => ({ fetch: null as unknown }));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn(), info: vi.fn() }));
vi.mock('sonner', () => ({ toast }));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ t, language: 'it' }) }));
vi.mock('@/lib/auth-token', () => ({ fetchWithAgentAuth: (...a: unknown[]) => (state.fetch as (...x: unknown[]) => unknown)(...a) }));

import { AuthorCheckNotice } from '@/components/editor/AuthorCheckNotice';

const json = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body });
const passages = [
  { text: 'il numero era 091', section_key: 'freeflow', reason: 'Numero leggibile' },
  { text: '', section_key: 'photo:2', reason: 'Documento leggibile' },
];
const fetchMock = vi.fn();
const props = { biographyId: 'b1', onBeforeAsk: vi.fn(async () => undefined), onResend: vi.fn(), onAsked: vi.fn() };

beforeEach(() => {
  vi.clearAllMocks();
  fetchMock.mockReset().mockResolvedValue(json(200, { passages }));
  state.fetch = fetchMock;
});
afterEach(cleanup);

describe('dubbi lievi mostrati all’autore', () => {
  it('dice quale frase e quale foto, e permette di inviare di nuovo', async () => {
    render(<AuthorCheckNotice {...props} active />);
    expect(await screen.findByText('il numero era 091')).toBeTruthy();
    expect(screen.getByText('Foto 2:')).toBeTruthy();
    expect(screen.getByText('Documento leggibile')).toBeTruthy();
    fireEvent.click(screen.getByText(t.editor.authorCheck.resend));
    expect(props.onResend).toHaveBeenCalled();
  });

  it('si può chiudere per lasciare spazio al testo, e riaprire', async () => {
    render(<AuthorCheckNotice {...props} active />);
    fireEvent.click(await screen.findByText(t.editor.authorCheck.hide));
    expect(screen.queryByText('Documento leggibile')).toBeNull();
    fireEvent.click(screen.getByText(t.editor.authorCheck.show));
    expect(screen.getByText('Documento leggibile')).toBeTruthy();
  });

  it('chiede la revisione solo dopo aver salvato', async () => {
    render(<AuthorCheckNotice {...props} active />);
    fetchMock.mockResolvedValueOnce(json(200, { ok: true }));
    fireEvent.click(await screen.findByText(t.editor.authorCheck.ask));
    await waitFor(() => expect(props.onAsked).toHaveBeenCalled());
    expect(props.onBeforeAsk.mock.invocationCallOrder[0]).toBeLessThan(fetchMock.mock.invocationCallOrder[1]);
  });

  it('se il testo è cambiato lo dice e i dubbi restano visibili', async () => {
    render(<AuthorCheckNotice {...props} active />);
    fetchMock.mockResolvedValueOnce(json(409, { error: 'text_changed' }));
    fireEvent.click(await screen.findByText(t.editor.authorCheck.ask));
    await waitFor(() => expect(toast.info).toHaveBeenCalledWith(t.editor.authorCheck.textChanged));
    expect(props.onAsked).not.toHaveBeenCalled();
    expect(screen.getByText('Documento leggibile')).toBeTruthy();
  });

  it('non appare se non c’è nulla da dire o se il testo è bloccato', async () => {
    const { container, rerender } = render(<AuthorCheckNotice {...props} active={false} />);
    expect(fetchMock).not.toHaveBeenCalled();
    fetchMock.mockResolvedValue(json(200, { passages: [] }));
    rerender(<AuthorCheckNotice {...props} active />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(container.innerHTML).toBe('');
  });
});
