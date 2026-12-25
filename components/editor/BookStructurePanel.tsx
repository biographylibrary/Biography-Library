'use client';

import { useState, useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import {
  archiveMarkdownToEditorHtml,
  archiveTiptapExtensions,
} from '@/lib/editor-archive-tiptap';
import {
  htmlToArchiveMarkdown,
  normalizeArchiveMarkdown,
} from '@/lib/archive-markdown';
import { cleanEditorIncomingHtml } from '@/lib/editor-content-clean';
import { handleArchivePasteEvent } from '@/lib/editor-paste';
import { editorLoadMatchesStored } from '@/lib/editor-load-guard';
import { nfc } from '@/lib/nfc';
import { ChevronDown, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { RichTextToolbar } from './rich-text-toolbar';
import { supabase } from '@/lib/supabase';
import { usePatchSaver } from '@/lib/editor/use-patch-saver';
import { useTranslation } from '@/lib/i18n/i18n-context';

interface BookStructureData {
  id?: string;
  include_author_copyright_page: boolean;
  dedication_content: string;
  epigraph_content: string;
  epigraph_source: string;
  preface_content: string;
  epilogue_content: string;
  acknowledgements_content: string;
  specific_credits_content: string;
  dedication_enabled: boolean;
  epigraph_enabled: boolean;
  preface_enabled: boolean;
  epilogue_enabled: boolean;
  acknowledgements_enabled: boolean;
  specific_credits_enabled: boolean;
}

const EMPTY_DATA: BookStructureData = {
  include_author_copyright_page: false,
  dedication_content: '',
  epigraph_content: '',
  epigraph_source: '',
  preface_content: '',
  epilogue_content: '',
  acknowledgements_content: '',
  specific_credits_content: '',
  dedication_enabled: false,
  epigraph_enabled: false,
  preface_enabled: false,
  epilogue_enabled: false,
  acknowledgements_enabled: false,
  specific_credits_enabled: false,
};

interface RichBlockEditorProps {
  content: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
}

function RichBlockEditor({ content, onChange, placeholder }: RichBlockEditorProps) {
  const { t } = useTranslation();
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const [loadBlocked, setLoadBlocked] = useState(false);
  const loadBlockedRef = useRef(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: archiveTiptapExtensions(placeholder),
    content: archiveMarkdownToEditorHtml(content || ''),
    editorProps: {
      attributes: {
        class: 'min-h-[120px] max-w-none focus:outline-none px-3 py-2 text-sm',
      },
      handlePaste(view, event) {
        return handleArchivePasteEvent(view, event);
      },
      transformPastedHTML(html) {
        const cleaned = cleanEditorIncomingHtml(html);
        return cleaned.html || archiveMarkdownToEditorHtml(cleaned.markdown);
      },
    },
    onCreate: ({ editor: instance }) => {
      const stored = normalizeArchiveMarkdown(content || '');
      const ok = !stored.trim() || editorLoadMatchesStored(stored, instance);
      loadBlockedRef.current = !ok;
      setLoadBlocked(!ok);
      instance.setEditable(ok);
    },
    onUpdate: ({ editor: instance }) => {
      if (loadBlockedRef.current) return;
      onChangeRef.current(nfc(htmlToArchiveMarkdown(instance.getHTML())));
    },
  });

  useEffect(() => {
    if (!editor) return;
    const incoming = normalizeArchiveMarkdown(content || '');
    const current = htmlToArchiveMarkdown(editor.getHTML());
    if (incoming !== current) {
      editor.commands.setContent(archiveMarkdownToEditorHtml(incoming), { emitUpdate: false });
    }
    const ok = !incoming.trim() || editorLoadMatchesStored(incoming, editor);
    loadBlockedRef.current = !ok;
    setLoadBlocked(!ok);
    editor.setEditable(ok);
  }, [content, editor]);

  return (
    <div className="border border-border rounded-md overflow-hidden bg-background">
      {loadBlocked && (
        <div role="alert" className="notice-bar tone-warning px-3 py-2 text-sm">
          {t.editor.loadTextLostReadOnly}
        </div>
      )}
      <RichTextToolbar editor={editor} countsOnly={loadBlocked} />
      <div className={`overflow-y-auto max-h-[300px]${loadBlocked ? ' opacity-70' : ''}`}>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

interface CollapsibleGroupProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function CollapsibleGroup({ title, children, defaultOpen = true }: CollapsibleGroupProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-3 py-2.5 bg-muted/40 hover:bg-muted/60 transition-colors text-sm text-foreground"
      >
        <span>{title}</span>
        {open ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </button>
      {open && <div className="divide-y divide-border">{children}</div>}
    </div>
  );
}

interface BlockProps {
  label: string;
  enabled: boolean;
  onToggle: (v: boolean) => void;
  children: React.ReactNode;
}

function Block({ label, enabled, onToggle, children }: BlockProps) {
  return (
    <div className="px-3 py-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-foreground">{label}</span>
        <Switch
          checked={enabled}
          onCheckedChange={onToggle}
          aria-label={label}
          className="shrink-0"
        />
      </div>
      {enabled && <div className="pt-1">{children}</div>}
    </div>
  );
}

interface BookStructurePanelProps {
  biographyId: string;
  userId: string;
  /** Hide section title when rendered inside BookStructureDialog */
  hideTitle?: boolean;
}

export function BookStructurePanel({ biographyId, userId, hideTitle }: BookStructurePanelProps) {
  const { t } = useTranslation();
  const [data, setData] = useState<BookStructureData>(EMPTY_DATA);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const { saver, state: saveState } = usePatchSaver<BookStructureData>(async (patch) => {
    const { error } = await supabase
      .from('biography_book_structure')
      .upsert(
        { biography_id: biographyId, user_id: userId, ...patch, updated_at: new Date().toISOString() },
        { onConflict: 'biography_id' }
      );
    return !error;
  });

  useEffect(() => {
    const load = async () => {
      setLoadFailed(false);
      const { data: existing, error } = await supabase
        .from('biography_book_structure')
        .select('*')
        .eq('biography_id', biographyId)
        .maybeSingle();

      // Senza sapere che cosa c'è già, i campi vuoti coprirebbero il testo salvato.
      if (error) {
        setLoadFailed(true);
        return;
      }
      if (existing) {
        setData({
          include_author_copyright_page:
            (existing as { include_author_copyright_page?: boolean }).include_author_copyright_page === true,
          dedication_content: existing.dedication_content || '',
          epigraph_content: existing.epigraph_content || '',
          epigraph_source: existing.epigraph_source || '',
          preface_content: existing.preface_content || '',
          epilogue_content: existing.epilogue_content || '',
          acknowledgements_content: existing.acknowledgements_content || '',
          specific_credits_content: existing.specific_credits_content || '',
          dedication_enabled: existing.dedication_enabled ?? false,
          epigraph_enabled: existing.epigraph_enabled ?? false,
          preface_enabled: existing.preface_enabled ?? false,
          epilogue_enabled: existing.epilogue_enabled ?? false,
          acknowledgements_enabled: existing.acknowledgements_enabled ?? false,
          specific_credits_enabled: existing.specific_credits_enabled ?? false,
        });
      }
      setIsLoaded(true);
    };
    void load();
  }, [biographyId, userId, attempt]);

  const handleToggle = (field: keyof BookStructureData, value: boolean) => {
    setData((prev) => ({ ...prev, [field]: value }));
    saver.add({ [field]: value }, 0);
  };

  const handleTextChange = (field: keyof BookStructureData, value: string) => {
    setData((prev) => ({ ...prev, [field]: value }));
    saver.add({ [field]: value });
  };

  if (loadFailed) {
    return (
      <div role="alert" className="space-y-3 px-2 py-6 text-sm">
        <p>{t.toast.requestFailed}</p>
        <Button type="button" variant="outline" size="sm" onClick={() => setAttempt((n) => n + 1)}>
          {t.dashboard.tryAgain}
        </Button>
      </div>
    );
  }

  if (!isLoaded) {
    if (hideTitle) {
      return (
        <div className="flex justify-center py-10">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      );
    }
    return null;
  }

  return (
    <div className={hideTitle ? 'space-y-3' : 'space-y-3 px-2 pb-4'}>
      {!hideTitle && (
        <p className="text-xs text-muted-foreground uppercase tracking-wider px-1 pt-2">
          {t.editor.bookStructureTitle}
        </p>
      )}
      {saveState === 'error' && (
        <p role="alert" className="text-sm text-destructive">
          {t.editor.notSavedYet}
        </p>
      )}

      <div className="border border-border rounded-lg overflow-hidden px-3 py-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-foreground leading-snug">
            {t.editor.bookStructureAuthorCopyrightPage}
          </span>
          <Switch
            aria-label={t.editor.bookStructureAuthorCopyrightPage}
            checked={data.include_author_copyright_page}
            onCheckedChange={(v) => handleToggle('include_author_copyright_page', v)}
            className="shrink-0"
          />
        </div>
      </div>

      <CollapsibleGroup title={t.editor.bookStructureFrontMatter}>
        <Block
          label={t.editor.bookStructureDedication}
          enabled={data.dedication_enabled}
          onToggle={(v) => handleToggle('dedication_enabled', v)}
        >
          <Textarea
            value={data.dedication_content}
            onChange={(e) => handleTextChange('dedication_content', e.target.value)}
            placeholder={t.editor.bookStructureDedicationPlaceholder}
            className="text-sm text-center resize-none min-h-[80px]"
          />
        </Block>

        <Block
          label={t.editor.bookStructureEpigraph}
          enabled={data.epigraph_enabled}
          onToggle={(v) => handleToggle('epigraph_enabled', v)}
        >
          <div className="space-y-2">
            <Textarea
              value={data.epigraph_content}
              onChange={(e) => handleTextChange('epigraph_content', e.target.value)}
              placeholder={t.editor.bookStructureEpigraphQuotePlaceholder}
              className="text-sm italic resize-none min-h-[80px]"
            />
            <Input
              value={data.epigraph_source}
              onChange={(e) => handleTextChange('epigraph_source', e.target.value)}
              placeholder={t.editor.bookStructureEpigraphSourcePlaceholder}
              className="text-sm"
            />
          </div>
        </Block>

        <Block
          label={t.editor.bookStructurePreface}
          enabled={data.preface_enabled}
          onToggle={(v) => handleToggle('preface_enabled', v)}
        >
          <RichBlockEditor
            content={data.preface_content}
            onChange={(html) => handleTextChange('preface_content', html)}
            placeholder={t.editor.bookStructurePrefacePlaceholder}
          />
        </Block>
      </CollapsibleGroup>

      <CollapsibleGroup title={t.editor.bookStructureBackMatter}>
        <Block
          label={t.editor.bookStructureEpilogue}
          enabled={data.epilogue_enabled}
          onToggle={(v) => handleToggle('epilogue_enabled', v)}
        >
          <RichBlockEditor
            content={data.epilogue_content}
            onChange={(html) => handleTextChange('epilogue_content', html)}
            placeholder={t.editor.bookStructureEpiloguePlaceholder}
          />
        </Block>

        <Block
          label={t.editor.bookStructureAcknowledgements}
          enabled={data.acknowledgements_enabled}
          onToggle={(v) => handleToggle('acknowledgements_enabled', v)}
        >
          <RichBlockEditor
            content={data.acknowledgements_content}
            onChange={(html) => handleTextChange('acknowledgements_content', html)}
            placeholder={t.editor.bookStructureAcknowledgementsPlaceholder}
          />
        </Block>

        <Block
          label={t.editor.bookStructureCredits}
          enabled={data.specific_credits_enabled}
          onToggle={(v) => handleToggle('specific_credits_enabled', v)}
        >
          <Textarea
            value={data.specific_credits_content}
            onChange={(e) => handleTextChange('specific_credits_content', e.target.value)}
            placeholder={t.editor.bookStructureCreditPlaceholder}
            className="text-sm resize-none min-h-[80px]"
          />
        </Block>
      </CollapsibleGroup>
    </div>
  );
}
