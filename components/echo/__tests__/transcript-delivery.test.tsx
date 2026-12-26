/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { EchoChat } from '@/components/echo/EchoChat';
import { translations } from '@/lib/i18n/translations';

const setInput = vi.fn();
const sendMessage = vi.fn();
const chat = { loading: false, input: '' };
let deliver: (text: string, origin: { saved: boolean }) => Promise<boolean>;
let accepts: (recording: unknown) => boolean;

vi.mock('@/lib/auth-context', () => ({
  useAuth: () => ({ session: { access_token: 'tok', user: { id: 'u1' } }, user: { id: 'u1' }, loading: false }),
}));
vi.mock('@/lib/i18n/i18n-context', () => ({
  useTranslation: () => ({ language: 'it', t: translations.it }),
}));
vi.mock('@/components/echo/EchoVoiceSession', () => ({
  EchoVoiceSession: (props: { onTranscript: typeof deliver }) => {
    deliver = props.onTranscript;
    return null;
  },
}));
vi.mock('@/components/echo/EchoSavedRecordings', () => ({
  EchoSavedRecordings: (props: { accepts: typeof accepts }) => {
    accepts = props.accepts;
    return null;
  },
}));
vi.mock('@/lib/echo/echo-chat-context', () => ({
  useEchoChat: () => ({
    ...chat,
    messages: [],
    biographyId: 'b1',
    icebreakers: [],
    orbState: 'idle',
    error: null,
    setInput,
    sendMessage,
    reportOrbState: vi.fn(),
    clearScrollToMessageId: vi.fn(),
    activeSection: 'freeflow',
  }),
}));

describe('arrivo del racconto a Echo', () => {
  beforeEach(() => {
    // Il browser simulato non sa scorrere, e la conversazione scorre un attimo dopo la prova.
    Element.prototype.scrollTo = () => {};
    setInput.mockReset();
    sendMessage.mockReset();
    chat.loading = false;
    chat.input = '';
  });
  afterEach(cleanup);

  it('se l’invio fallisce il testo si aggiunge al campo; con la copia sul telefono resta lì', async () => {
    sendMessage.mockResolvedValue(false);
    chat.input = 'appunto';
    render(<EchoChat />);
    await act(async () => expect(await deliver('racconto', { saved: true })).toBe(false));
    expect(sendMessage).toHaveBeenCalledWith('racconto');
    expect(setInput).not.toHaveBeenCalled();
    await act(async () => expect(await deliver('racconto', { saved: false })).toBe(true));
    expect(setInput).toHaveBeenCalledWith('appunto\n\nracconto');
  });

  it('un file importato o una correzione non finiscono nella conversazione', () => {
    render(<EchoChat />);
    expect(accepts({})).toBe(true);
    expect(accepts({ fileName: 'nonna.m4a' })).toBe(false);
    expect(accepts({ context: { purpose: 'fix', block: { paragraphs: ['x'] } } })).toBe(false);
  });

  it('«Invia» svuota il campo, e se non riesce il testo ritorna', async () => {
    sendMessage.mockResolvedValue(false);
    chat.input = 'domanda';
    render(<EchoChat />);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: translations.it.conversation.send })));
    expect(setInput.mock.calls[0]).toEqual(['']);
    expect(sendMessage).toHaveBeenCalledWith('domanda');
    expect(setInput.mock.lastCall?.[0]).toContain('domanda');
  });

  it('se l’invio riesce il campo resta com’è', async () => {
    sendMessage.mockResolvedValue(true);
    render(<EchoChat />);
    await act(async () => void (await deliver('racconto', { saved: true })));
    expect(setInput).not.toHaveBeenCalled();
  });

  it('mentre Echo risponde il testo aspetta nel campo, sotto quello già scritto', async () => {
    chat.loading = true;
    chat.input = 'appunto';
    render(<EchoChat />);
    await act(async () => void (await deliver('racconto', { saved: true })));
    expect(sendMessage).not.toHaveBeenCalled();
    expect(setInput).toHaveBeenCalledWith('appunto\n\nracconto');
  });
});
