'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { RichTextEditor } from './rich-text-editor';
import { useTranslation } from '@/lib/i18n/i18n-context';
import {
  Lock,
  FileCheck,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import { BiographySectionBody } from '@/components/biography/BiographySectionBody';

interface FinalVersionEditorProps {
  content: string;
  onContentChange: (content: string) => void;
  biographyId: string;
  /** Perché il testo non si può scrivere; `null` se si può. */
  lockedNotice: string | null;
  /** Il passo successivo; assente quando lo guida la pagina (bozza PDF). */
  onStartPdf?: () => void;
  editorFontSize?: number;
  onRevertToDraft?: () => void;
  startPdfPending?: boolean;
  aiEnabled?: boolean;
  aiUsageRefresh?: number;
}

export function FinalVersionEditor({
  content,
  onContentChange,
  biographyId,
  lockedNotice,
  onStartPdf,
  editorFontSize = 16,
  onRevertToDraft,
  startPdfPending = false,
  aiEnabled,
  aiUsageRefresh,
}: FinalVersionEditorProps) {
  const { t } = useTranslation();
  const isLocked = lockedNotice !== null;

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="border-b border-border px-6 py-4 bg-gradient-to-r from-primary/5 to-primary/10">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="min-w-0">
            <h2 className="text-2xl text-foreground flex items-center gap-2">
              {isLocked && <Lock className="h-5 w-5 text-primary" />}
              {t.editor.finalVersionTitle}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {lockedNotice ?? t.editor.finalVersionHint}
            </p>
          </div>

          {!isLocked && onStartPdf && (
            <div className="flex items-center gap-2 flex-wrap shrink-0">
              {onRevertToDraft && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onRevertToDraft}
                  className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t.editor.finalVersionBack}
                </Button>
              )}
              <Button
                onClick={onStartPdf}
                size="sm"
                className="gap-2"
                disabled={startPdfPending || !content || content.trim().length < 100}
              >
                {startPdfPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileCheck className="h-4 w-4" />
                )}
                {t.editor.publicationStartPdfButton}
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-6">
        <Card className="max-w-4xl mx-auto p-6">
          {isLocked ? (
            <BiographySectionBody text={content} />
          ) : (
            <RichTextEditor
              content={content}
              onChange={onContentChange}
              biographyId={biographyId}
              placeholder={t.editor.finalVersionPlaceholder}
              editorFontSize={editorFontSize}
              aiEnabled={aiEnabled}
              aiUsageRefresh={aiUsageRefresh}
            />
          )}
        </Card>
      </div>
    </div>
  );
}
