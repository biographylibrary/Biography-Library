'use client';

import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Check, FileAudio, Loader2, Mic, Pause, Square, Volume2 } from 'lucide-react';
import { EchoSavedRecordings } from '@/components/echo/EchoSavedRecordings';
import { Logo } from '@/components/logo';
import { AUDIO_IMPORT_ACCEPT } from '@/lib/audio-import-limits';
import { useAudioImport } from '@/lib/echo/use-audio-import';
import { formatEchoClock, ECHO_MAX_RECORDING_SECONDS } from '@/lib/echo/recording-limits';
import type { StoredRecording } from '@/lib/echo/recording-store';
import {
  useVoiceRecorder,
  type EchoVoiceNotice,
  type TranscriptOrigin,
} from '@/lib/echo/use-voice-recorder';
import { CORRECTION_TEXT_MAX_CHARS } from '@/lib/ai/correction';
import { grammarLanguageForTag } from '@/lib/ai/grammar';
import { storedToPlainText } from '@/lib/archive-markdown';
import { AiLimitError, correctBySpeech } from '@/lib/grammar-service';
import { memorialSubjectName } from '@/lib/biography-display';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { AUTHOR_TEXT_WRITABLE_STATUSES } from '@/lib/publication-state';
import { readDisplayPrefs, TEXT_SIZES, writeDisplayPrefs, type DisplayPrefs } from '@/lib/story/display-prefs';
import {
  readStoryDraft,
  writeStoryDraft,
  type StoryContext,
  type StoryDraft,
} from '@/lib/story/draft';
import {
  answeredIn,
  nextInTheme,
  questionKey,
  questionText,
  resumePoint,
  THEMES,
  type PathPoint,
} from '@/lib/story/path';
import { QUESTIONS_PER_THEME } from '@/lib/story/questions';
import { canReadAloud, readAloud, stopReading } from '@/lib/story/read-aloud';
import {
  blockSource,
  readChapters,
  sameBlock,
  storyParagraphs,
  textChanges,
  type Block,
  type Chapter,
} from '@/lib/story/sheet';
import {
  BlockChangedError,
  changeBlock,
  fetchSheet,
  fetchStories,
  keepStory,
  type Story,
} from '@/lib/story/stories';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { useWorkInProgress } from '@/lib/work-in-progress';

type Screen =
  | 'start'
  | 'ask'
  | 'review'
  | 'redo'
  | 'saved'
  | 'themeDone'
  | 'topics'
  | 'read'
  | 'chapter'
  | 'change'
  | 'fix'
  | 'remove'
  | 'settings';

const FIELDS = [
  'bg-brand-blue dark:bg-[#29414f]',
  'bg-brand-greenLight dark:bg-[#34472d]',
  'bg-brand-mustardLight dark:bg-[#4a4222]',
];
const PLAIN = 'bg-white dark:bg-black';

interface TellScreenProps {
  biographyId: string;
  userId: string;
  accessToken?: string;
}

