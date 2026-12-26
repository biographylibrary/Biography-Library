'use client';

import { uploadBiographyPhoto, PHOTO_UPLOAD_MAX_BYTES, type PhotoUploadErrorCode } from '@/lib/client/biography-photo-upload';
import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { usePatchSaver } from '@/lib/editor/use-patch-saver';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { GripVertical, Trash2, Upload, ImagePlus, X, LayoutGrid, LayoutList } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MAX_BIOGRAPHY_GALLERY_PHOTOS } from '@/lib/biography-media-constants';

interface MediaRow {
  id: string;
  biography_id: string;
  user_id: string;
  file_url: string;
  file_name: string | null;
  caption: string | null;
  layout: string;
  display_order: number;
  created_at: string;
  /** Scritte dal server dopo l'elaborazione; nulle per le foto caricate prima. */
  width?: number | null;
  height?: number | null;
  bytes?: number | null;
  original_bytes?: number | null;
  previewUrl?: string;
}

interface PhotoGalleryPanelProps {
  biographyId: string;
  /** Non serve più al pannello (il server ricava l'utente dal token); resta perché i chiamanti lo passano. */
  userId?: string;
  onClose?: () => void;
  /** Render inside EditorSidebarDialog (no panel chrome) */
  embedded?: boolean;
}

// Il tipo del file lo decide il server dal contenuto, non dal nome né dal tipo dichiarato dal browser.
// Il limite di dimensione è quello del server: chi carica dal telefono non deve rimpicciolire le foto.
const MAX_BYTES = PHOTO_UPLOAD_MAX_BYTES;
const SIGNED_URL_EXPIRES = 3600;

type GalleryViewMode = 'grid' | 'detail';

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

function storagePathFromUrl(fileUrl: string): string {
  try {
    const url = new URL(fileUrl);
    const parts = url.pathname.split('/biography-photos/');
    if (parts[1]) return parts[1];
  } catch {
  }
  return fileUrl;
}

async function getSignedUrl(storagePath: string): Promise<string> {
  const { data } = await supabase.storage
    .from('biography-photos')
    .createSignedUrl(storagePath, SIGNED_URL_EXPIRES);
  return data?.signedUrl ?? '';
}

interface PhotoMetaFieldsProps {
  item: MediaRow;
  onCaptionChange: (id: string, caption: string) => void;
  onLayoutChange: (id: string, layout: string) => void;
  compact?: boolean;
}

