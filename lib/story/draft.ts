import type { Block } from '@/lib/story/sheet';
import type { Story } from '@/lib/story/stories';

/** Racconto in rilettura. Con `block` prende il posto di quel riquadro della biografia. */
export type StoryDraft = Story & { block?: Block };

/** A che cosa serve ciò che si dice in «Racconta». Resta con la registrazione, per riprenderla al posto giusto. */
export interface StoryContext {
  purpose: 'new' | 'more' | 'addTo' | 'retell' | 'fix';
  question_key: string | null;
  question: string;
  /** Bozza a cui si aggiunge, con «more». */
  draftId?: string;
  /** Riquadro da correggere, ampliare o rifare. */
  block?: Block;
}

/**
 * Parole già trascritte ma non ancora approvate: restano sul telefono, così
 * chiudere l'app durante la rilettura non le perde.
 */
const PREFIX = 'bl_story_draft_';
const key = (userId: string, biographyId: string) => `${PREFIX}${userId}_${biographyId}`;

export function readStoryDraft(userId: string, biographyId: string): StoryDraft | null {
  try {
    const draft = JSON.parse(localStorage.getItem(key(userId, biographyId)) ?? 'null') as StoryDraft | null;
    return draft && typeof draft.body === 'string' && draft.id ? draft : null;
  } catch {
    return null;
  }
}

export function writeStoryDraft(userId: string, biographyId: string, draft: StoryDraft | null): void {
  try {
    if (draft) localStorage.setItem(key(userId, biographyId), JSON.stringify(draft));
    else localStorage.removeItem(key(userId, biographyId));
  } catch {
    /* memoria piena o bloccata: il testo resta comunque sullo schermo */
  }
}

/** Alla cancellazione di una biografia, la sua bozza non resta su questo dispositivo. */
export function clearStoryDraft(biographyId: string): void {
  try {
    for (const name of Object.keys(localStorage)) {
      if (name.startsWith(PREFIX) && name.endsWith(`_${biographyId}`)) localStorage.removeItem(name);
    }
  } catch {
    /* memoria bloccata: non c'è nulla da togliere */
  }
}
