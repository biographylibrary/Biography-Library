/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { TellScreen } from '@/components/story/TellScreen';
import { translations } from '@/lib/i18n/translations';
import type { StoryContext } from '@/lib/story/draft';
import { BlockChangedError } from '@/lib/story/stories';
import { MEMORIAL_QUESTIONS } from '@/lib/story/memorial-questions';
import { STORY_QUESTIONS } from '@/lib/story/questions';

const copy = translations.it.tell;
const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/lib/i18n/i18n-context', () => ({
  useTranslation: () => ({ language: 'it', t: translations.it }),
}));
type Resumed = { accepts?: (r: unknown) => boolean; onTranscript: (text: string, r: unknown) => Promise<boolean> };
let resumed: Resumed;
vi.mock('@/components/echo/EchoSavedRecordings', () => ({
  EchoSavedRecordings: (props: Resumed) => {
    resumed = props;
    return null;
  },
}));

const rows: Record<string, unknown> = {};
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: (table: string) => {
      const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: rows[table], error: null }) };
      return q;
    },
  },
}));

const keepStory = vi.fn();
const changeBlock = vi.fn();
const correctBySpeech = vi.fn();
let saved: Array<{ id: string; question_key: string; question: string; body: string }> = [];
let sheet = '';
vi.mock('@/lib/story/stories', () => ({
  BlockChangedError: class BlockChangedError extends Error {},
  fetchStories: async () => saved,
  fetchSheet: async () => ({ stored: sheet, sheet }),
  keepStory: (...a: unknown[]) => keepStory(...a),
  changeBlock: (...a: unknown[]) => changeBlock(...a),
}));
vi.mock('@/lib/grammar-service', () => ({
  AiLimitError: class AiLimitError extends Error {},
  correctBySpeech: (...a: unknown[]) => correctBySpeech(...a),
}));

/** Il registratore finto riporta ciò che accompagna la registrazione, come quello vero. */
let context: StoryContext | undefined;
let say: (text: string) => unknown = () => {};
const postpone = vi.fn();
let writing: { phase: string; canPostpone: boolean } | null = null;
vi.mock('@/lib/echo/use-voice-recorder', () => ({
  useVoiceRecorder: (o: { onTranscript: (text: string, origin: unknown) => unknown }) => {
    say = (text) => o.onTranscript(text, { saved: true, context });
    const start = (next: StoryContext) => {
      context = next;
    };
    return { phase: 'idle', paused: false, supported: true, canRetry: false, start, stop: vi.fn(), postpone, ...writing };
  },
}));
/** Preme «Racconta» e dice qualcosa. */
const tell = async (text: string) => {
  fireEvent.click(screen.getByText(copy.tell));
  await act(async () => void say(text));
};

const open = () => render(<TellScreen biographyId="b" userId="u" accessToken="t" />);