function PhotoMetaFields({
  item,
  onCaptionChange,
  onLayoutChange,
  compact = false,
}: PhotoMetaFieldsProps) {
  const { t } = useTranslation();
  const [localCaption, setLocalCaption] = useState(item.caption ?? '');
  const debouncedCaption = useDebounce(localCaption, 600);

  const localCaptionRef = useRef(localCaption);
  localCaptionRef.current = localCaption;
  const itemCaptionRef = useRef(item.caption ?? '');
  itemCaptionRef.current = item.caption ?? '';
  const itemIdRef = useRef(item.id);
  itemIdRef.current = item.id;
  const onCaptionChangeRef = useRef(onCaptionChange);
  onCaptionChangeRef.current = onCaptionChange;
  /** Avoid double write when blur and unmount both flush the same draft. */
  const lastFlushedDraftRef = useRef<string | null>(null);

  const flushIfChanged = useCallback(() => {
    const draft = localCaptionRef.current;
    const saved = itemCaptionRef.current;
    if (draft === saved) return;
    if (lastFlushedDraftRef.current === draft) return;
    lastFlushedDraftRef.current = draft;
    onCaptionChangeRef.current(itemIdRef.current, draft);
  }, []);

  useEffect(() => {
    setLocalCaption(item.caption ?? '');
    lastFlushedDraftRef.current = null;
  }, [item.id, item.caption]);

  useEffect(() => {
    // Skip while the debounce is still catching up (e.g. after an immediate blur flush
    // updated item.caption while debouncedCaption is still the previous value).
    if (debouncedCaption !== localCaptionRef.current) return;
    if (debouncedCaption !== (item.caption ?? '')) {
      onCaptionChange(item.id, debouncedCaption);
    }
  }, [debouncedCaption, item.caption, item.id, onCaptionChange]);

  useEffect(() => {
    return () => {
      flushIfChanged();
    };
  }, [flushIfChanged]);

  return (
    <div className={cn('space-y-2', compact && 'pt-1')}>
      <Input
        value={localCaption}
        onChange={(e) => setLocalCaption(e.target.value)}
        onBlur={flushIfChanged}
        placeholder={t.photos.captionPlaceholder}
        className="text-sm text-left not-italic"
      />
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground shrink-0">
          {t.photos.layoutLabel}
        </span>
        <Select value={item.layout} onValueChange={(val) => onLayoutChange(item.id, val)}>
          <SelectTrigger className="h-8 text-xs flex-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="full-page">{t.photos.layoutFullPage}</SelectItem>
            <SelectItem value="two-vertical">{t.photos.layoutTwoVertical}</SelectItem>
            <SelectItem value="two-horizontal">{t.photos.layoutTwoHorizontal}</SelectItem>
            <SelectItem value="three-mixed">{t.photos.layoutThreeMixed}</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

/** Comandi che compaiono al passaggio del mouse, ma anche da tastiera e dove il mouse non c'è. */
const REVEALED =
  'opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100';

interface PhotoGridTileProps {
  item: MediaRow;
  index: number;
  selected: boolean;
  dragging: boolean;
  onSelect: (id: string) => void;
  onDelete: (item: MediaRow) => void;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, id: string) => void;
  onDragEnd: () => void;
}

function PhotoGridTile({
  item,
  index,
  selected,
  dragging,
  onSelect,
  onDelete,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: PhotoGridTileProps) {
  const { t } = useTranslation();
  const displayUrl = item.previewUrl || item.file_url;

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, item.id)}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, item.id)}
      onDragEnd={onDragEnd}
      className={cn(
        'group relative aspect-square rounded-lg overflow-hidden border bg-muted transition-all duration-150 cursor-pointer',
        selected ? 'border-primary ring-1 ring-primary' : 'border-border',
        dragging && 'opacity-50'
      )}
      onClick={() => onSelect(item.id)}
    >
      {displayUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={displayUrl} alt={item.file_name ?? ''} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <ImagePlus className="h-6 w-6 text-muted-foreground" />
        </div>
      )}
      {/* Il clic risale alla miniatura; il pulsante serve a sceglierla da tastiera. */}
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`${index + 1}. ${item.caption || item.file_name || ''}`.trim()}
        className="absolute top-1 left-1 min-w-[1.25rem] h-5 px-1 rounded bg-black/70 text-white text-xs flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {index + 1}
      </button>
      <div className={cn('absolute top-1 right-1 flex gap-0.5', REVEALED)}>
        <div aria-hidden="true" className="cursor-grab active:cursor-grabbing p-1 rounded bg-black/50 text-white">
          <GripVertical className="h-3.5 w-3.5" />
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(item);
          }}
          className="p-1 rounded bg-black/50 text-white hover:bg-brand-wine/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title={t.photos.deleteButton}
          aria-label={t.photos.deleteButton}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

interface PhotoCardProps {
  item: MediaRow;
  onCaptionChange: (id: string, caption: string) => void;
  onLayoutChange: (id: string, layout: string) => void;
  onDelete: (item: MediaRow) => void;
  dragging: boolean;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, id: string) => void;
  onDragEnd: () => void;
}

