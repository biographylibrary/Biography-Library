'use client';

import { useEffect, useRef, useState } from 'react';
import { createSheetAutosave, type SaveStatus, type SheetAutosave } from '@/lib/editor/sheet-autosave';
import { readSheet, writeSheet } from '@/lib/editor/sheet-store';
import { useWorkInProgress } from '@/lib/work-in-progress';

/** Rete di sicurezza, oltre al salvataggio poco dopo l'ultima modifica. */
const SAFETY_INTERVAL_MS = 10_000;

/** `createSheetAutosave` legato all'editor: salva anche quando si nasconde, si chiude o si lascia la pagina. */
export function useSheetAutosave(options: {
  biographyId: string;
  canWrite: () => boolean;
  /** Tutte le colonne che viaggiano con il foglio. */
  buildPayload: (sheet: string) => Record<string, unknown>;
  onSaved: (payload: Record<string, unknown>) => void;
}): { autosave: SheetAutosave; sheet: string; saveStatus: SaveStatus } {
  const [sheet, setSheet] = useState('');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const autosaveRef = useRef<SheetAutosave | null>(null);
  autosaveRef.current ??= createSheetAutosave({
    read: () => readSheet(optionsRef.current.biographyId),
    write: async (text, known, leaving) => {
      const { biographyId, buildPayload, onSaved } = optionsRef.current;
      const payload = buildPayload(text);
      const saved = await writeSheet(biographyId, payload, known, leaving);
      if (saved) onSaved(payload);
      return saved;
    },
    canWrite: () => optionsRef.current.canWrite(),
    onStatus: setSaveStatus,
    onSheet: setSheet,
  });
  const autosave = autosaveRef.current;

  useWorkInProgress(saveStatus !== 'saved');
  useEffect(() => {
    const interval = setInterval(autosave.background, SAFETY_INTERVAL_MS);
    const onClose = () => autosave.leave(true);
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') autosave.leave(false);
      else void autosave.catchUp().then(autosave.background);
    };
    window.addEventListener('beforeunload', onClose);
    window.addEventListener('pagehide', onClose);
    window.addEventListener('online', autosave.background);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(interval);
      window.removeEventListener('beforeunload', onClose);
      window.removeEventListener('pagehide', onClose);
      window.removeEventListener('online', autosave.background);
      document.removeEventListener('visibilitychange', onVisibility);
      autosave.leave(false);
    };
  }, [autosave]);

  return { autosave, sheet, saveStatus };
}
