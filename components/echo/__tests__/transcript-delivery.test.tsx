/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { EchoChat } from '@/components/echo/EchoChat';
import { translations } from '@/lib/i18n/translations';

const setInput = vi.fn();
const sendMessage = vi.fn();
const chat = { loading: false, input: '' };
let deliver: (text: string) => void = () => {};

vi.mock('@/lib/auth-context', () => ({
  useAuth: () => ({ session: { access_token: 'tok' }, user: { id: 'u1' }, loading: false }),
}));
vi.mock('@/lib/i18n/i18n-context', () => ({
  useTranslation: () => ({ language: 'it', t: translations.it }),
}));
vi.mock('@/components/echo/EchoVoiceSession', () => ({
  EchoVoiceSession: (props: { onTranscript: (text: string) => void }) => {
    deliver = props.onTranscript;
    return null;
  },
}));
vi.mock('@/lib/echo/echo-chat-context', () => ({
  useEchoChat: () => ({
    ...chat,
    messages: [],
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
    setInput.mockReset();
    sendMessage.mockReset();
    chat.loading = false;
    chat.input = '';
  });
  afterEach(cleanup);

  it('se l’invio fallisce il testo torna nel campo', async () => {
    sendMessage.mockResolvedValue(false);
    render(<EchoChat />);
    await act(async () => deliver('racconto'));
    expect(sendMessage).toHaveBeenCalledWith('racconto');
    expect(setInput).toHaveBeenCalledWith('racconto');
  });

  it('se l’invio riesce il campo resta com’è', async () => {
    sendMessage.mockResolvedValue(true);
    render(<EchoChat />);
    await act(async () => deliver('racconto'));
    expect(setInput).not.toHaveBeenCalled();
  });

  it('mentre Echo risponde il testo aspetta nel campo, sotto quello già scritto', async () => {
    chat.loading = true;
    chat.input = 'appunto';
    render(<EchoChat />);
    await act(async () => deliver('racconto'));
    expect(sendMessage).not.toHaveBeenCalled();
    expect(setInput).toHaveBeenCalledWith('appunto\n\nracconto');
  });
});
