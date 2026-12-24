import type { Block } from '@/lib/story/sheet';
import type { Story } from '@/lib/story/stories';

/** Racconto in rilettura. Con `block` prende il posto di quel riquadro della biografia. */
export type StoryDraft = Story & { block?: Block };

/**
 * Parole già trascritte ma non ancora approvate: restano sul telefono, così
 * chiudere l'app durante la rilettura non le perde.
 */
const key = (userId: string, biographyId: string) => `bl_story_draft_${userId}_${biographyId}`;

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
