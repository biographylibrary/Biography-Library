'use client';

import { useState, useRef, useCallback } from 'react';
import { FileAudio, Upload, CircleAlert as AlertCircle, Loader as Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  editorSidebarDialogContentClass,
  editorSidebarDialogContentStyle,
} from '@/components/editor/EditorSidebarDialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  parseTextFiles,
  parsePastedText,
  TextImportError,
  getImportErrorMessage,
  type ParsedText,
} from '@/lib/text-import-parser';
import {
  appendMarkdown,
  htmlHasText,
  sectionsToDocumentMarkdown,
} from '@/lib/editor/single-document';
import { saveOriginalCoverJpeg } from '@/lib/editor/save-original-cover';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { storedToSafeHtml } from '@/lib/archive-markdown';
import { EchoSavedRecordings } from '@/components/echo/EchoSavedRecordings';
import { AUDIO_IMPORT_ACCEPT, isAudioFile } from '@/lib/audio-import-limits';
import type { StoredRecording } from '@/lib/echo/recording-store';
import { useAudioImport } from '@/lib/echo/use-audio-import';

const MAX_PDF_BYTES = 30 * 1024 * 1024;

const isImported = (recording: StoredRecording) => recording.fileName !== undefined;

interface PdfOffer {
  fileName: string;
  previewUrl: string;
  coverJpegBase64: string;
  htmlAll: string;
  htmlAfterCover: string;
  bodyHasText: boolean;
}

interface ImportTextDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  biographyId: string;
  currentFreeflowContent: string;
  onImportedToFreeflow: (newContent: string) => void;
  /** Lingua del testo (BCP 47), per trascrivere una registrazione. */
  speechLanguage?: string | null;
  /** `edition`: titolo e frasi per testo già tradotto; scrive solo nell'edizione aperta. */
  variant?: 'original' | 'edition';
}

type ConflictAction = 'replace' | 'append';

function nfcText(value: string): string {
  return value.normalize('NFC');
}