function PhotoCard({
  item,
  onCaptionChange,
  onLayoutChange,
  onDelete,
  dragging,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: PhotoCardProps) {
  const { t } = useTranslation();
  const displayUrl = item.previewUrl || item.file_url;

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, item.id)}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, item.id)}
      onDragEnd={onDragEnd}
      className={cn(
        'group rounded-xl border border-border bg-card overflow-hidden shadow-sm transition-all duration-150',
        dragging && 'opacity-50'
      )}
    >
      <div className="relative bg-muted">
        {displayUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- blob/data URLs and remote storage URLs; next/image would require full URL config
          <img
            src={displayUrl}
            alt={item.file_name ?? ''}
            className="w-full h-36 object-cover"
          />
        ) : (
          <div className="w-full h-36 flex items-center justify-center">
            <ImagePlus className="h-8 w-8 text-muted-foreground" />
          </div>
        )}
        <div aria-hidden="true" className="absolute top-2 left-2 cursor-grab active:cursor-grabbing p-1 rounded bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity">
          <GripVertical className="h-4 w-4" />
        </div>
        <button
          type="button"
          onClick={() => onDelete(item)}
          className={cn(
            'absolute top-2 right-2 p-1.5 rounded bg-black/40 text-white hover:bg-brand-wine/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            REVEALED
          )}
          title={t.photos.deleteButton}
          aria-label={t.photos.deleteButton}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="p-3">
        <PhotoMetaFields
          item={item}
          onCaptionChange={onCaptionChange}
          onLayoutChange={onLayoutChange}
        />
      </div>
    </div>
  );
}

