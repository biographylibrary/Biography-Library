'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader, Send, SpellCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { useWorkInProgress } from '@/lib/work-in-progress';
import { useEchoChat } from '@/lib/echo/echo-chat-context';
import type { StoredRecording } from '@/lib/echo/recording-store';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { IconHint } from '@/components/ui/icon-hint';
import { EchoVoiceSession, type EchoVoiceNotice } from './EchoVoiceSession';
import { EchoRecordingBanner } from './EchoRecordingBanner';
import { EchoSavedRecordings } from './EchoSavedRecordings';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { EchoMessageContent } from './EchoMessageContent';
import {
  EchoSpeakingBanner,
  EchoStopSpeakingButton,
  EchoVoiceOutputButton,
} from './EchoSpeechControls';
import { EchoIcebreakers } from './EchoIcebreakers';
import { EchoDraftInsertPrompt } from './EchoDraftInsertPrompt';
import { EchoErrorAlert } from './EchoErrorAlert';
import { useEchoActivityStatus } from '@/lib/echo/use-echo-activity-status';
import { BIOGRAPHY_SECTIONS } from '@/lib/editor-constants';
import { classifyEditIntent, draftReplacesText } from '@/lib/echo/apply-draft';

function clipDraftMark(value: string): string {
  const clean = value.replace(/\s+/g, ' ').trim();
  if (clean.length <= 40) return clean || value.trim();
  return `${clean.slice(0, 39)}…`;
}

function instructionBeforeDraft(
  messages: { id: string; role: string; content: string }[],
  messageId: string
): string {
  const index = messages.findIndex((message) => message.id === messageId);
  const start = index < 0 ? messages.length - 1 : index - 1;
  for (let i = start; i >= 0; i--) {
    if (messages[i].role === 'user' && messages[i].content.trim()) return messages[i].content.trim();
  }
  return '';
}

const TOOL_SIZE = 'h-10 w-10 lg:h-8 lg:w-8';

/** Le registrazioni importate si riprendono dalla finestra di importazione, le correzioni da «Racconta». */
const belongsToEcho = (recording: StoredRecording) =>
  recording.fileName === undefined && !recording.context?.block;

interface EchoChatProps {
  className?: string;
  /** Same size as the biography text, on every screen. */
  fontSize?: number;
  onGrammarCheck?: () => void;
  grammarLoading?: boolean;
  grammarUnavailable?: string | null;
  /** Lingua del testo della biografia (BCP 47), per la trascrizione della voce. */
  speechLanguage?: string | null;
}

