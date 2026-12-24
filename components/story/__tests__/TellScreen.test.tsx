/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { TellScreen } from '@/components/story/TellScreen';
import { translations } from '@/lib/i18n/translations';
import { BlockChangedError } from '@/lib/story/stories';
import { MEMORIAL_QUESTIONS } from '@/lib/story/memorial-questions';
import { STORY_QUESTIONS } from '@/lib/story/questions';

const copy = translations.it.tell;
const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/lib/i18n/i18n-context', () => ({
  useTranslation: () => ({ language: 'it', t: translations.it }),
}));
vi.mock('@/components/echo/EchoSavedRecordings', () => ({ EchoSavedRecordings: () => null }));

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

let say: (text: string) => void = () => {};
vi.mock('@/lib/echo/use-voice-recorder', () => ({
  useVoiceRecorder: (o: { onTranscript: (text: string) => void }) => {
    say = o.onTranscript;
    return { phase: 'idle', paused: false, supported: true, canRetry: false, start: vi.fn(), stop: vi.fn() };
  },
}));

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
    act(() => say('Sono nata a Locarno.'));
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
    act(() => say('È nata a Locarno.'));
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
    act(() => say('Parole preziose'));
    fireEvent.click(screen.getByText(copy.keep));
    await screen.findByText(copy.saveFailed);
    cleanup();
    open();
    await screen.findByText('Parole preziose');
  });

  it('dalla rilettura non si può cominciare un altro racconto sopra questo', async () => {
    open();
    fireEvent.click(await screen.findByText(copy.begin));
    act(() => say('Parole da rileggere'));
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
    act(() => say('Era Locarno, non Lugano'));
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
    act(() => say('Era Locarno'));
    fireEvent.click(await screen.findByText(copy.fixMore));
    act(() => say('Mah'));
    await screen.findByText(copy.fixNone);
    expect(correctBySpeech.mock.calls[1][2]).toBe('Sono nata a Locarno.');
    fireEvent.click(screen.getByText(copy.keep));
    await waitFor(() => expect(changeBlock.mock.calls[0]?.[2]).toBe('Sono nata a Locarno.'));
  });

  it('se la correzione non è chiara lo dice e non cambia nulla', async () => {
    correctBySpeech.mockResolvedValue(null);
    await openChange();
    fireEvent.click(screen.getByText(copy.fixError));
    act(() => say('Mah'));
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
    act(() => say('Pioveva.'));
    fireEvent.click(screen.getByText(copy.keep));
    await screen.findByText(copy.textChangedDraft);
    fireEvent.click(screen.getByText(copy.keep));
    await waitFor(() => expect(keepStory.mock.calls[0]?.[1].body).toContain('Pioveva.'));
  });
});
