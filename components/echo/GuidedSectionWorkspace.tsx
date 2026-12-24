'use client';

import { useEffect, useState } from 'react';
import { isMobileEditorLayout, OPEN_ECHO_PANEL_EVENT } from '@/lib/onboarding/tour-mobile';
import { EchoChat } from './EchoChat';
import { EchoPanelBar, type EchoPanelSize } from './EchoPanelBar';
import { EchoAiDisabledNotice } from './EchoAiDisabledNotice';
import { EditorPeek } from './EditorPeek';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { BIOGRAPHY_SECTIONS } from '@/lib/editor-constants';
import { Button } from '@/components/ui/button';
import { CircleCheck as CheckCircle2, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconHint } from '@/components/ui/icon-hint';

interface GuidedSectionWorkspaceProps {
  biographyId: string;
  activeSection: string;
  sectionText: string;
  onSectionTextChange: (html: string) => void;
  editorFontSize?: number;
  onEditorFontSizeChange?: (size: number) => void;
  onOpenLanguage?: () => void;
  textLanguageName?: string;
  /** Lingua del testo (BCP 47): è quella che Echo si aspetta di sentire. */
  textLanguageTag?: string | null;
  isPublished?: boolean;
  /**
   * Preferenza IA del profilo. `null` = ancora in lettura (né riquadro né chat).
   * `false` = riquadro informativo; `true` = EchoChat completo.
   */
  aiEnabled?: boolean | null;
  aiUsageRefresh?: number;
  aiLoading?: boolean;
  onGrammarCheck?: () => void;
  grammarUnavailable?: string | null;
  onMarkComplete?: () => void;
  isCompleted?: boolean;
  /** One sheet: no preset section title above the text. */
  documentMode?: boolean;
  /** False sulle edizioni: nessun pannello Echo sotto il foglio. */
  showEcho?: boolean;
  highlightChange?: { id: number; text: string } | null;
  undoLastChange?: { label: string; hint: string; onUndo: () => void };
}

export function GuidedSectionWorkspace({
  biographyId,
  activeSection,
  sectionText,
  onSectionTextChange,
  editorFontSize,
  onEditorFontSizeChange,
  onOpenLanguage,
  textLanguageName,
  textLanguageTag = null,
  isPublished,
  aiEnabled,
  aiUsageRefresh,
  aiLoading,
  onGrammarCheck,
  grammarUnavailable = null,
  onMarkComplete,
  isCompleted = false,
  documentMode = false,
  showEcho = true,
  highlightChange,
  undoLastChange,
}: GuidedSectionWorkspaceProps) {
  const { t } = useTranslation();
  const [echoOpen, setEchoOpen] = useState(true);
  const [echoSize, setEchoSize] = useState<EchoPanelSize>('half');

  useEffect(() => {
    if (!showEcho) return;
    const open = () => setEchoOpen(true);
    window.addEventListener(OPEN_ECHO_PANEL_EVENT, open);
    return () => window.removeEventListener(OPEN_ECHO_PANEL_EVENT, open);
  }, [showEcho]);

  const sectionTitle =
    t.sectionTitles[activeSection as keyof typeof t.sectionTitles] ||
    BIOGRAPHY_SECTIONS.find((s) => s.key === activeSection)?.title ||
    activeSection;

  const echoBar = (
    <EchoPanelBar
      title={t.echo.assistantBar}
      open={echoOpen}
      size={echoSize}
      onOpenChange={setEchoOpen}
      onSizeChange={setEchoSize}
    />
  );

  return (
    <div className="flex flex-col h-full min-h-0">
      {!documentMode && (
      <div className="flex items-center justify-between px-3 h-12 border-b border-border shrink-0 gap-2">
        <h2
          className="truncate flex-1 min-w-0 text-primary"
          style={{
            fontFamily: "'Noto Serif', Georgia, serif",
            fontWeight: 400,
            fontSize: '1.0625rem',
            lineHeight: '1.2',
            fontSynthesis: 'none',
          }}
        >
          {sectionTitle}
        </h2>
        {!isPublished && onMarkComplete && (
            <IconHint
              label={isCompleted ? t.status.markIncomplete : t.status.markComplete}
              maxWidth={639}
            >
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={cn(
                'h-8 gap-1 shrink-0 text-xs px-2.5 border bg-transparent',
                'text-brand-ink border-brand-ink',
                'active:bg-brand-blue active:border-brand-blue/60 active:text-brand-ink',
                'dark:text-brand-beigeLight dark:border-brand-beigeLight/30',
                'dark:active:bg-brand-blue/30 dark:active:border-brand-blue/40',
                isCompleted && 'border-primary/60 text-primary'
              )}
              onClick={onMarkComplete}
              title={isCompleted ? t.status.sectionCompletedHint : t.status.markCompleteWhenFinished}
            >
              {isCompleted ? (
                <RotateCcw className="h-3.5 w-3.5" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {isCompleted ? t.status.markIncomplete : t.status.markComplete}
              </span>
            </Button>
            </IconHint>
          )}
      </div>
      )}

      <div
        data-tour-id="edit-section-btn"
        className="flex-1 min-h-0 overflow-hidden"
        onClick={(e) => {
          // Sul telefono, chi tocca il testo per scrivere ha bisogno di tutto lo spazio.
          const writing = (e.target as HTMLElement).closest('[contenteditable="true"]');
          if (writing && isMobileEditorLayout()) setEchoOpen(false);
        }}
      >
        <EditorPeek
          text={sectionText}
          onTextChange={onSectionTextChange}
          biographyId={biographyId}
          editorFontSize={editorFontSize}
          onEditorFontSizeChange={onEditorFontSizeChange}
          onOpenLanguage={onOpenLanguage}
          textLanguageName={textLanguageName}
          isPublished={isPublished}
          aiEnabled={aiEnabled === true}
          aiUsageRefresh={aiUsageRefresh}
          highlightChange={highlightChange}
          undoLastChange={undoLastChange}
        />
      </div>

      {showEcho && (
        <div
          data-tour-id="echo-panel"
          className={cn(
            'shrink-0 flex flex-col',
            echoOpen &&
              aiEnabled !== null &&
              echoSize === 'half' &&
              'h-[min(42vh,340px)] min-h-[220px] lg:h-[min(52vh,640px)] lg:min-h-[360px]'
          )}
          style={
            echoOpen && aiEnabled !== null && echoSize !== 'half'
              ? { height: echoSize === 'full' ? '100%' : echoSize, maxHeight: '100%' }
              : undefined
          }
        >
          {echoBar}
          {aiEnabled === true ? (
            <EchoChat
              className={cn('min-h-0', echoOpen ? 'flex-1' : 'hidden')}
              headerLayout="horizontal"
              showOrb
              fontSize={editorFontSize ?? 15}
              onGrammarCheck={isPublished ? undefined : onGrammarCheck}
              grammarLoading={aiLoading}
              grammarUnavailable={grammarUnavailable}
              speechLanguage={textLanguageTag}
            />
          ) : aiEnabled === false && echoOpen ? (
            <div className="flex-1 min-h-0 overflow-auto p-3" data-testid="echo-ai-disabled-body">
              <EchoAiDisabledNotice />
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