export function ImportTextDialog({
  open,
  onOpenChange,
  biographyId,
  currentFreeflowContent,
  onImportedToFreeflow,
  speechLanguage,
  variant = 'original',
}: ImportTextDialogProps) {
  const { t, language } = useTranslation();
  const { user, session } = useAuth();
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [parsedContent, setParsedContent] = useState<ParsedText | null>(null);
  const [queuedFiles, setQueuedFiles] = useState<string[]>([]);
  const [inputMode, setInputMode] = useState<'input' | 'preview'>('input');
  const [pdfOffer, setPdfOffer] = useState<PdfOffer | null>(null);
  const [askConflict, setAskConflict] = useState(false);
  const [keepCover, setKeepCover] = useState<boolean | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const pasteRef = useRef<HTMLDivElement>(null);

  const sheetHasContent = useCallback(
    () => htmlHasText(currentFreeflowContent),
    [currentFreeflowContent]
  );

  const showTranscript = (text: string, fileName: string) => {
    setParsedContent({ content: text, hasSections: false });
    setQueuedFiles([fileName]);
    setInputMode('preview');
  };
  const audio = useAudioImport({
    userId: user?.id,
    biographyId,
    speechLanguage,
    accessToken: session?.access_token,
    onText: showTranscript,
    onError: setError,
  });
  const audioRef = useRef(audio);
  audioRef.current = audio;
  /** Una traduzione è già scritta: le registrazioni sono dell'originale. */
  const acceptsAudio = variant === 'original';

  const resetDialog = useCallback(() => {
    audioRef.current.cancel();
    setError(null);
    setPastedText('');
    setParsedContent(null);
    setQueuedFiles([]);
    setInputMode('input');
    setLoading(false);
    setDragActive(false);
    setSaving(false);
    setAskConflict(false);
    setPdfOffer(null);
    setKeepCover(null);
    if (pasteRef.current) pasteRef.current.innerHTML = '';
  }, []);

  const readPdf = useCallback(
    async (file: File) => {
      if (file.size > MAX_PDF_BYTES) {
        setError(t.importDialog.pdfTooLarge);
        return;
      }
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) {
        setError(t.importDialog.fileReadError);
        return;
      }
      const form = new FormData();
      form.set('biographyId', biographyId);
      form.set('file', file);
      const response = await fetch(`/api/import/pdf?biographyId=${encodeURIComponent(biographyId)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      const body = (await response.json().catch(() => null)) as
        | {
            kind?: string;
            error?: string;
            bodyHasText?: boolean;
            htmlAll?: string;
            htmlAfterCover?: string;
            previewJpegBase64?: string;
            coverJpegBase64?: string;
          }
        | null;
      if (body?.kind === 'scanned') {
        setError(t.importDialog.pdfPhoto);
        return;
      }
      if (!response.ok || body?.kind !== 'text' || !body.previewJpegBase64 || !body.coverJpegBase64) {
        setError(
          body?.error === 'too_large'
            ? t.importDialog.pdfTooLarge
            : body?.error === 'too_many_pages'
              ? t.importDialog.pdfTooManyPages
              : t.importDialog.fileReadError
        );
        return;
      }
      setPdfOffer({
        fileName: file.name,
        previewUrl: `data:image/jpeg;base64,${body.previewJpegBase64}`,
        coverJpegBase64: body.coverJpegBase64,
        htmlAll: body.htmlAll ?? '',
        htmlAfterCover: body.htmlAfterCover ?? '',
        bodyHasText: Boolean(body.bodyHasText),
      });
      setKeepCover(null);
      setParsedContent(null);
      setQueuedFiles([file.name]);
      setInputMode('preview');
    },
    [biographyId, t]
  );

  const processFiles = useCallback(
    async (files: FileList | File[]) => {
      setError(null);
      setLoading(true);
      try {
        const list = Array.from(files);
        if (acceptsAudio && list.some(isAudioFile)) {
          if (list.length > 1) setError(t.audioImport.oneAtATime);
          else void audioRef.current.start(list[0]);
          return;
        }
        const pdfs = list.filter(
          (file) => file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
        );
        if (pdfs.length > 0) {
          if (list.length > 1) {
            setError(t.importDialog.pdfOneAtATime);
            return;
          }
          await readPdf(pdfs[0]);
          return;
        }
        const parsed = await parseTextFiles(list, language);
        setPdfOffer(null);
        setKeepCover(null);
        setParsedContent(parsed);
        setQueuedFiles(parsed.fileNames ?? list.map((f) => f.name));
        setInputMode('preview');
      } catch (err) {
        if (err instanceof TextImportError) {
          setError(getImportErrorMessage(err.message, t));
        } else {
          setError(t.importDialog.fileReadError);
        }
      } finally {
        setLoading(false);
      }
    },
    [acceptsAudio, language, t, readPdf]
  );

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      if (e.dataTransfer.files?.length) {
        void processFiles(e.dataTransfer.files);
      }
    },
    [processFiles]
  );

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files?.length) {
        void processFiles(Array.from(e.target.files));
      }
      // Lo stesso file si può scegliere di nuovo dopo un errore.
      e.target.value = '';
    },
    [processFiles]
  );

  const handlePasteImport = useCallback(() => {
    if (!pastedText.trim()) {
      setError(t.importDialog.pasteTextFirst);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      // È sempre l'HTML del riquadro: senza un tag intorno, «&amp;» resterebbe scritto così.
      const parsed = parsePastedText(`<div>${pastedText}</div>`, language);
      setParsedContent(parsed);
      setQueuedFiles([]);
      setInputMode('preview');
    } catch {
      setError(t.importDialog.textAnalysisError);
    } finally {
      setLoading(false);
    }
  }, [pastedText, t, language]);

  const incomingMarkdown = useCallback(() => {
    if (!parsedContent) return '';
    return parsedContent.hasSections && parsedContent.sections?.length
      ? sectionsToDocumentMarkdown(parsedContent.sections)
      : parsedContent.content;
  }, [parsedContent]);

  const applySingleImport = useCallback(
    (action: ConflictAction) => {
      const incomingText = nfcText(incomingMarkdown());
      if (!htmlHasText(incomingText)) {
        resetDialog();
        onOpenChange(false);
        return;
      }
      const newValue =
        action === 'replace' || !htmlHasText(currentFreeflowContent)
          ? incomingText
          : nfcText(appendMarkdown(currentFreeflowContent, incomingText));
      onImportedToFreeflow(newValue);
      resetDialog();
      onOpenChange(false);
    },
    [incomingMarkdown, currentFreeflowContent, onImportedToFreeflow, resetDialog, onOpenChange]
  );

  const chooseCover = useCallback(
    (keep: boolean) => {
      if (!pdfOffer) return;
      setKeepCover(keep);
      const html = keep ? pdfOffer.htmlAfterCover : pdfOffer.htmlAll;
      if (!htmlHasText(html)) {
        setParsedContent({ content: '', hasSections: false });
        return;
      }
      setParsedContent(parsePastedText(html, language));
    },
    [pdfOffer, language]
  );

  const finishImport = useCallback(
    async (action: ConflictAction) => {
      if (!parsedContent) return;
      setAskConflict(false);
      setSaving(true);
      setError(null);
      try {
        if (keepCover && pdfOffer) {
          if (!user?.id) {
            setError(t.importDialog.fileReadError);
            return;
          }
          await saveOriginalCoverJpeg({
            biographyId,
            userId: user.id,
            jpegBase64: pdfOffer.coverJpegBase64,
          });
        }
        applySingleImport(action);
      } catch {
        setError(t.photos.uploadError);
      } finally {
        setSaving(false);
      }
    },
    [parsedContent, keepCover, pdfOffer, user?.id, biographyId, t, applySingleImport]
  );

  const handleImportConfirm = useCallback(() => {
    if (!parsedContent) return;
    if (sheetHasContent() && htmlHasText(incomingMarkdown())) {
      setAskConflict(true);
      return;
    }
    void finishImport('replace');
  }, [parsedContent, sheetHasContent, incomingMarkdown, finishImport]);

  const handleOpenChange = useCallback(
    (newOpen: boolean) => {
      if (!newOpen) resetDialog();
      onOpenChange(newOpen);
    },
    [onOpenChange, resetDialog]
  );

  const previewMarkdown = incomingMarkdown();
  const previewHtml = storedToSafeHtml(previewMarkdown);
  const importWarnings = parsedContent?.warnings ?? [];

  return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          className={editorSidebarDialogContentClass}
          style={editorSidebarDialogContentStyle}
        >
          <DialogHeader className="px-6 pt-6 pb-4 border-b border-border shrink-0">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Upload className="h-5 w-5 text-primary" />
              {variant === 'edition' ? t.translate.importTitle : t.importDialog.titleFreeflow}
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
            <div className="rounded-md px-4 py-3.5" style={{ backgroundColor: '#C4DAEB' }}>
              <p className="text-sm leading-snug text-foreground">
                {variant === 'edition'
                  ? t.translate.importDescription
                  : t.editor.importNoticeFreeflowMode}
              </p>
            </div>

            {audio.busy && (
              <div role="status" className="space-y-2 rounded-md border border-border p-4">
                <p className="flex items-center gap-2 text-base">
                  <Loader2 aria-hidden className="h-5 w-5 shrink-0 animate-spin" />
                  {audio.status}
                </p>
                <p className="text-sm text-muted-foreground">{t.audioImport.keepOpen}</p>
              </div>
            )}

            {inputMode === 'input' && !audio.busy && (
              <div className="space-y-4">
                <div
                  className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
                    dragActive
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-muted-foreground/50'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.docx,.rtf,.pdf,application/pdf"
                    multiple
                    onChange={handleFileInputChange}
                    className="hidden"
                  />
                  <Upload className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
                  {/* Il clic risale all'area; il pulsante serve a chi usa la tastiera. */}
                  <button
                    type="button"
                    className="text-sm mb-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {t.importDialog.dragFile}
                  </button>
                  <p className="text-xs text-muted-foreground">{t.importDialog.formats}</p>
                  {loading && (
                    <div className="mt-3 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t.importDialog.loading}
                    </div>
                  )}
                </div>

                {acceptsAudio && (
                  <div className="space-y-2">
                    {user && (
                      <EchoSavedRecordings
                        userId={user.id}
                        biographyId={biographyId}
                        accessToken={session?.access_token}
                        speechLanguage={speechLanguage}
                        disabled={loading}
                        accepts={isImported}
                        autoResume={false}
                        onTranscript={(text, { fileName }) => showTranscript(text, fileName ?? '')}
                        onNotice={(notice) => setError(notice?.text ?? null)}
                      />
                    )}
                    <input
                      ref={audioInputRef}
                      type="file"
                      accept={AUDIO_IMPORT_ACCEPT}
                      onChange={handleFileInputChange}
                      className="hidden"
                      aria-label={t.audioImport.button}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      className="h-auto min-h-11 w-full whitespace-normal"
                      onClick={() => audioInputRef.current?.click()}
                    >
                      <FileAudio aria-hidden className="mr-2 h-5 w-5 shrink-0" />
                      {t.audioImport.button}
                    </Button>
                    <p className="text-sm text-muted-foreground">
                      {t.audioImport.hint} {t.audioImport.privacy}
                    </p>
                  </div>
                )}

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                      {t.importDialog.or}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="paste-text">{t.importDialog.pasteLabel}</Label>
                  <div
                    id="paste-text"
                    ref={pasteRef}
                    role="textbox"
                    aria-multiline="true"
                    contentEditable
                    suppressContentEditableWarning
                    data-placeholder={t.importDialog.pastePlaceholder}
                    onInput={(e) => {
                      const el = e.currentTarget;
                      const text = el.innerText.replace(/\u00a0/g, ' ').trim();
                      setPastedText(text ? el.innerHTML : '');
                    }}
                    className="min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring empty:before:text-muted-foreground empty:before:content-[attr(data-placeholder)]"
                  />
                </div>

              </div>
            )}

            {inputMode === 'preview' && (parsedContent || pdfOffer) && (
              <div className="space-y-3">
                {queuedFiles.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {queuedFiles.map((name) => (
                      <span
                        key={name}
                        className="inline-flex items-center gap-1 text-xs bg-muted px-2 py-1 rounded-md"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                )}
                {pdfOffer && (
                  <div className="space-y-3">
                    <img
                      src={pdfOffer.previewUrl}
                      alt=""
                      className="mx-auto max-h-64 rounded-md border border-border bg-[#ECE9E4] object-contain"
                    />
                    <p className="text-sm">{t.importDialog.keepCoverQuestion}</p>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant={keepCover === true ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => chooseCover(true)}
                      >
                        {t.importDialog.keepCoverYes}
                      </Button>
                      <Button
                        type="button"
                        variant={keepCover === false ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => chooseCover(false)}
                      >
                        {t.importDialog.keepCoverNo}
                      </Button>
                    </div>
                    {keepCover === true && !pdfOffer.bodyHasText && (
                      <p className="text-sm text-muted-foreground">{t.importDialog.pdfInsidePhoto}</p>
                    )}
                  </div>
                )}
                {importWarnings.includes('tables') && (
                  <Alert variant="warning">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{t.importDialog.tablesFlattenedNotice}</AlertDescription>
                  </Alert>
                )}
                {importWarnings.includes('images') && (
                  <Alert variant="warning">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{t.importDialog.imagesIgnoredNotice}</AlertDescription>
                  </Alert>
                )}
                {parsedContent && htmlHasText(previewHtml) && (
                  <div className="rounded-md border border-border bg-muted/30 p-4 max-h-[240px] overflow-y-auto import-preview">
                    <p className="text-xs text-muted-foreground mb-2">
                      {t.importDialog.preview}
                    </p>
                    <div
                      className="rich-text max-w-none text-sm [&_h1]:!text-xl [&_h1]:font-serif [&_h2]:!text-lg [&_h2]:font-serif [&_h3]:!text-base"
                      dangerouslySetInnerHTML={{ __html: previewHtml }}
                    />
                  </div>
                )}

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setParsedContent(null);
                    setQueuedFiles([]);
                    setPdfOffer(null);
                    setKeepCover(null);
                    setInputMode('input');
                  }}
                >
                  {t.importDialog.back}
                </Button>
              </div>
            )}

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </div>

          {/* Dentro la finestra: fuori, i tocchi non arriverebbero ai pulsanti. */}
          {askConflict ? (
            <div role="group" aria-labelledby="import-conflict" className="px-6 py-4 border-t border-border space-y-3">
              <p id="import-conflict" className="text-base leading-snug">{t.editor.importConflictQuestion}</p>
              <div className="flex flex-col gap-2">
                <Button type="button" autoFocus disabled={saving} onClick={() => void finishImport('append')}>
                  {t.editor.importFreeFlowAppend}
                </Button>
                <Button type="button" variant="outline" disabled={saving} onClick={() => void finishImport('replace')}>
                  {t.editor.importFreeFlowReplace}
                </Button>
                <Button type="button" variant="ghost" disabled={saving} onClick={() => setAskConflict(false)}>
                  {t.common.cancel}
                </Button>
              </div>
            </div>
          ) : (
          <DialogFooter className="px-6 py-4 border-t border-border">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              {t.common.cancel}
            </Button>
            {inputMode === 'input' && pastedText.trim() && (
              <Button type="button" onClick={handlePasteImport} disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                {t.importDialog.import}
              </Button>
            )}
            {inputMode === 'preview' && (
              <Button type="button" onClick={handleImportConfirm} disabled={!parsedContent || saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                {t.importDialog.import}
              </Button>
            )}
          </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
  );
}