export function PhotoGalleryPanel({ biographyId, onClose, embedded }: PhotoGalleryPanelProps) {
  const { t } = useTranslation();
  const [items, setItems] = useState<MediaRow[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaRow | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<GalleryViewMode>('grid');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const coverA5InputRef = useRef<HTMLInputElement>(null);
  const objectUrlsRef = useRef<string[]>([]);

  const coverComposite = items.find((i) => i.layout === 'cover') ?? null;
  const coverA5Row = items.find((i) => i.layout === 'cover_a5') ?? null;
  const galleryItems = items
    .filter((i) => i.layout !== 'cover' && i.layout !== 'cover_a5')
    .sort((a, b) => a.display_order - b.display_order);

  const selectedItem = galleryItems.find((item) => item.id === selectedId) ?? null;

  useEffect(() => {
    if (selectedId && !galleryItems.some((item) => item.id === selectedId)) {
      setSelectedId(null);
    }
  }, [galleryItems, selectedId]);

  useEffect(() => {
    if (viewMode === 'grid' && galleryItems.length > 0 && !selectedId) {
      setSelectedId(galleryItems[0].id);
    }
  }, [galleryItems, selectedId, viewMode]);

  useEffect(() => {
    return () => {
      // Ref must be read when unmounting to revoke URLs pushed after mount; not the same as DOM refs.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('biography_media')
      .select('*')
      .eq('biography_id', biographyId)
      .order('display_order', { ascending: true });

    if (!data) return;

    const rows = data as MediaRow[];

    const withUrls = await Promise.all(
      rows.map(async (row) => {
        const path = storagePathFromUrl(row.file_url);
        const signedUrl = await getSignedUrl(path);
        return { ...row, previewUrl: signedUrl };
      })
    );

    setItems(withUrls);
  }, [biographyId]);

  useEffect(() => {
    load();
  }, [load]);

  /** Messaggio per l'autore dato il codice con cui il server ha rifiutato la foto. */
  const uploadErrorMessage = useCallback(
    (code: PhotoUploadErrorCode, max?: number) => {
      switch (code) {
        case 'file_too_large':
          return t.photos.fileTooLarge;
        case 'gallery_limit':
          return t.photos.limitReached.replace('{max}', String(max ?? MAX_BIOGRAPHY_GALLERY_PHOTOS));
        case 'unsupported_type':
          return t.photos.invalidFileType;
        case 'heic_unsupported':
          return t.photos.heicUnsupported;
        case 'corrupt_image':
          return t.photos.fileCorrupt;
        case 'too_many_pixels':
          return t.photos.tooManyPixels;
        case 'text_locked':
        case 'biography_frozen':
          return t.photos.photosLocked;
        default:
          return t.photos.uploadError;
      }
    },
    [t]
  );

  const uploadSpecialCover = useCallback(
    async (file: File, layout: 'cover' | 'cover_a5') => {
      setErrorMsg(null);

      if (file.size > MAX_BYTES) {
        setErrorMsg(t.photos.fileTooLarge);
        return;
      }

      setUploading(true);
      setUploadProgress(10);

      try {
        // Il server controlla, elabora e scrive; la copertina di prima la toglie lui, a caricamento riuscito.
        const result = await uploadBiographyPhoto<MediaRow>(biographyId, file, layout);
        setUploadProgress(100);

        if (!result.ok) {
          setErrorMsg(uploadErrorMessage(result.code, result.max));
          return;
        }
        await load();
      } finally {
        setUploading(false);
        setUploadProgress(0);
      }
    },
    [biographyId, t, load, uploadErrorMessage]
  );

  const handleFileSelect = useCallback(
    async (file: File) => {
      setErrorMsg(null);

      if (file.size > MAX_BYTES) {
        setErrorMsg(t.photos.fileTooLarge);
        return;
      }
      if (galleryItems.length >= MAX_BIOGRAPHY_GALLERY_PHOTOS) {
        setErrorMsg(
          t.photos.limitReached.replace('{max}', String(MAX_BIOGRAPHY_GALLERY_PHOTOS)),
        );
        return;
      }

      const localPreview = URL.createObjectURL(file);
      objectUrlsRef.current.push(localPreview);

      setUploading(true);
      setUploadProgress(10);

      try {
        const result = await uploadBiographyPhoto<MediaRow>(biographyId, file, 'full-page');
        setUploadProgress(100);

        if (!result.ok) {
          setErrorMsg(uploadErrorMessage(result.code, result.max));
          URL.revokeObjectURL(localPreview);
          return;
        }

        setItems((prev) => [...prev, { ...result.media, previewUrl: localPreview }]);
        setSelectedId(result.media.id);
      } finally {
        setUploading(false);
        setUploadProgress(0);
      }
    },
    [biographyId, galleryItems.length, t, uploadErrorMessage]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFileSelect(file);
      e.target.value = '';
    },
    [handleFileSelect]
  );

  /** Modifiche in attesa, una voce per foto e campo: «id|campo». */
  const { saver, state: saveState } = usePatchSaver<Record<string, string | number>>(async (patch) => {
    const byPhoto = new Map<string, Record<string, unknown>>();
    for (const [key, value] of Object.entries(patch)) {
      const [photoId, field] = key.split('|');
      byPhoto.set(photoId, { ...byPhoto.get(photoId), [field]: value });
    }
    const results = await Promise.all(
      Array.from(byPhoto, ([photoId, fields]) =>
        supabase.from('biography_media').update(fields).eq('id', photoId)
      )
    );
    return results.every((result) => !result.error);
  });

  const handleCaptionChange = useCallback((id: string, caption: string) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, caption } : i)));
    saver.add({ [`${id}|caption`]: caption }, 0);
  }, [saver]);

  const handleLayoutChange = useCallback((id: string, layout: string) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, layout } : i)));
    saver.add({ [`${id}|layout`]: layout }, 0);
  }, [saver]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);

    // Prima la riga, poi il file: al contrario, un errore a metà distruggerebbe la foto e lascerebbe il riquadro.
    await saver.flush();
    const { error } = await supabase.from('biography_media').delete().eq('id', target.id);
    if (error) {
      setErrorMsg(t.photos.deleteError);
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== target.id));
    const path = storagePathFromUrl(target.file_url);
    if (path) await supabase.storage.from('biography-photos').remove([path]);
  }, [deleteTarget, t, saver]);

  const handleDragStart = useCallback((e: React.DragEvent, id: string) => {
    setDraggingId(id);
    e.dataTransfer.effectAllowed = 'move';
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent, targetId: string) => {
      e.preventDefault();
      if (!draggingId || draggingId === targetId) return;

      const coverRows = items
        .filter((i) => i.layout === 'cover' || i.layout === 'cover_a5')
        .sort((a, b) => (a.layout === 'cover' ? 0 : 1) - (b.layout === 'cover' ? 0 : 1));
      const gallery = items
        .filter((i) => i.layout !== 'cover' && i.layout !== 'cover_a5')
        .sort((a, b) => a.display_order - b.display_order);
      const from = gallery.findIndex((i) => i.id === draggingId);
      const to = gallery.findIndex((i) => i.id === targetId);
      if (from === -1 || to === -1) return;
      const nextGallery = [...gallery];
      const [moved] = nextGallery.splice(from, 1);
      nextGallery.splice(to, 0, moved);
      const reordered = nextGallery.map((item, idx) => ({ ...item, display_order: idx }));

      setItems([...coverRows, ...reordered]);
      saver.add(
        Object.fromEntries(reordered.map((item) => [`${item.id}|display_order`, item.display_order])),
        0
      );
    },
    [draggingId, items, saver]
  );

  const handleDragEnd = useCallback(() => {
    setDraggingId(null);
  }, []);

  const counterText = t.photos.counter
    .replace('{count}', String(galleryItems.length))
    .replace('{max}', String(MAX_BIOGRAPHY_GALLERY_PHOTOS));

  const uploadFooter = (
    <div
      className={cn(
        embedded ? 'pt-2' : 'shrink-0 px-4 pb-4 pt-2 border-t border-border bg-background',
      )}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileInput}
      />
      <Button
        variant="outline"
        className="w-full gap-2"
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading || galleryItems.length >= MAX_BIOGRAPHY_GALLERY_PHOTOS}
      >
        <Upload className="h-4 w-4" />
        {t.photos.uploadButton}
      </Button>
    </div>
  );

  const gallerySection = (
    <>
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="min-w-0">
          <p className="text-xs text-foreground">{t.photos.galleryPhotosHeading}</p>
          <p className="text-[11px] text-muted-foreground">{counterText}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Button
            type="button"
            variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
            size="icon"
            className="h-8 w-8"
            onClick={() => setViewMode('grid')}
            title={t.photos.viewGrid}
            aria-label={t.photos.viewGrid}
            aria-pressed={viewMode === 'grid'}
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant={viewMode === 'detail' ? 'secondary' : 'ghost'}
            size="icon"
            className="h-8 w-8"
            onClick={() => setViewMode('detail')}
            title={t.photos.viewDetail}
            aria-label={t.photos.viewDetail}
            aria-pressed={viewMode === 'detail'}
          >
            <LayoutList className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {galleryItems.length === 0 && !uploading && (
        <div className="flex flex-col items-center justify-center py-8 text-center gap-3">
          <div className="rounded-full bg-muted p-4">
            <ImagePlus className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground max-w-[240px]">
            {t.photos.uploadButton}
          </p>
        </div>
      )}

      {viewMode === 'grid' && galleryItems.length > 0 && (
        <>
          <p className="text-[11px] text-muted-foreground">{t.photos.gridEditHint}</p>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {galleryItems.map((item, index) => (
              <PhotoGridTile
                key={item.id}
                item={item}
                index={index}
                selected={selectedId === item.id}
                dragging={draggingId === item.id}
                onSelect={setSelectedId}
                onDelete={setDeleteTarget}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onDragEnd={handleDragEnd}
              />
            ))}
          </div>
          {selectedItem && (
            <div className="rounded-xl border border-border bg-card p-3 space-y-3">
              <div className="flex gap-3 items-start">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedItem.previewUrl || selectedItem.file_url}
                  alt={selectedItem.file_name ?? ''}
                  className="w-20 h-20 rounded-md object-cover border border-border shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <PhotoMetaFields
                    key={selectedItem.id}
                    item={selectedItem}
                    onCaptionChange={handleCaptionChange}
                    onLayoutChange={handleLayoutChange}
                    compact
                  />
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {viewMode === 'detail' &&
        galleryItems.map((item) => (
          <PhotoCard
            key={item.id}
            item={item}
            onCaptionChange={handleCaptionChange}
            onLayoutChange={handleLayoutChange}
            onDelete={setDeleteTarget}
            dragging={draggingId === item.id}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onDragEnd={handleDragEnd}
          />
        ))}
    </>
  );

  const panelBody = (
    <>
      {saveState === 'error' && (
        <p role="alert" className="text-sm text-destructive">
          {t.editor.notSavedYet}
        </p>
      )}
      {errorMsg && (
        <div className="notice tone-danger text-sm px-3 py-2">
          {errorMsg}
        </div>
      )}

      {uploading && (
        <div className="space-y-1.5">
          <p className="text-xs text-muted-foreground">{t.photos.uploadProgress}</p>
          <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-3">
        <p className="text-xs text-foreground">{t.photos.coverCompositeTitle}</p>
        <input
          ref={coverInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void uploadSpecialCover(file, 'cover');
            e.target.value = '';
          }}
        />
        {coverComposite ? (
          <div className="flex gap-3 items-start">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverComposite.previewUrl || coverComposite.file_url}
              alt=""
              className="w-24 h-32 object-cover rounded-md border border-border"
            />
            <div className="flex flex-col gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-xs"
                disabled={uploading}
                onClick={() => coverInputRef.current?.click()}
              >
                {t.photos.uploadButton}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-xs text-destructive"
                disabled={uploading}
                onClick={() => setDeleteTarget(coverComposite)}
              >
                {t.common.delete}
              </Button>
            </div>
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full text-xs"
            disabled={uploading}
            onClick={() => coverInputRef.current?.click()}
          >
            {t.photos.uploadButton}
          </Button>
        )}
      </div>

      <div className="space-y-2 rounded-xl border border-border bg-muted/30 p-3">
        <p className="text-xs text-foreground">{t.photos.customA5CoverLabel}</p>
        <p className="text-[11px] text-muted-foreground leading-snug">{t.photos.customA5CoverHint}</p>
        <input
          ref={coverA5InputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void uploadSpecialCover(file, 'cover_a5');
            e.target.value = '';
          }}
        />
        {coverA5Row ? (
          <div className="flex gap-3 items-start">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverA5Row.previewUrl || coverA5Row.file_url}
              alt=""
              className="w-24 h-36 object-cover rounded-md border border-border"
            />
            <div className="flex flex-col gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-xs"
                disabled={uploading}
                onClick={() => coverA5InputRef.current?.click()}
              >
                {t.photos.uploadButton}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-xs text-destructive"
                disabled={uploading}
                onClick={() => setDeleteTarget(coverA5Row)}
              >
                {t.common.delete}
              </Button>
            </div>
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full text-xs"
            disabled={uploading}
            onClick={() => coverA5InputRef.current?.click()}
          >
            {t.photos.uploadButton}
          </Button>
        )}
      </div>

      {gallerySection}
    </>
  );

  const deleteDialog = (
    <AlertDialog
      open={!!deleteTarget}
      onOpenChange={(open) => {
        if (!open) setDeleteTarget(null);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t.photos.deleteConfirmTitle}</AlertDialogTitle>
          <AlertDialogDescription>{t.photos.deleteConfirmMessage}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t.common.cancel}</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDeleteConfirm}
            className="bg-brand-wine hover:bg-brand-wineDark text-brand-paper"
          >
            {t.common.delete}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  if (embedded) {
    return (
      <>
        <div className="px-4 py-4 space-y-4">
          {panelBody}
          {uploadFooter}
        </div>
        {deleteDialog}
      </>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      <div className="px-4 py-3 border-b border-border shrink-0 flex items-center justify-between gap-2 min-w-0">
        <h3 className="text-sm text-foreground truncate min-w-0 flex-1 pr-2">{t.photos.panelTitle}</h3>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-muted-foreground">{counterText}</span>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              title={t.common.close}
              aria-label={t.common.close}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 basis-0 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-4 py-4 space-y-4">
        {panelBody}
      </div>

      {uploadFooter}
      {deleteDialog}
    </div>
  );
}