export function EchoChat({
  className,
  fontSize = 15,
  onGrammarCheck,
  grammarLoading = false,
  grammarUnavailable = null,
  speechLanguage = null,
}: EchoChatProps) {
  const { session } = useAuth();
  const { t } = useTranslation();
  const {
    messages,
    loading,
    historyLoading,
    error,
    input,
    setInput,
    orbState,
    voiceOutputEnabled,
    toggleVoiceOutput,
    stopSpeaking,
    sendMessage,
    reportOrbState,
    icebreakers,
    icebreakersVisible,
    scrollToMessageId,
    clearScrollToMessageId,
    hasMoreOlder,
    loadingOlder,
    loadOlderMessages,
    recallUsageGuide,
    pendingDraftCount,
    confirmInsertDraft,
    deferInsertDraft,
    expandInsertDraft,
    biographyId,
  } = useEchoChat();

  // La trascrizione arriva dopo: vale lo stato di adesso, non di quando si è premuto.
  useWorkInProgress(loading || input.trim() !== '');

  const latestRef = useRef({ loading, input, sendMessage, setInput });
  latestRef.current = { loading, input, sendMessage, setInput };
  /** Rimette nel campo un testo non arrivato, senza toccare quello già scritto. */
  const addToInput = useCallback((text: string) => {
    const now = latestRef.current;
    now.setInput(now.input.trim() ? `${now.input.trim()}\n\n${text}` : text);
  }, []);
  const handleTranscript = useCallback(
    async (text: string, { saved }: { saved: boolean }): Promise<boolean> => {
      const now = latestRef.current;
      // Echo sta ancora rispondendo: il racconto aspetta nel campo, sotto gli occhi di chi scrive.
      if (now.loading) addToInput(text);
      else if (!(await now.sendMessage(text))) {
        // Se c'è la copia sul telefono si riprova da lì: nel campo il racconto sarebbe doppio.
        if (saved) return false;
        addToInput(text);
      }
      return true;
    },
    [addToInput]
  );
  const handleRecovered = useCallback(
    (text: string) => handleTranscript(text, { saved: true }),
    [handleTranscript]
  );
  const sendInput = () => {
    if (loading || !input.trim()) return;
    setInput('');
    void sendMessage(input).then((sent) => {
      if (!sent) addToInput(input);
    });
  };

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const suppressAutoScrollUntilRef = useRef(0);
  const [highlightMessageId, setHighlightMessageId] = useState<string | null>(null);

  const sectionTitleFor = useCallback(
    (sectionKey?: string) => {
      if (!sectionKey) return '';
      if (sectionKey === 'freeflow') return t.onboardingTour.freeflowEditorTitle;
      return (
        t.sectionTitles[sectionKey as keyof typeof t.sectionTitles] ||
        BIOGRAPHY_SECTIONS.find((s) => s.key === sectionKey)?.title ||
        sectionKey
      );
    },
    [t.sectionTitles, t.onboardingTour.freeflowEditorTitle]
  );

  const [recordingElapsed, setRecordingElapsed] = useState<number | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<EchoVoiceNotice | null>(null);
  // Il cronometro arriva ogni 250 ms: si aggiorna lo stato solo al cambio di secondo.
  const handleRecordingElapsed = useCallback((seconds: number | null) => {
    setRecordingElapsed((prev) =>
      seconds === null || prev === null || Math.floor(prev) !== Math.floor(seconds) ? seconds : prev
    );
  }, []);

  const [pastOpen, setPastOpen] = useState(false);
  const recentCount = 4;
  const visibleMessages =
    pastOpen || messages.length <= recentCount ? messages : messages.slice(-recentCount);
  const hasHiddenPast = messages.length > visibleMessages.length;

  const scrollToBottom = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: 'auto',
    });
  }, [messages]);

  const scrollGuideIntoView = useCallback((messageId: string) => {
    const container = scrollContainerRef.current;
    const el = document.getElementById(`echo-message-${messageId}`);
    if (!container || !el) return false;

    const containerRect = container.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    container.scrollTo({
      top: container.scrollTop + (elRect.top - containerRect.top) - 8,
      behavior: 'smooth',
    });
    return true;
  }, []);

  useEffect(() => {
    if (scrollToMessageId) return;
    if (Date.now() < suppressAutoScrollUntilRef.current) return;
    const frame = requestAnimationFrame(() => scrollToBottom());
    return () => cancelAnimationFrame(frame);
  }, [messages, loading, historyLoading, icebreakersVisible, scrollToBottom, scrollToMessageId]);

  useEffect(() => {
    if (!scrollToMessageId) return;

    suppressAutoScrollUntilRef.current = Date.now() + 1500;
    setHighlightMessageId(scrollToMessageId);

    let attempts = 0;
    let highlightTimer: ReturnType<typeof setTimeout> | undefined;

    const tryScroll = () => {
      attempts += 1;
      if (scrollGuideIntoView(scrollToMessageId)) {
        clearScrollToMessageId();
        highlightTimer = setTimeout(() => setHighlightMessageId(null), 2000);
        return;
      }
      if (attempts < 8) {
        requestAnimationFrame(tryScroll);
      } else {
        clearScrollToMessageId();
      }
    };

    const frame = requestAnimationFrame(tryScroll);
    return () => {
      cancelAnimationFrame(frame);
      if (highlightTimer) clearTimeout(highlightTimer);
    };
  }, [scrollToMessageId, clearScrollToMessageId, scrollGuideIntoView]);

  const streamingMessage = messages.find((m) => m.streaming);
  const hasUserMessages = messages.some((m) => m.role === 'user');
  const activityStatus = useEchoActivityStatus({
    orbState,
    loading,
    historyLoading,
    loadingOlder,
    isStreaming: Boolean(streamingMessage),
    hasStreamContent: Boolean(streamingMessage?.content?.trim()),
    voiceOutputEnabled,
    hasUserMessages,
    copy: t.echo,
  });

  const icebreakersBlock = icebreakersVisible ? (
    <EchoIcebreakers
      hint={t.echo.icebreakerHint}
      guideHint={t.echo.icebreakerGuideHint}
      items={icebreakers}
      onSelect={(line) => void sendMessage(line)}
      onRecallUsageGuide={recallUsageGuide}
    />
  ) : null;

  return (
    <div className={cn('flex flex-col min-h-0', className)}>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {activityStatus}
      </p>

      {pendingDraftCount > 0 && (
        <div className="mb-2 mx-3 px-3 py-1.5 rounded-lg bg-primary/10 border border-border text-xs text-primary shrink-0">
          {t.echo.insertDraftPendingBadge.replace('{count}', String(pendingDraftCount))}
        </div>
      )}

      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto px-3 pt-1 pb-1 space-y-3"
      >
        {historyLoading && messages.length === 0 && (
          <div className="flex justify-center py-8">
            <Loader className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        )}
        {hasHiddenPast && !historyLoading && (
          <div className="flex justify-center pb-2">
            <button
              type="button"
              className="text-xs text-muted-foreground hover:text-foreground underline-offset-2 hover:underline"
              onClick={() => setPastOpen(true)}
            >
              {t.echo.earlierConversations}
            </button>
          </div>
        )}
        {pastOpen && hasMoreOlder && !historyLoading && (
          <div className="flex justify-center pb-2">
            <button
              type="button"
              className="text-xs text-muted-foreground hover:text-foreground underline-offset-2 hover:underline disabled:opacity-50"
              disabled={loadingOlder}
              onClick={() => void loadOlderMessages()}
            >
              {loadingOlder ? t.echo.loadingOlderMessages : t.echo.loadOlderMessages}
            </button>
          </div>
        )}
        {!historyLoading && messages.length === 0 && (
          <div className="space-y-1 py-3">{icebreakersBlock}</div>
        )}
        {visibleMessages.map((m) => {
          if (m.streaming && m.role === 'assistant' && !m.content?.trim() && !m.pendingDraft) {
            return null;
          }
          return (
          <div
            key={m.id}
            id={`echo-message-${m.id}`}
            style={{ ['--writing-size' as string]: `${fontSize}px`, lineHeight: 1.5 }}
            className={cn(
              'rounded-lg px-3 py-2 max-w-[90%] scroll-mt-1 text-[length:var(--writing-size)] max-sm:!text-[length:calc(var(--writing-size)*0.85)]',
              m.role === 'user'
                ? 'ml-auto bg-brand-greenLight text-brand-ink dark:bg-brand-greenLight/25 dark:text-brand-greenLight'
                : m.isUsageGuide
                  ? cn(
                      'mr-auto border border-border bg-primary/5 text-foreground',
                      highlightMessageId === m.id && 'bg-primary/10'
                    )
                  : 'mr-auto bg-muted text-foreground'
            )}
          >
            {m.role === 'assistant' ? (
              <>
                <EchoMessageContent content={m.content} />
                {m.pendingDraft && (() => {
                  const intent = classifyEditIntent(instructionBeforeDraft(messages, m.id));
                  const replaceAll =
                    Boolean(m.pendingDraft.replaceAll && m.pendingDraft.replaceText) ||
                    intent === 'dashes_to_commas';
                  const replaceOne = !replaceAll && draftReplacesText(m.pendingDraft, intent);
                  return (
                  <EchoDraftInsertPrompt
                    sectionTitle={sectionTitleFor(m.pendingDraft.sectionKey)}
                    cardTitle={
                      replaceAll
                        ? t.echo.insertDraftReplaceAllCardTitle.replace(
                            '{from}',
                            clipDraftMark(m.pendingDraft.replaceText || '—')
                          )
                        : replaceOne
                          ? t.echo.insertDraftReplaceCardTitle
                          : t.echo.insertDraftCardTitle.replace(
                              '{section}',
                              sectionTitleFor(m.pendingDraft.sectionKey)
                            )
                    }
                    cardSubtitle={
                      replaceAll
                        ? t.echo.insertDraftReplaceAllCardSubtitle
                            .replace('{from}', clipDraftMark(m.pendingDraft.replaceText || '—'))
                            .replace('{to}', clipDraftMark(m.pendingDraft.draftText || ','))
                        : replaceOne
                          ? t.echo.insertDraftReplaceCardSubtitle
                          : t.echo.insertDraftCardSubtitle
                    }
                    confirmLabel={
                      replaceAll
                        ? t.echo.insertDraftReplaceAllConfirm
                        : replaceOne
                          ? t.echo.insertDraftReplaceConfirm
                          : t.echo.insertDraftConfirm
                    }
                    laterLabel={t.echo.insertDraftLater}
                    showPreviewLabel={t.echo.insertDraftShowPreview}
                    hidePreviewLabel={t.echo.insertDraftHidePreview}
                    readyLabel={t.echo.insertDraftReady}
                    replacedText={replaceOne ? m.pendingDraft.replaceText : undefined}
                    replacedLabel={t.echo.insertDraftReplacedLabel}
                    preview={m.pendingDraft.draftText}
                    deferred={m.draftDeferred}
                    applying={m.applyingDraft}
                    inserted={m.draftInserted}
                    insertError={m.draftInsertError}
                    onConfirm={() => void confirmInsertDraft(m.id)}
                    onDefer={() => deferInsertDraft(m.id)}
                    onExpand={() => expandInsertDraft(m.id)}
                  />
                  );
                })()}
              </>
            ) : (
              <span className="whitespace-pre-wrap">{m.content}</span>
            )}
            {m.streaming && m.content?.trim() ? (
              <Loader className="inline h-3 w-3 ml-1 animate-spin" />
            ) : null}
          </div>
          );
        })}
        {error && (
          <div className="px-2 py-1">
            <EchoErrorAlert raw={error} />
          </div>
        )}
        {voiceNotice && (
          <div className="px-2 py-1">
            <Alert
              variant={voiceNotice.kind === 'error' ? 'destructive' : 'info'}
              data-testid="echo-voice-notice"
            >
              <AlertDescription>{voiceNotice.text}</AlertDescription>
            </Alert>
          </div>
        )}
        {!historyLoading && !loading && icebreakersVisible && messages.length > 0 && (
          <div className="px-1">{icebreakersBlock}</div>
        )}
      </div>

      {loading && !streamingMessage?.content?.trim() && (
        <div className="flex items-center gap-2 shrink-0 px-3 py-1.5 text-sm text-muted-foreground">
          <Loader className="h-3.5 w-3.5 animate-spin shrink-0" />
          <span>{activityStatus}</span>
        </div>
      )}

      {session?.user?.id && biographyId && recordingElapsed === null && (
        <div className="shrink-0 px-3">
          <EchoSavedRecordings
            userId={session.user.id}
            biographyId={biographyId}
            accessToken={session.access_token}
            speechLanguage={speechLanguage}
            disabled={loading}
            accepts={belongsToEcho}
            onTranscript={handleRecovered}
            onNotice={setVoiceNotice}
          />
        </div>
      )}

      {recordingElapsed !== null && (
        <div className="shrink-0 px-3 py-1">
          <EchoRecordingBanner elapsedSeconds={recordingElapsed} />
        </div>
      )}

      {orbState === 'speaking' && (
        <div className="shrink-0 px-3">
          <EchoSpeakingBanner onStopSpeaking={stopSpeaking} />
        </div>
      )}

      <div className="border-t border-border shrink-0 min-w-0 flex flex-col-reverse gap-1.5 px-2 py-2 lg:grid lg:grid-cols-[auto_1fr] lg:items-stretch">
        <div className="flex gap-2 lg:flex-col lg:gap-1 [&>*:last-child]:ml-auto lg:[&>*:last-child]:ml-0">
          <EchoVoiceSession
            speechLanguage={speechLanguage}
            accessToken={session?.access_token}
            disabled={loading}
            userId={session?.user?.id}
            biographyId={biographyId}
            onTranscript={handleTranscript}
            onRecordingElapsed={handleRecordingElapsed}
            onNotice={setVoiceNotice}
            onOrbStateChange={reportOrbState}
            className={TOOL_SIZE}
          />
          {orbState === 'speaking' && (
            <EchoStopSpeakingButton onStopSpeaking={stopSpeaking} className={TOOL_SIZE} />
          )}
          <EchoVoiceOutputButton
            voiceOutputEnabled={voiceOutputEnabled}
            onToggleVoiceOutput={toggleVoiceOutput}
            className={TOOL_SIZE}
          />
          {onGrammarCheck && (
            <IconHint label={grammarUnavailable || t.editor.checkGrammar}>
              <Button
                type="button"
                size="icon"
                variant="outline"
                data-testid="echo-grammar-btn"
                title={grammarUnavailable || t.editor.checkGrammar}
                aria-label={grammarUnavailable || t.editor.checkGrammar}
                disabled={loading || grammarLoading || Boolean(grammarUnavailable)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={grammarUnavailable ? undefined : onGrammarCheck}
                className={cn('shrink-0 rounded-md', TOOL_SIZE)}
              >
                {grammarLoading ? (
                  <Loader className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <SpellCheck className="h-3.5 w-3.5" />
                )}
              </Button>
            </IconHint>
          )}
          <IconHint label={t.conversation.send}>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className={cn(
              'group shrink-0 rounded-md border border-brand-ink',
              TOOL_SIZE,
              'bg-brand-blue text-brand-ink',
              'enabled:hover:bg-brand-ink enabled:hover:border-brand-ink enabled:hover:text-brand-paper',
              'enabled:active:bg-brand-ink/90 enabled:active:text-brand-paper',
              'disabled:opacity-100 disabled:cursor-not-allowed',
              'dark:bg-brand-blue/30 dark:text-brand-beigeLight dark:border-brand-beigeLight/80',
              'dark:enabled:hover:bg-brand-ink dark:enabled:hover:border-brand-ink dark:enabled:hover:text-brand-beigeLight'
            )}
            disabled={loading || !input.trim()}
            onClick={sendInput}
            aria-label={t.conversation.send}
          >
            <Send className="h-3.5 w-3.5" />
          </Button>
          </IconHint>
        </div>
        <textarea
          ref={inputRef}
          data-tour-id="echo-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendInput();
            }
          }}
          placeholder={t.echo.inputPlaceholder}
          rows={1}
          style={{ ['--writing-size' as string]: `${fontSize}px`, lineHeight: 1.5 }}
          className="h-11 min-h-0 min-w-0 resize-none rounded-md border bg-background px-3 py-2 overflow-y-auto text-[length:var(--writing-size)] max-sm:!text-[length:calc(var(--writing-size)*0.85)] lg:h-full"
          disabled={loading}
        />
      </div>
    </div>
  );
}