describe('schermata «Racconta»', () => {
  beforeEach(() => {
    localStorage.clear();
    push.mockReset();
    keepStory.mockReset().mockResolvedValue(undefined);
    changeBlock.mockReset().mockResolvedValue(undefined);
    correctBySpeech.mockReset();
    saved = [];
    sheet = '';
    rows.biographies = { user_id: 'u', status: 'draft', is_frozen: false, translation_of: null };
    rows.profiles = { ai_features_enabled: true };
  });
  afterEach(() => cleanup());

  it('dalla domanda al racconto: nulla si salva senza «Va bene così»', async () => {
    open();
    fireEvent.click(await screen.findByText(copy.begin));
    screen.getByText(STORY_QUESTIONS.it.childhood[0]);
    await tell('Sono nata a Locarno.');
    screen.getByText('Sono nata a Locarno.');
    expect(keepStory).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText(copy.keep));
    await screen.findByText(copy.thanks);
    expect(keepStory.mock.calls[0][1]).toMatchObject({
      question_key: 'childhood-1',
      body: 'Sono nata a Locarno.',
    });
    fireEvent.click(screen.getByText(copy.anotherQuestion));
    screen.getByText(STORY_QUESTIONS.it.childhood[1]);
  });

  it('in un memorial chiede dell’altra persona, con il suo nome e la stessa chiave', async () => {
    Object.assign(rows.biographies as object, { biography_type: 'memorial', subject_name: 'Anna Bianchi' });
    open();
    await screen.findByText(copy.memorialFirstTitle);
    screen.getByText('Anna Bianchi');
    fireEvent.click(screen.getByText(copy.begin));
    await tell('È nata a Locarno.');
    fireEvent.click(screen.getByText(copy.keep));
    await screen.findByText(copy.thanks);
    expect(keepStory.mock.calls[0][1]).toMatchObject({
      question_key: 'childhood-1',
      question: MEMORIAL_QUESTIONS.it.childhood[0],
    });
  });

  it('se il salvataggio fallisce le parole restano, anche riaprendo', async () => {
    keepStory.mockRejectedValue(new Error('rete'));
    open();
    fireEvent.click(await screen.findByText(copy.begin));
    await tell('Parole preziose');
    fireEvent.click(screen.getByText(copy.keep));
    await screen.findByText(copy.saveFailed);
    cleanup();
    open();
    await screen.findByText('Parole preziose');
  });

  it('mentre si scrive il racconto si può rimandare, ma solo se è al sicuro sul telefono', async () => {
    writing = { phase: 'transcribing', canPostpone: false };
    try {
      open();
      await screen.findByText(copy.writing);
      expect(screen.queryByText(copy.writingLater)).toBeNull();
      cleanup();
      writing = { phase: 'transcribing', canPostpone: true };
      open();
      fireEvent.click(await screen.findByText(copy.writingLater));
      expect(postpone).toHaveBeenCalledTimes(1);
    } finally {
      writing = null;
    }
  });

  it('dalla rilettura non si può cominciare un altro racconto sopra questo', async () => {
    open();
    fireEvent.click(await screen.findByText(copy.begin));
    await tell('Parole da rileggere');
    expect(screen.queryByText(copy.back)).toBeNull();
    fireEvent.click(screen.getByText(copy.tellAgain));
    fireEvent.click(screen.getByText(copy.back));
    screen.getByText('Parole da rileggere');
  });

  it('da Impostazioni si passa alla modalità esperto', async () => {
    open();
    await screen.findByText(copy.begin);
    fireEvent.click(screen.getByText(translations.it.nav.settings));
    fireEvent.click(screen.getByText(copy.switchToExpert));
    expect(push).toHaveBeenCalledWith('/biography/b/edit');
  });

  it('biografia bloccata o funzioni IA spente: lo dice, senza microfono', async () => {
    rows.biographies = { user_id: 'u', status: 'under_review' };
    open();
    await screen.findByText(copy.locked);
    cleanup();
    rows.biographies = { user_id: 'u', status: 'draft' };
    rows.profiles = { ai_features_enabled: false };
    open();
    await screen.findByText(copy.aiOff);
    await waitFor(() => expect(screen.queryByText(copy.begin)).toBeNull());
  });

  const openChange = async () => {
    saved = [{ id: 's1', question_key: 'childhood-1', question: 'Dove?', body: 'Sono nata a Lugano.' }];
    sheet = `# ${translations.it.sectionTitles.childhood}\n\nSono nata a Lugano.\n\n# Il lago\n\nTesto scritto`;
    open();
    fireEvent.click(await screen.findByText(copy.readStories));
    fireEvent.click(await screen.findByText(translations.it.sectionTitles.childhood));
    expect(screen.queryByText('Testo scritto')).toBeNull();
    fireEvent.click(screen.getByText(copy.change));
  };

  it('rilegge un capitolo alla volta o tutta la biografia', async () => {
    await openChange();
    fireEvent.click(screen.getByText(copy.back));
    fireEvent.click(screen.getByText(copy.back));
    fireEvent.click(screen.getByText(copy.wholeBook));
    screen.getByText('Sono nata a Lugano.');
    screen.getByText('Testo scritto');
  });

  it('la correzione mostra prima e dopo, e cambia solo con «Va bene così»', async () => {
    correctBySpeech.mockResolvedValue('Sono nata a Locarno.');
    await openChange();
    fireEvent.click(screen.getByText(copy.fixError));
    await act(async () => void say('Era Locarno, non Lugano'));
    await screen.findByText('Locarno.');
    expect(correctBySpeech.mock.calls[0][3]).toBe('Era Locarno, non Lugano');
    expect(changeBlock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText(copy.keep));
    await waitFor(() => expect(changeBlock.mock.calls[0]?.[2]).toBe('Sono nata a Locarno.'));
  });

  it('«Correggo ancora» parte dal testo già corretto; se non capisce, la prima correzione resta', async () => {
    correctBySpeech.mockResolvedValueOnce('Sono nata a Locarno.').mockResolvedValueOnce(null);
    await openChange();
    fireEvent.click(screen.getByText(copy.fixError));
    await act(async () => void say('Era Locarno'));
    fireEvent.click(await screen.findByText(copy.fixMore));
    await act(async () => void say('Mah'));
    await screen.findByText(copy.fixNone);
    expect(correctBySpeech.mock.calls[1][2]).toBe('Sono nata a Locarno.');
    fireEvent.click(screen.getByText(copy.keep));
    await waitFor(() => expect(changeBlock.mock.calls[0]?.[2]).toBe('Sono nata a Locarno.'));
  });

  it('se la correzione non è chiara lo dice e non cambia nulla', async () => {
    correctBySpeech.mockResolvedValue(null);
    await openChange();
    fireEvent.click(screen.getByText(copy.fixError));
    await act(async () => void say('Mah'));
    await screen.findByText(copy.fixNone);
    expect(screen.queryByText(copy.keep)).toBeNull();
    fireEvent.click(screen.getByText(copy.fixLeave));
    screen.getByText('Sono nata a Lugano.');
    expect(changeBlock).not.toHaveBeenCalled();
  });

  it('se il testo è cambiato altrove, le parole aggiunte non si perdono', async () => {
    changeBlock.mockRejectedValue(new BlockChangedError());
    await openChange();
    fireEvent.click(screen.getByText(copy.addMore));
    await act(async () => void say('Pioveva.'));
    fireEvent.click(screen.getByText(copy.keep));
    await screen.findByText(copy.textChangedDraft);
    fireEvent.click(screen.getByText(copy.keep));
    await waitFor(() => expect(keepStory.mock.calls[0]?.[1].body).toContain('Pioveva.'));
  });

  describe('registrazione ripresa più tardi', () => {
    const story = () => ({ id: 's1', question_key: 'childhood-1', question: 'Dove?', body: 'Sono nata a Lugano.' });
    const fixOf = (id: string): StoryContext => ({
      purpose: 'fix',
      question_key: null,
      question: '',
      block: { paragraphs: ['Sono nata a Lugano.'], story: { ...story(), id } },
    });
    const resume = async (text: string, saidFor?: StoryContext) => {
      let arrived: boolean | undefined;
      await act(async () => {
        arrived = await resumed.onTranscript(text, { context: saidFor });
      });
      return arrived;
    };
    beforeEach(() => {
      saved = [story()];
      sheet = `# ${translations.it.sectionTitles.childhood}\n\nSono nata a Lugano.`;
    });

    it('torna alla domanda a cui rispondeva; una copia di prima resta senza domanda', async () => {
      open();
      await screen.findByText(copy.continue);
      expect(
        await resume('Il lago.', { purpose: 'new', question_key: 'childhood-2', question: 'Che cosa vedeva?' })
      ).toBe(true);
      fireEvent.click(screen.getByText(copy.keep));
      await waitFor(() => expect(keepStory.mock.calls[0]?.[1]).toMatchObject({ question_key: 'childhood-2', body: 'Il lago.' }));
      cleanup();
      open();
      await screen.findByText(copy.continue);
      expect(await resume('Altro.')).toBe(true);
      fireEvent.click(screen.getByText(copy.keep));
      await waitFor(() => expect(keepStory.mock.calls[1]?.[1]).toMatchObject({ question_key: null, body: 'Altro.' }));
    });

    it('una correzione resta una correzione, non diventa un racconto', async () => {
      correctBySpeech.mockResolvedValue('Sono nata a Locarno.');
      open();
      await screen.findByText(copy.continue);
      expect(await resume('Era Locarno', fixOf('s1'))).toBe(true);
      await screen.findByText(copy.fixTitle);
      expect(correctBySpeech.mock.calls[0].slice(2, 4)).toEqual(['Sono nata a Lugano.', 'Era Locarno']);
      expect(keepStory).not.toHaveBeenCalled();
    });

    it('se la correzione non riesce, o il testo non c’è più, la registrazione resta', async () => {
      correctBySpeech.mockRejectedValue(new Error('rete'));
      open();
      await screen.findByText(copy.continue);
      expect(await resume('Era Locarno', fixOf('sparita'))).toBe(false);
      screen.getByText(copy.fixTextGone.replace('{text}', 'Era Locarno'));
      expect(await resume('Era Locarno', fixOf('s1'))).toBe(false);
      await screen.findByText(copy.fixFailed);
      // Nella schermata del testo si ritrova solo ciò che riguarda quel testo.
      expect(resumed.accepts?.({ context: fixOf('s1') })).toBe(true);
      expect(resumed.accepts?.({ context: fixOf('altro') })).toBe(false);
      expect(resumed.accepts?.({})).toBe(false);
    });
  });
});
