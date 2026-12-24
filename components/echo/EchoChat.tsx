'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader, Send, SpellCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { useWorkInProgress } from '@/lib/work-in-progress';
import { useEchoChat } from '@/lib/echo/echo-chat-context';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { IconHint } from '@/components/ui/icon-hint';
import { EchoAvatar } from './EchoAvatar';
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

export type { EchoChatMessage } from '@/lib/echo/echo-chat-context';

export interface EchoChatProps {
  className?: string;
  emptyState?: string;
  loadHistory?: boolean;
  showOrb?: boolean;
  orbSize?: 'sm' | 'md' | 'lg' | 'xl';
  /** Compact horizontal header (icon + name side by side) for guided editor workspace. */
  headerLayout?: 'vertical' | 'horizontal';
  voiceEnabled?: boolean;
  compact?: boolean;
  /** When false, the conversation is hidden and only the composer stays. */
  conversationOpen?: boolean;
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
  emptyState,
  showOrb = true,
  orbSize = 'lg',
  headerLayout = 'vertical',
  voiceEnabled = true,
  compact = false,
  conversationOpen = true,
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
    activeSectionLabel,
    dismissSectionLabel,
    reportOrbState,
    icebreakers,
    icebreakersVisible,
    scrollToMessageId,
    clearScrollToMessageId,
    hasMoreOlder,
    loadingOlder,
    loadOlderMessages,
    recallUsageGuide,
    canInsertInEditor,
    pendingDraftCount,
    confirmInsertDraft,
    deferInsertDraft,
    expandInsertDraft,
    activeSection,
    biographyId,
  } = useEchoChat();

  // La trascrizione arriva dopo: vale lo stato di adesso, non di quando si è premuto.
  useWorkInProgress(loading || input.trim() !== '');

  const latestRef = useRef({ loading, input, sendMessage, setInput });
  latestRef.current = { loading, input, sendMessage, setInput };
  const handleTranscript = useCallback((text: string) => {
    const now = latestRef.current;
    if (now.loading) {
      // Echo sta ancora rispondendo: il racconto aspetta nel campo, non si perde.
      now.setInput(now.input.trim() ? `${now.input.trim()}\n\n${text}` : text);
      return;
    }
    void now.sendMessage(text).then((sent) => {
      // La copia sul telefono non c'è più: se l'invio fallisce il racconto torna nel campo.
      if (!sent) latestRef.current.setInput(text);
    });
  }, []);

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

  const orbStatusText =
    orbState === 'listening'
      ? t.echo.statusListening
      : orbState === 'speaking'
        ? t.echo.statusSpeaking
        : orbState === 'thinking'
          ? t.echo.statusThinking
          : undefined;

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

  const flushChrome = headerLayout === 'horizontal' && !compact;

  const icebreakersBlock = icebreakersVisible ? (
    <EchoIcebreakers
      hint={t.echo.icebreakerHint}
      guideHint={t.echo.icebreakerGuideHint}
      items={icebreakers}
      onSelect={(line) => void sendMessage(line)}
      onRecallUsageGuide={recallUsageGuide}
      centered={!!emptyState}
    />
  ) : null;

  return (
    <div className={cn('flex flex-col min-h-0', className)}>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {activityStatus}
      </p>

      {conversationOpen && showOrb && !compact && headerLayout !== 'horizontal' && (
        <div className="flex justify-center py-4 shrink-0">
          <EchoAvatar state={orbState} size={orbSize} statusText={orbStatusText} />
        </div>
      )}

      {conversationOpen && compact && showOrb && (
        <div className="flex items-center gap-2 px-1 py-1.5 shrink-0 border-b border-border">
          <EchoAvatar state={orbState} size="sm" />
          {orbStatusText && (
            <span className="text-xs text-muted-foreground truncate">{orbStatusText}</span>
          )}
          {pendingDraftCount > 0 && (
            <span className="ml-auto text-[10px] uppercase tracking-wide text-primary bg-primary/10 px-1.5 py-0.5 rounded shrink-0">
              {t.echo.insertDraftPendingBadge.replace('{count}', String(pendingDraftCount))}
            </span>
          )}
        </div>
      )}

      {conversationOpen && !compact && pendingDraftCount > 0 && (
        <div
          className={cn(
            'mb-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-border text-xs text-primary shrink-0',
            flushChrome ? 'mx-3' : 'mx-2'
          )}
        >
          {t.echo.insertDraftPendingBadge.replace('{count}', String(pendingDraftCount))}
        </div>
      )}

      {conversationOpen && activeSectionLabel && !compact && (
        <div
          className={cn(
            'mb-2 px-3 py-2 rounded-lg bg-muted/60 border border-border text-xs text-muted-foreground shrink-0 flex items-center justify-between gap-2 min-w-0 overflow-hidden',
            flushChrome ? 'mx-3' : 'mx-2'
          )}
        >
          <span className="min-w-0 flex-1 truncate">
            {t.echo.activeSectionContext.replace('{section}', activeSectionLabel)}
          </span>
          <button
            type="button"
            className="text-[10px] uppercase tracking-wide hover:text-foreground shrink-0"
            onClick={dismissSectionLabel}
          >
            {t.common.close}
          </button>
        </div>
      )}

      {conversationOpen && <div
        ref={scrollContainerRef}
        className={cn(
          'flex-1 min-h-0 overflow-y-auto pt-1 pb-1 space-y-2',
          flushChrome ? 'px-3' : 'px-2',
          compact ? 'max-h-24' : 'space-y-3'
        )}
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
        {!historyLoading && messages.length === 0 && !compact && (
          <div className={cn('space-y-1', emptyState ? 'py-6' : 'py-3')}>
            {emptyState && (
              <p className="text-sm text-muted-foreground text-center">{emptyState}</p>
            )}
            {icebreakersBlock}
          </div>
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
                {canInsertInEditor && m.pendingDraft && (() => {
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
                    sectionMismatchWarning={
                      activeSection &&
                      activeSection !== 'freeflow' &&
                      m.pendingDraft.sectionKey !== 'freeflow' &&
                      m.pendingDraft.sectionKey !== activeSection
                        ? t.echo.insertDraftSectionMismatch.replace(
                            '{section}',
                            sectionTitleFor(m.pendingDraft.sectionKey)
                          )
                        : undefined
                    }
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
        {!historyLoading && !loading && icebreakersVisible && messages.length > 0 && !compact && (
          <div className="px-1">{icebreakersBlock}</div>
        )}
      </div>}

      {loading && !streamingMessage?.content?.trim() && (
        <div
          className={cn(
            'flex items-center gap-2 shrink-0 py-1.5 text-sm text-muted-foreground',
            flushChrome ? 'px-3' : 'px-2'
          )}
        >
          <Loader className="h-3.5 w-3.5 animate-spin shrink-0" />
          <span>{activityStatus}</span>
        </div>
      )}

      {voiceEnabled && session?.user?.id && biographyId && recordingElapsed === null && (
        <div className={cn('shrink-0', flushChrome ? 'px-3' : 'px-2')}>
          <EchoSavedRecordings
            userId={session.user.id}
            biographyId={biographyId}
            accessToken={session.access_token}
            speechLanguage={speechLanguage}
            disabled={loading}
            onTranscript={handleTranscript}
            onNotice={setVoiceNotice}
          />
        </div>
      )}

      {recordingElapsed !== null && (
        <div className={cn('shrink-0 py-1', flushChrome ? 'px-3' : 'px-2')}>
          <EchoRecordingBanner elapsedSeconds={recordingElapsed} />
        </div>
      )}

      {orbState === 'speaking' && !compact && (
        <div className={cn('shrink-0', flushChrome && 'px-3')}>
          <EchoSpeakingBanner onStopSpeaking={stopSpeaking} />
        </div>
      )}

      <div
        className={cn(
          'border-t border-border shrink-0 min-w-0',
          flushChrome ? 'flex flex-col-reverse gap-1.5 px-2 py-2 lg:grid lg:grid-cols-[auto_1fr] lg:items-stretch' : 'flex items-end gap-2',
          !flushChrome && (compact ? 'px-2 pt-2 mt-1' : 'px-2 pt-3 mt-2')
        )}
      >
        <div className={cn(flushChrome
                ? 'flex gap-2 lg:flex-col lg:gap-1 [&>*:last-child]:ml-auto lg:[&>*:last-child]:ml-0'
                : 'contents')}>
          {voiceEnabled && (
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
              className={flushChrome ? 'h-10 w-10 lg:h-8 lg:w-8' : 'h-11 w-11'}
            />
          )}
          {voiceEnabled && (
            <>
              {orbState === 'speaking' && !compact && (
                <EchoStopSpeakingButton
                  onStopSpeaking={stopSpeaking}
                  compact={compact}
                  className={cn(flushChrome ? 'h-10 w-10 lg:h-8 lg:w-8' : 'max-sm:hidden')}
                />
              )}
              <EchoVoiceOutputButton
                voiceOutputEnabled={voiceOutputEnabled}
                onToggleVoiceOutput={toggleVoiceOutput}
                compact={compact}
                className={flushChrome ? 'h-10 w-10 lg:h-8 lg:w-8' : undefined}
              />
            </>
          )}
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
                className={cn(
                  'shrink-0 rounded-md',
                  flushChrome ? 'h-10 w-10 lg:h-8 lg:w-8' : 'h-11 w-11'
                )}
              >
                {grammarLoading ? (
                  <Loader className={cn(flushChrome ? 'h-3.5 w-3.5' : 'h-4 w-4', 'animate-spin')} />
                ) : (
                  <SpellCheck className={flushChrome ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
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
              flushChrome ? 'h-10 w-10 lg:h-8 lg:w-8' : 'h-11 w-11',
              'bg-brand-blue text-brand-ink',
              'enabled:hover:bg-brand-ink enabled:hover:border-brand-ink enabled:hover:text-brand-paper',
              'enabled:active:bg-brand-ink/90 enabled:active:text-brand-paper',
              'disabled:opacity-100 disabled:cursor-not-allowed',
              'dark:bg-brand-blue/30 dark:text-brand-beigeLight dark:border-brand-beigeLight/80',
              'dark:enabled:hover:bg-brand-ink dark:enabled:hover:border-brand-ink dark:enabled:hover:text-brand-beigeLight'
            )}
            disabled={loading || !input.trim()}
            onClick={() => void sendMessage(input)}
            aria-label={t.conversation.send}
          >
            <Send className={flushChrome ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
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
              void sendMessage(input);
            }
          }}
          placeholder={t.echo.inputPlaceholder}
          rows={flushChrome ? 1 : 2}
          style={{ ['--writing-size' as string]: `${fontSize}px`, lineHeight: 1.5 }}
          className={cn(
            'min-w-0 rounded-md border bg-background px-3 py-2 overflow-y-auto text-[length:var(--writing-size)] max-sm:!text-[length:calc(var(--writing-size)*0.85)]',
            flushChrome ? 'h-11 min-h-0 resize-none lg:h-full' : 'flex-1 resize-y min-h-14 max-h-40'
          )}
          disabled={loading}
        />
      </div>
    </div>
  );
}
