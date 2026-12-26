'use client';

import { useEffect, useState } from 'react';
import { isMobileEditorLayout, OPEN_ECHO_PANEL_EVENT } from '@/lib/onboarding/tour-mobile';
import { EchoChat } from './EchoChat';
import { EchoPanelBar, type EchoPanelSize } from './EchoPanelBar';
import { EchoAiDisabledNotice } from './EchoAiDisabledNotice';
import { EditorPeek } from './EditorPeek';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { cn } from '@/lib/utils';

interface GuidedSectionWorkspaceProps {
  biographyId: string;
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
  /** False sulle edizioni: nessun pannello Echo sotto il foglio. */
  showEcho?: boolean;
  highlightChange?: { id: number; text: string } | null;
  undoLastChange?: { label: string; hint: string; onUndo: () => void };
}

export function GuidedSectionWorkspace({
  biographyId,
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
