'use client';

import { useEffect, useState, type ComponentType } from 'react';
import dynamic from 'next/dynamic';
import { toast } from 'sonner';
import { useTranslation } from '@/lib/i18n/i18n-context';

type DialogProps = { open: boolean; onOpenChange: (open: boolean) => void };

/** Il file della finestra non è arrivato: lo si dice, e l'editor con il testo aperto resta dov'è. */
function DialogUnavailable({ open, onOpenChange }: DialogProps) {
  const { t } = useTranslation();
  useEffect(() => {
    if (!open) return;
    toast.error(t.toast.requestFailed);
    onOpenChange(false);
  }, [open, onOpenChange, t]);
  return null;
}

/** Finestra scaricata solo alla prima apertura: porta con sé librerie che l'editor non usa. */
function lazyDialog<P extends DialogProps>(load: () => Promise<ComponentType<P>>) {
  const Dialog = dynamic<P>(
    () =>
      load().catch((err) => {
        console.error('[editor] finestra non caricata:', err);
        return DialogUnavailable as ComponentType<P>;
      }),
    { ssr: false }
  );
  return function LazyDialog(props: P) {
    const [opened, setOpened] = useState(props.open);
    if (props.open && !opened) setOpened(true);
    return opened ? <Dialog {...props} /> : null;
  };
}

export const ImportTextDialog = lazyDialog(() =>
  import('@/components/editor/import-text-dialog').then((m) => m.ImportTextDialog)
);
export const AdvancedExportDialog = lazyDialog(() =>
  import('@/components/export/AdvancedExportDialog').then((m) => m.AdvancedExportDialog)
);
