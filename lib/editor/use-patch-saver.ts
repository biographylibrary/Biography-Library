'use client';

import { useEffect, useRef, useState } from 'react';
import { createPatchSaver, type PatchSaver, type PatchState } from '@/lib/editor/patch-saver';
import { useWorkInProgress } from '@/lib/work-in-progress';

/** `createPatchSaver` legato a un componente: salva anche quando si chiude o si cambia app. */
export function usePatchSaver<T extends object>(
  save: (patch: Partial<T>) => Promise<boolean>
): { saver: PatchSaver<T>; state: PatchState } {
  const [state, setState] = useState<PatchState>('saved');
  const saveRef = useRef(save);
  saveRef.current = save;
  const saverRef = useRef<PatchSaver<T> | null>(null);
  saverRef.current ??= createPatchSaver<T>((patch) => saveRef.current(patch), setState);
  const saver = saverRef.current;

  useWorkInProgress(state !== 'saved');
  useEffect(() => {
    const flush = () => void saver.flush();
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('pagehide', flush);
    window.addEventListener('online', flush);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('online', flush);
      document.removeEventListener('visibilitychange', onVisibility);
      flush();
    };
  }, [saver]);

  return { saver, state };
}