/** Schermata semplice: una domanda alla volta, la voce, la rilettura. */
export function TellScreen({ biographyId, userId, accessToken }: TellScreenProps) {
  const { t, language } = useTranslation();
  const copy = t.tell;
  const router = useRouter();

  const [state, setState] = useState<'loading' | 'ready' | 'locked' | 'aiOff' | 'error'>('loading');
  const [speechLanguage, setSpeechLanguage] = useState<string | null>(null);
  /** Nei memorial, la persona di cui si racconta; `null` nelle autobiografie. */
  const [subject, setSubject] = useState<string | null>(null);
  const memorial = subject !== null;
  const [stories, setStories] = useState<Story[]>([]);
  const [screen, setScreen] = useState<Screen>('start');
  const [point, setPoint] = useState<PathPoint>({ theme: 0, question: 0 });
  const [draft, setDraft] = useState<StoryDraft | null>(null);
  const [notice, setNotice] = useState<EchoVoiceNotice | null>(null);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [hasText, setHasText] = useState(false);
  const [book, setBook] = useState<Chapter[]>([]);
  /** Titolo del capitolo in rilettura, `null` per tutta la biografia. */
  const [reading, setReading] = useState<string | null>(null);
  const [picked, setPicked] = useState<Block | null>(null);
  /** Il riquadro com'è dopo le correzioni dette finora, non ancora approvate. */
  const [fix, setFix] = useState<string | null>(null);
  const [thinking, setThinking] = useState(false);
  const [canRead, setCanRead] = useState(false);
  const [speaking, setSpeaking] = useState<'no' | 'preparing' | 'yes'>('no');
  const [prefs, setPrefs] = useState<DisplayPrefs>({ size: 1, contrast: false });
  const backRef = useRef<Screen>('start');
  const scrollRef = useRef<HTMLDivElement>(null);
  /** A che cosa serve ciò che si sta dicendo. */
  const contextRef = useRef<StoryContext | null>(null);
  const question = questionText(point, language, memorial);
  const latestRef = useRef({ draft, picked });
  latestRef.current = { draft, picked };

  const sectionTitle = useCallback(
    (key: string) => t.sectionTitles[key as keyof typeof t.sectionTitles] || key,
    [t]
  );

  const load = useCallback(async () => {
    setState('loading');
    const [bio, profile] = await Promise.all([
      supabase
        .from('biographies')
        .select('user_id, status, is_frozen, translation_of, biography_type, subject_name, title, record_language_tag')
        .eq('id', biographyId)
        .maybeSingle(),
      supabase.from('profiles').select('ai_features_enabled').eq('id', userId).maybeSingle(),
    ]);
    if (bio.error || profile.error) return setState('error');
    const row = bio.data;
    const writable = (AUTHOR_TEXT_WRITABLE_STATUSES as readonly string[]).includes(row?.status);
    if (
      !row ||
      row.user_id !== userId ||
      row.is_frozen ||
      row.translation_of ||
      !writable
    ) {
      return setState('locked');
    }
    if (!profile.data?.ai_features_enabled) return setState('aiOff');
    try {
      const [found, { sheet }] = await Promise.all([
        fetchStories(biographyId),
        fetchSheet(biographyId, sectionTitle),
      ]);
      setStories(found);
      setHasText(readChapters(sheet, []).length > 0);
      const resume = resumePoint(found);
      if (resume) setPoint(resume);
    } catch {
      return setState('error');
    }
    setSpeechLanguage(row.record_language_tag);
    setSubject(
      row.biography_type === 'memorial' ? memorialSubjectName(row.subject_name, row.title ?? '') : null
    );
    const unfinished = readStoryDraft(userId, biographyId);
    if (unfinished) {
      setDraft(unfinished);
      setScreen('review');
    }
    setState('ready');
  }, [biographyId, sectionTitle, userId]);

  useEffect(() => {
    setPrefs(readDisplayPrefs());
    void load();
    return stopReading;
  }, [load]);

  const changeDraft = useCallback(
    (next: StoryDraft | null) => {
      setDraft(next);
      writeStoryDraft(userId, biographyId, next);
    },
    [biographyId, userId]
  );

  const go = useCallback((next: Screen) => {
    stopReading();
    setSpeaking('no');
    setNotice(null);
    setScreen(next);
  }, []);

  // Le voci del dispositivo arrivano un attimo dopo la pagina.
  const textLanguage = speechLanguage ?? language;
  useEffect(() => {
    const update = () => setCanRead(canReadAloud(textLanguage));
    update();
    const speech = window.speechSynthesis;
    speech?.addEventListener?.('voiceschanged', update);
    return () => speech?.removeEventListener?.('voiceschanged', update);
  }, [textLanguage]);

  const openBook = async (title?: string | null) => {
    setSaving(true);
    try {
      const [found, { sheet }] = await Promise.all([
        fetchStories(biographyId),
        fetchSheet(biographyId, sectionTitle),
      ]);
      const chapters = readChapters(sheet, found);
      setStories(found);
      setBook(chapters);
      setHasText(chapters.length > 0);
      setPicked(null);
      const exists = title === null || chapters.some((chapter) => chapter.title === title);
      go(!chapters.length ? 'start' : title !== undefined && exists ? 'chapter' : 'read');
    } catch {
      setNotice({ kind: 'error', text: copy.loadFailed });
    } finally {
      setSaving(false);
    }
  };

  /**
   * L'autore ha detto che cosa correggere: si prepara il testo nuovo, senza salvarlo. Una
   * seconda correzione parte da quella già proposta, così la parte riuscita non si perde.
   * `false` se la correzione detta resta da fare.
   */
  const prepareFix = async (block: Block, instruction: string): Promise<boolean> => {
    setThinking(true);
    const base = fix ?? blockSource(block);
    const failed = (text: string) => {
      go(fix === null ? 'change' : 'fix');
      setNotice({ kind: 'error', text });
    };
    try {
      const text = await correctBySpeech(
        biographyId,
        [subject, block.story?.question || reading || copy.wholeBook].filter(Boolean).join(' · '),
        base,
        instruction,
        grammarLanguageForTag(speechLanguage) ?? language
      );
      if (text === null && fix !== null) failed(copy.fixNone);
      else {
        setFix(text ?? base);
        go('fix');
      }
      return true;
    } catch (err) {
      failed(err instanceof AiLimitError ? copy.fixLimit : copy.fixFailed);
      return false;
    } finally {
      setThinking(false);
    }
  };
  const prepareFixRef = useRef(prepareFix);
  prepareFixRef.current = prepareFix;

  /** Il riquadro a cui si riferiva una registrazione ripresa, com'è adesso; `null` se non c'è più. */
  const findBlock = useCallback(
    async (wanted: Block): Promise<Block | null> => {
      const open = latestRef.current.picked;
      if (open && sameBlock(open, wanted)) return open;
      const [found, { sheet }] = await Promise.all([
        fetchStories(biographyId),
        fetchSheet(biographyId, sectionTitle),
      ]);
      const chapters = readChapters(sheet, found);
      for (const chapter of chapters) {
        const block = chapter.blocks.find((candidate) => sameBlock(candidate, wanted));
        if (!block) continue;
        setStories(found);
        setBook(chapters);
        setReading(chapter.title);
        setPicked(block);
        return block;
      }
      return null;
    },
    [biographyId, sectionTitle]
  );

  /** Porta il testo dove serviva. `false` se non ci è arrivato: la registrazione resta. */
  const receive = useCallback(
    async (text: string, context?: StoryContext): Promise<boolean> => {
      const wanted = context?.block;
      if (!context || !wanted) {
        const previous = latestRef.current.draft;
        changeDraft(
          previous
            ? { ...previous, body: `${previous.body}\n\n${text}` }
            : {
                id: crypto.randomUUID(),
                question_key: context?.question_key ?? null,
                question: context?.question ?? '',
                body: text,
              }
        );
        setScreen('review');
        return true;
      }

      let block: Block | null;
      try {
        block = await findBlock(wanted);
      } catch {
        setNotice({ kind: 'error', text: copy.loadFailed });
        return false;
      }
      if (context.purpose === 'fix') {
        if (block) return prepareFixRef.current(block, text);
        setNotice({ kind: 'error', text: copy.fixTextGone.replace('{text}', () => text) });
        return false;
      }
      // Se il riquadro non c'è più, le parole nuove diventano un racconto a sé.
      const addition = !block || block.story ? text : storyParagraphs(text).join('\n\n');
      changeDraft({
        id: crypto.randomUUID(),
        question_key: wanted.story?.question_key ?? null,
        question: wanted.story?.question ?? '',
        body: block && context.purpose === 'addTo' ? `${blockSource(block)}\n\n${addition}` : text,
        ...(block && { block }),
      });
      if (!block) setNotice({ kind: 'error', text: copy.textChangedDraft });
      setScreen('review');
      return true;
    },
    [changeDraft, copy, findBlock]
  );
  const onTranscript = useCallback(
    (text: string, { context }: TranscriptOrigin) => receive(text, context),
    [receive]
  );
  const onRecovered = useCallback(
    (text: string, { context }: StoredRecording) => receive(text, context),
    [receive]
  );

  const recorder = useVoiceRecorder({
    userId,
    biographyId,
    speechLanguage,
    accessToken,
    onTranscript,
    onRecordingElapsed: setElapsed,
    onNotice: setNotice,
  });
  const { phase, paused } = recorder;
  const audio = useAudioImport({
    userId,
    biographyId,
    speechLanguage,
    accessToken,
    onText: (text, _fileName, context) => receive(text, context),
    onError: (text) => setNotice({ kind: 'error', text }),
  });
  const audioInputRef = useRef<HTMLInputElement>(null);
  useWorkInProgress(draft !== null || fix !== null || thinking || saving);

  // A ogni cambio di schermata si riparte dall'alto e chi usa un lettore di schermo sente il titolo.
  const view = audio.busy ? 'importing' : thinking ? 'thinking' : phase !== 'idle' ? phase : screen;
  useEffect(() => {
    if (state !== 'ready') return;
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    scrollRef.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  }, [view, point, reading, state]);

  const contextFor = (purpose: StoryContext['purpose']): StoryContext =>
    purpose === 'more' && draft
      ? { purpose, question_key: draft.question_key, question: draft.question, draftId: draft.id }
      : {
          purpose,
          question_key: questionKey(point),
          question,
          ...(purpose !== 'new' && picked && { block: picked }),
        };
  const canRecord = recorder.supported && !!accessToken && !recorder.starting;
  const record = (purpose: StoryContext['purpose']) => {
    stopReading();
    setSpeaking('no');
    contextRef.current = contextFor(purpose);
    void recorder.start(contextRef.current);
  };

  const askNext = (from: PathPoint, known = stories) => {
    const next = nextInTheme(from, known);
    if (next) setPoint(next);
    go(next ? 'ask' : 'themeDone');
  };

  const keep = async () => {
    if (!draft || saving) return;
    setSaving(true);
    setNotice(null);
    try {
      if (draft.block) {
        await changeBlock(biographyId, draft.block, draft.body, sectionTitle);
        changeDraft(null);
        await openBook(reading);
      } else {
        await keepStory(biographyId, draft, sectionTitle, copy.otherChapter);
        setStories((list) => [...list.filter((story) => story.id !== draft.id), draft]);
        setHasText(true);
        changeDraft(null);
        go('saved');
      }
    } catch (err) {
      if (err instanceof BlockChangedError) {
        // Il vecchio riquadro non c'è più: le parole nuove restano e diventano un racconto a sé.
        changeDraft({ ...draft, block: undefined });
        setNotice({ kind: 'error', text: copy.textChangedDraft });
      } else {
        setNotice({ kind: 'error', text: copy.saveFailed });
      }
    } finally {
      setSaving(false);
    }
  };

  /** Applica una correzione approvata, o elimina il riquadro con `null`. */
  const applyChange = async (source: string | null) => {
    if (!picked || saving) return;
    setSaving(true);
    setNotice(null);
    try {
      await changeBlock(biographyId, picked, source, sectionTitle);
      setFix(null);
      await openBook(reading);
    } catch (err) {
      setNotice({
        kind: 'error',
        text: err instanceof BlockChangedError ? copy.textChanged : copy.saveFailed,
      });
    } finally {
      setSaving(false);
    }
  };

  const read = (text: string, inLanguage: string) => {
    if (speaking !== 'no') {
      stopReading();
      setSpeaking('no');
      return;
    }
    setNotice(null);
    setSpeaking('preparing');
    void readAloud(text, inLanguage, {
      onStart: () => setSpeaking('yes'),
      onEnd: (heard) => {
        setSpeaking('no');
        if (!heard) setNotice({ kind: 'error', text: copy.readFailed });
      },
    });
  };
  const readLabel = (label: string) => (
    <>
      {speaking === 'preparing' ? (
        <Loader2 aria-hidden className="h-[1.2em] w-[1.2em] shrink-0 animate-spin" />
      ) : speaking === 'yes' ? (
        <Square aria-hidden className="h-[1.1em] w-[1.1em] shrink-0 fill-current" />
      ) : (
        <Volume2 aria-hidden className="h-[1.3em] w-[1.3em] shrink-0" />
      )}
      {speaking === 'no' ? label : copy.stopReading}
    </>
  );

  const leaveFix = () => {
    setFix(null);
    go('chapter');
  };

  const changePrefs = (next: DisplayPrefs) => {
    setPrefs(next);
    writeDisplayPrefs(next);
  };

  const field = prefs.contrast ? PLAIN : FIELDS[point.theme % FIELDS.length];
  const button = cn(
    'flex min-h-[3.1em] w-full items-center justify-center gap-[0.55em] rounded-2xl border-2 px-[0.8em] py-[0.45em] text-center disabled:opacity-60',
    prefs.contrast
      ? 'border-black bg-white dark:border-white dark:bg-black'
      : 'border-border bg-card'
  );
  const main = cn(
    'sticky bottom-3 z-10 flex min-h-[3.1em] w-full items-center justify-center gap-[0.55em] rounded-2xl border-2 px-[0.8em] py-[0.45em] text-center text-[1.35em] text-white disabled:opacity-70',
    prefs.contrast
      ? 'border-black bg-[#6D1F30] dark:border-white'
      : 'border-transparent bg-[#8a3a4a] dark:bg-[#a94c5f]'
  );
  const title = 'font-serif text-[1.65em] leading-tight focus:outline-none [text-wrap:balance]';

  const alert = notice && (
    <p
      role="alert"
      className="rounded-xl border-2 border-border bg-card p-[0.6em]"
      data-testid="tell-notice"
    >
      {notice.text}
    </p>
  );
  const shownText = (block: Block, source: string | null) =>
    block.story ? source ?? block.story.body : storedToPlainText(source ?? blockSource(block)).trim();
  const plainText = (block: Block) => shownText(block, null);
  const words = 'whitespace-pre-line break-words rounded-2xl bg-card p-[0.8em] font-serif';

  const panel = (children: ReactNode, color = field) => (
    <div className={cn('flex flex-[1_0_auto] flex-col justify-center gap-[0.7em] px-5 py-5', color)}>
      {children}
      {alert}
    </div>
  );
  const actions = (children: ReactNode) => (
    <div className="contents [&>*]:mx-4 [&>*]:mb-2.5 [&>*]:w-auto [&>*]:shrink-0 [&>*:first-child]:mt-3.5">
      {children}
    </div>
  );

  const savedRecordings = (accepts?: (recording: StoredRecording) => boolean) => (
    <EchoSavedRecordings
      userId={userId}
      biographyId={biographyId}
      accessToken={accessToken}
      speechLanguage={speechLanguage}
      accepts={accepts}
      autoResume={!accepts}
      onTranscript={onRecovered}
      onNotice={setNotice}
    />
  );
  /** Ciò che si era detto su questo riquadro e non è ancora arrivato. */
  const savedForPicked = savedRecordings(
    ({ context }) => !!context?.block && !!picked && sameBlock(context.block, picked)
  );
  const retry = recorder.canRetry && (
    <button type="button" className={button} onClick={recorder.retryFailed}>
      {t.echo.voiceRetryTranscription}
    </button>
  );

  const recordingHint = () => {
    switch (contextRef.current?.purpose) {
      case 'fix':
        return copy.fixAsk;
      case 'addTo':
        return copy.addToAsk;
      case 'retell':
        return picked?.story?.question || copy.retellAsk;
      case 'more':
        return draft?.question || copy.addToAsk;
      default:
        return question;
    }
  };

  const body = () => {
    if (state !== 'ready') {
      if (state === 'loading') {
        return panel(<Loader2 className="mx-auto h-10 w-10 animate-spin" aria-label={t.common.loading} />);
      }
      const text = { locked: copy.locked, aiOff: copy.aiOff, error: copy.loadFailed }[state];
      return (
        <>
          {panel(<h1 className={title}>{text}</h1>)}
          {actions(
            <>
              {state === 'error' ? (
                <button type="button" className={main} onClick={() => void load()}>
                  {t.dashboard.tryAgain}
                </button>
              ) : state === 'aiOff' ? (
                <button type="button" className={main} onClick={() => router.push('/settings')}>
                  {t.echo.goToSettings}
                </button>
              ) : null}
              <button type="button" className={button} onClick={() => router.push('/dashboard')}>
                {copy.backHome}
              </button>
            </>
          )}
        </>
      );
    }

    if (phase === 'recording') {
      return (
        <>
          {panel(
            <>
              <p>{recordingHint()}</p>
              <h1 tabIndex={-1} className={title}>
                {paused ? copy.paused : copy.listening}
              </h1>
              <div aria-hidden className="flex h-14 items-center gap-1.5">
                {[0.5, 0.8, 0.4, 1, 0.6, 0.9, 0.35, 0.75, 0.5].map((height, i) => (
                  <span
                    key={i}
                    className={cn(
                      'w-3 rounded-full bg-[#8a3a4a] dark:bg-[#e59aa9]',
                      !paused && 'motion-safe:animate-pulse'
                    )}
                    style={{ height: `${paused ? 12 : height * 100}%`, animationDelay: `${i * 170}ms` }}
                  />
                ))}
              </div>
              <p className="text-[1.5em] tabular-nums">{formatEchoClock(elapsed ?? 0)}</p>
              {contextRef.current?.purpose === 'fix' && picked && (
                <div className={words}>{shownText(picked, fix)}</div>
              )}
              <p>
                {(elapsed ?? 0) > ECHO_MAX_RECORDING_SECONDS - 60 ? copy.almostOver : copy.takeYourTime}
              </p>
            </>
          )}
          {actions(
            <>
              <button type="button" className={main} onClick={recorder.stop}>
                <Check aria-hidden className="h-[1.3em] w-[1.3em]" />
                {copy.finished}
              </button>
              <button type="button" className={button} onClick={recorder.togglePause}>
                {paused ? (
                  <Mic aria-hidden className="h-[1.3em] w-[1.3em]" />
                ) : (
                  <Pause aria-hidden className="h-[1.3em] w-[1.3em]" />
                )}
                {paused ? copy.resume : copy.pause}
              </button>
            </>
          )}
        </>
      );
    }

    if (audio.busy) {
      return (
        <>
          {panel(
            <>
              <h1 tabIndex={-1} className={title}>
                {t.audioImport.title}
              </h1>
              <p role="status">{audio.status}</p>
              <p>{t.audioImport.keepOpen}</p>
              <Loader2 aria-hidden className="h-10 w-10 animate-spin" />
            </>
          )}
          {actions(
            <button type="button" className={button} onClick={audio.cancel}>
              {t.common.cancel}
            </button>
          )}
        </>
      );
    }

    if (thinking) {
      return panel(
        <>
          <h1 tabIndex={-1} className={title}>
            {copy.fixWorking}
          </h1>
          <Loader2 aria-hidden className="h-10 w-10 animate-spin" />
        </>
      );
    }

    if (phase === 'transcribing') {
      return (
        <>
          {panel(
            <>
              <h1 tabIndex={-1} className={title}>
                {copy.writing}
              </h1>
              <p>{copy.writingDetail}</p>
              <Loader2 aria-hidden className="h-10 w-10 animate-spin" />
            </>
          )}
          {recorder.canPostpone &&
            actions(
              <button type="button" className={button} onClick={recorder.postpone}>
                {copy.writingLater}
              </button>
            )}
        </>
      );
    }

    switch (screen) {
      case 'start': {
        const finished = resumePoint(stories) === null;
        return (
          <>
            {panel(
              <>
                {subject && <p>{subject}</p>}
                <h1 tabIndex={-1} className={title}>
                  {finished
                    ? copy.allDone
                    : stories.length
                      ? copy.resumeTitle.replace('{theme}', sectionTitle(THEMES[point.theme]))
                      : memorial
                        ? copy.memorialFirstTitle
                        : copy.firstTitle}
                </h1>
                <p>
                  {finished
                    ? copy.allDoneDetail
                    : stories.length
                      ? copy.resumeDetail
                      : memorial
                        ? copy.memorialFirstDetail
                        : copy.firstDetail}
                </p>
                {savedRecordings()}
              </>
            )}
            {actions(
              <>
                {!finished && (
                  <button type="button" className={main} onClick={() => go('ask')}>
                    <Mic aria-hidden className="h-[1.3em] w-[1.3em]" />
                    {stories.length ? copy.continue : copy.begin}
                  </button>
                )}
                <button type="button" className={button} onClick={() => go('topics')}>
                  {copy.chooseTopic}
                </button>
                {hasText && (
                  <button type="button" className={button} disabled={saving} onClick={() => void openBook()}>
                    {copy.readStories}
                  </button>
                )}
              </>
            )}
          </>
        );
      }
      case 'ask':
        return (
          <>
            {panel(
              <>
                <p>{[subject, sectionTitle(THEMES[point.theme])].filter(Boolean).join(' · ')}</p>
                <h1 tabIndex={-1} className={title}>
                  {question}
                </h1>
                <button
                  type="button"
                  onClick={() => read(question, language)}
                  className="flex min-h-12 items-center gap-[0.5em] self-start rounded-xl border-2 border-current px-[0.8em] py-[0.3em] text-left"
                >
                  {readLabel(copy.listen)}
                </button>
                {savedRecordings()}
              </>
            )}
            {actions(
              <>
                <button
                  type="button"
                  className={main}
                  disabled={!canRecord}
                  onClick={() => record('new')}
                >
                  <Mic aria-hidden className="h-[1.3em] w-[1.3em]" />
                  {copy.tell}
                </button>
                {retry}
                <button type="button" className={button} onClick={() => askNext(point)}>
                  {copy.anotherQuestion}
                </button>
                <button type="button" className={button} onClick={() => go('topics')}>
                  {copy.changeTopic}
                </button>
                <button
                  type="button"
                  className={button}
                  disabled={!accessToken}
                  onClick={() => {
                    stopReading();
                    setSpeaking('no');
                    setNotice(null);
                    audioInputRef.current?.click();
                  }}
                >
                  <FileAudio aria-hidden className="h-[1.3em] w-[1.3em]" />
                  {t.audioImport.tellButton}
                </button>
                <input
                  ref={audioInputRef}
                  type="file"
                  accept={AUDIO_IMPORT_ACCEPT}
                  className="hidden"
                  aria-label={t.audioImport.tellButton}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) void audio.start(file, contextFor('new'));
                  }}
                />
              </>
            )}
          </>
        );
      case 'review':
        return (
          <>
            {panel(
              <>
                <h1 tabIndex={-1} className={title}>
                  {copy.yourWords}
                </h1>
                <div className={words}>{draft?.body}</div>
                {draft && savedRecordings(({ context }) => context?.draftId === draft.id)}
              </>
            )}
            {actions(
              <>
                <button type="button" className={main} disabled={saving} onClick={() => void keep()}>
                  {saving ? (
                    <Loader2 aria-hidden className="h-[1.3em] w-[1.3em] animate-spin" />
                  ) : (
                    <Check aria-hidden className="h-[1.3em] w-[1.3em]" />
                  )}
                  {copy.keep}
                </button>
                {retry}
                <button type="button" className={button} disabled={saving || !canRecord} onClick={() => record('more')}>
                  {copy.addMore}
                </button>
                <button type="button" className={button} disabled={saving} onClick={() => go('redo')}>
                  {copy.tellAgain}
                </button>
              </>
            )}
          </>
        );
      case 'redo':
        return (
          <>
            {panel(
              <>
                <h1 tabIndex={-1} className={title}>
                  {copy.redoTitle}
                </h1>
                <p>{copy.redoDetail}</p>
              </>
            )}
            {actions(
              <>
                <button type="button" className={main} onClick={() => go('review')}>
                  {copy.redoNo}
                </button>
                <button
                  type="button"
                  className={button}
                  onClick={() => {
                    const again = draft?.block;
                    changeDraft(null);
                    if (again) void openBook(reading);
                    else go('ask');
                  }}
                >
                  {copy.redoYes}
                </button>
              </>
            )}
          </>
        );
      case 'saved':
        return (
          <>
            {panel(
              <>
                <h1 tabIndex={-1} className={title}>
                  {copy.thanks}
                </h1>
                <p>{copy.savedDetail}</p>
              </>
            )}
            {actions(
              <>
                <button type="button" className={main} onClick={() => askNext(point)}>
                  <Mic aria-hidden className="h-[1.3em] w-[1.3em]" />
                  {copy.anotherQuestion}
                </button>
                <button type="button" className={button} onClick={() => router.push('/dashboard')}>
                  {copy.enoughToday}
                </button>
              </>
            )}
          </>
        );
      case 'themeDone':
        return (
          <>
            {panel(
              <>
                <h1 tabIndex={-1} className={title}>
                  {copy.themeDone}
                </h1>
                <p>{copy.themeDoneDetail.replace('{theme}', sectionTitle(THEMES[point.theme]))}</p>
              </>
            )}
            {actions(
              <button type="button" className={main} onClick={() => go('topics')}>
                {copy.chooseTopic}
              </button>
            )}
          </>
        );
      case 'topics':
        return (
          <div className="grid gap-2.5 px-4 pb-5 pt-2">
            <h1 tabIndex={-1} className={title}>
              {copy.topicsTitle}
            </h1>
            {THEMES.map((key, theme) => (
              <button
                key={key}
                type="button"
                className={cn(
                  button,
                  'justify-between text-left',
                  !prefs.contrast && FIELDS[theme % FIELDS.length]
                )}
                onClick={() => {
                  setPoint({ theme, question: 0 });
                  askNext({ theme, question: -1 });
                }}
              >
                <span>{sectionTitle(key)}</span>
                <span className="shrink-0 text-[0.8em]">
                  {copy.progress
                    .replace('{done}', String(answeredIn(theme, stories)))
                    .replace('{total}', String(QUESTIONS_PER_THEME))}
                </span>
              </button>
            ))}
          </div>
        );
      case 'read':
        return (
          <div className="grid gap-2.5 px-4 pb-5 pt-2">
            <h1 tabIndex={-1} className={title}>
              {copy.readTitle}
            </h1>
            {alert}
            <button
              type="button"
              className={cn(button, 'justify-start text-left')}
              onClick={() => {
                setReading(null);
                go('chapter');
              }}
            >
              {copy.wholeBook}
            </button>
            {book.map((chapter, i) => (
              <button
                key={`${i}-${chapter.title}`}
                type="button"
                className={cn(
                  button,
                  'justify-start text-left',
                  !prefs.contrast && FIELDS[i % FIELDS.length]
                )}
                onClick={() => {
                  setReading(chapter.title);
                  go('chapter');
                }}
              >
                {chapter.title || copy.openingText}
              </button>
            ))}
          </div>
        );
      case 'chapter': {
        const shown = reading === null ? book : book.filter((chapter) => chapter.title === reading);
        const next =
          reading === null ? undefined : book[book.findIndex((chapter) => chapter.title === reading) + 1];
        const spoken = shown
          .map((chapter) => [chapter.title, ...chapter.blocks.map(plainText)].filter(Boolean).join('.\n'))
          .join('\n');
        return (
          <>
            <div className="grid gap-4 px-4 pb-5 pt-2">
              {alert}
              {canRead && (
                <button type="button" className={button} onClick={() => read(spoken, textLanguage)}>
                  {readLabel(copy.readAloud)}
                </button>
              )}
              {shown.map((chapter, i) => (
                <section key={`${i}-${chapter.title}`} className="grid gap-4">
                  {i === 0 ? (
                    <h1 tabIndex={-1} className={title}>
                      {chapter.title || copy.openingText}
                    </h1>
                  ) : (
                    <h2 className={title}>{chapter.title || copy.openingText}</h2>
                  )}
                  {chapter.blocks.map((block, n) => (
                    <article key={block.story?.id ?? n} className="grid gap-2">
                      {block.story?.question && <p className="text-[0.9em]">{block.story.question}</p>}
                      <div className={words}>{plainText(block)}</div>
                      <button
                        type="button"
                        className="min-h-12 justify-self-start px-1 underline underline-offset-4"
                        onClick={() => {
                          setPicked(block);
                          go('change');
                        }}
                      >
                        {copy.change}
                      </button>
                    </article>
                  ))}
                </section>
              ))}
            </div>
            {actions(
              <button
                type="button"
                className={main}
                onClick={() => {
                  if (next) setReading(next.title);
                  go(next ? 'chapter' : 'start');
                }}
              >
                {next ? copy.nextChapter : copy.done}
              </button>
            )}
          </>
        );
      }
      case 'change':
        if (!picked) return null;
        return (
          <>
            {panel(
              <>
                <h1 tabIndex={-1} className={title}>
                  {copy.changeTitle}
                </h1>
                <div className={words}>{plainText(picked)}</div>
                {savedForPicked}
              </>
            )}
            {actions(
              <>
                <button
                  type="button"
                  className={main}
                  disabled={!canRecord}
                  onClick={() => {
                    if (blockSource(picked).length > CORRECTION_TEXT_MAX_CHARS) {
                      setNotice({ kind: 'error', text: copy.fixTooLong });
                    } else record('fix');
                  }}
                >
                  <Mic aria-hidden className="h-[1.3em] w-[1.3em]" />
                  {copy.fixError}
                </button>
                {retry}
                <button type="button" className={button} disabled={!canRecord} onClick={() => record('addTo')}>
                  {copy.addMore}
                </button>
                {picked.story && (
                  <>
                    <button type="button" className={button} disabled={!canRecord} onClick={() => record('retell')}>
                      {copy.tellAgain}
                    </button>
                    <button type="button" className={button} onClick={() => go('remove')}>
                      {copy.remove}
                    </button>
                  </>
                )}
              </>
            )}
          </>
        );
      case 'fix': {
        if (!picked || fix === null) return null;
        const changed = textChanges(plainText(picked), shownText(picked, fix));
        return changed.length ? (
          <>
            {panel(
              <>
                <h1 tabIndex={-1} className={title}>
                  {copy.fixTitle}
                </h1>
                {changed.map((change, i) => (
                  <dl key={i} className="grid gap-1 rounded-2xl bg-card p-[0.8em]">
                    <dt className="text-[0.85em]">{copy.fixBefore}</dt>
                    <dd className="font-serif">{change.before}</dd>
                    <dt className="pt-2 text-[0.85em]">{copy.fixAfter}</dt>
                    <dd className="font-serif">
                      {change.after.length
                        ? change.after.map(({ words: run, isNew }, n) => (
                            <Fragment key={n}>
                              {n > 0 && ' '}
                              {isNew ? (
                                <mark className="bg-transparent text-inherit underline decoration-[#8a3a4a] decoration-[0.12em] underline-offset-4 dark:decoration-[#e59aa9]">
                                  {run}
                                </mark>
                              ) : (
                                run
                              )}
                            </Fragment>
                          ))
                        : copy.fixRemoved}
                    </dd>
                  </dl>
                ))}
                {savedForPicked}
              </>
            )}
            {actions(
              <>
                <button type="button" className={main} disabled={saving} onClick={() => void applyChange(fix)}>
                  <Check aria-hidden className="h-[1.3em] w-[1.3em]" />
                  {copy.keep}
                </button>
                {retry}
                <button
                  type="button"
                  className={button}
                  disabled={saving || !canRecord}
                  onClick={() => record('fix')}
                >
                  <Mic aria-hidden className="h-[1.3em] w-[1.3em]" />
                  {copy.fixMore}
                </button>
                <button type="button" className={button} disabled={saving} onClick={leaveFix}>
                  {copy.fixLeave}
                </button>
              </>
            )}
          </>
        ) : (
          <>
            {panel(
              <>
                <h1 tabIndex={-1} className={title}>
                  {copy.fixNone}
                </h1>
                <p>{copy.fixAsk}</p>
                {savedForPicked}
              </>
            )}
            {actions(
              <>
                <button type="button" className={main} disabled={!canRecord} onClick={() => record('fix')}>
                  <Mic aria-hidden className="h-[1.3em] w-[1.3em]" />
                  {copy.fixAgain}
                </button>
                {retry}
                <button type="button" className={button} onClick={leaveFix}>
                  {copy.fixLeave}
                </button>
              </>
            )}
          </>
        );
      }
      case 'remove':
        return (
          <>
            {panel(
              <>
                <h1 tabIndex={-1} className={title}>
                  {copy.removeConfirm}
                </h1>
                {picked && <div className={words}>{plainText(picked)}</div>}
              </>
            )}
            {actions(
              <>
                <button type="button" className={main} disabled={saving} onClick={() => go('change')}>
                  {copy.removeNo}
                </button>
                <button type="button" className={button} disabled={saving} onClick={() => void applyChange(null)}>
                  {copy.removeYes}
                </button>
              </>
            )}
          </>
        );
      case 'settings':
        return (
          <>
            <div className="grid gap-2.5 px-4 pb-3 pt-2">
              <h1 tabIndex={-1} className={title}>
                {t.nav.settings}
              </h1>
              <p>{copy.modeTitle}</p>
              <button
                type="button"
                className={cn(button, !prefs.contrast && 'bg-brand-blue dark:bg-[#29414f]')}
                onClick={() => router.push(`/biography/${biographyId}/edit`)}
              >
                {copy.switchToExpert}
              </button>
              <p id="tell-size" className="pt-2">{copy.textSize}</p>
              <div role="group" aria-labelledby="tell-size" className="grid gap-2.5">
                {TEXT_SIZES.map((size, i) => (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={prefs.size === size}
                    className={cn(button, prefs.size === size && 'bg-foreground text-background dark:bg-foreground')}
                    onClick={() => changePrefs({ ...prefs, size })}
                  >
                    {[copy.sizeLarge, copy.sizeLarger, copy.sizeLargest][i]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-pressed={prefs.contrast}
                className={cn(button, prefs.contrast && 'bg-foreground text-background dark:bg-foreground')}
                onClick={() => changePrefs({ ...prefs, contrast: !prefs.contrast })}
              >
                {copy.contrast}
              </button>
            </div>
            {actions(
              <button type="button" className={main} onClick={() => go(backRef.current)}>
                {copy.done}
              </button>
            )}
          </>
        );
    }
  };

  const busy = phase !== 'idle' || audio.busy || thinking;
  const goBack = () => {
    const previous: Partial<Record<Screen, Screen>> = {
      redo: 'review',
      chapter: 'read',
      change: 'chapter',
      remove: 'change',
    };
    if (screen === 'fix') leaveFix();
    else go(previous[screen] ?? 'start');
  };
  // Dalla rilettura si esce solo verso la Home: le parole restano e si ritrovano al ritorno.
  const leaves = screen === 'start' || screen === 'review';
  const topButton = cn(button, 'min-h-12 w-auto text-[0.85em]');
  return (
    <div
      className={cn(
        'h-full leading-snug text-brand-ink dark:text-brand-beigeLight',
        prefs.contrast ? PLAIN : 'bg-background'
      )}
      style={{ fontSize: `${20 * prefs.size}px` }}
    >
      <div className="mx-auto flex h-full max-w-xl flex-col">
        <div className="flex min-h-16 shrink-0 items-center justify-between gap-2 px-3 py-2">
          {busy || state !== 'ready' || screen === 'settings' ? (
            <Logo height={44} />
          ) : (
            <button
              type="button"
              className={topButton}
              onClick={() => (leaves ? router.push('/dashboard') : goBack())}
            >
              {leaves ? t.nav.dashboard : copy.back}
            </button>
          )}
          {!busy && state === 'ready' && screen !== 'settings' && (
            <button
              type="button"
              className={topButton}
              onClick={() => {
                backRef.current = screen;
                go('settings');
              }}
            >
              {t.nav.settings}
            </button>
          )}
        </div>
        <div ref={scrollRef} className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {body()}
        </div>
      </div>
    </div>
  );
}
