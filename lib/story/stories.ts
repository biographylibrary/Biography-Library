import { getEmptyContent, type BiographyContent } from '@/lib/editor-constants';
import { composeSingleDocument } from '@/lib/editor/single-document';
import { nfc } from '@/lib/nfc';
import { THEMES, themeOf } from '@/lib/story/path';
import { placeStory, replaceBlock, type Block } from '@/lib/story/sheet';
import { supabase } from '@/lib/supabase';

/** Racconto approvato dall'autore, com'è in `biography_stories`. */
export interface Story {
  id: string;
  question_key: string | null;
  question: string;
  body: string;
}

const STORY_COLUMNS = 'id, question_key, question, body';
/** Riletture del foglio prima di arrendersi, se qualcuno ci scrive nello stesso momento. */
const ATTEMPTS = 4;

export async function fetchStories(biographyId: string): Promise<Story[]> {
  const { data, error } = await supabase
    .from('biography_stories')
    .select(STORY_COLUMNS)
    .eq('biography_id', biographyId)
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as Story[];
}

/** Numero e foglio attuali, per l'editor che ha trovato il foglio cambiato. */
export async function fetchSheetState(
  biographyId: string
): Promise<{ rev: number; sheet: string } | null> {
  const { data, error } = await supabase
    .from('biographies')
    .select('stories_rev, content_freeflow')
    .eq('id', biographyId)
    .maybeSingle();
  if (error || !data) return null;
  return { rev: data.stories_rev as number, sheet: (data.content_freeflow as string | null) ?? '' };
}

type SectionTitle = (key: string) => string;

/** Il foglio com'è scritto (`stored`) e come si legge (`sheet`, anche se era ancora diviso in sezioni). */
export async function fetchSheet(
  biographyId: string,
  sectionTitle: SectionTitle
): Promise<{ stored: string | null; sheet: string }> {
  const { data, error } = await supabase
    .from('biographies')
    .select('content, content_freeflow')
    .eq('id', biographyId)
    .maybeSingle();
  if (error || !data) throw new Error('sheet_unavailable');
  const stored = (data.content_freeflow as string | null) ?? null;
  const content = { ...getEmptyContent(), ...((data.content as BiographyContent | null) ?? {}) };
  return { stored, sheet: composeSingleDocument(content, stored, sectionTitle) };
}

async function changeSheet(
  biographyId: string,
  sectionTitle: SectionTitle,
  change: (sheet: string) => string,
  write: (previous: string | null, next: string) => PromiseLike<{ data: unknown; error: unknown }>
): Promise<void> {
  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    const { stored, sheet } = await fetchSheet(biographyId, sectionTitle);
    const result = await write(stored, change(sheet));
    if (result.error) throw new Error('story_not_saved');
    if (result.data !== null) return;
  }
  throw new Error('sheet_busy');
}

/** Conserva il racconto e lo mette nel suo capitolo, in un colpo solo. */
export function keepStory(
  biographyId: string,
  story: Story,
  sectionTitle: SectionTitle,
  otherChapter: string
): Promise<void> {
  const theme = themeOf(story.question_key);
  const title = theme === null ? otherChapter : sectionTitle(THEMES[theme]);
  return changeSheet(
    biographyId,
    sectionTitle,
    (sheet) => placeStory(sheet, story.body, theme, title),
    (previous, next) =>
      supabase.rpc('add_biography_story', {
        p_id: story.id,
        p_biography_id: biographyId,
        p_question_key: story.question_key,
        p_question: story.question,
        p_body: nfc(story.body.trim()),
        p_previous_sheet: previous,
        p_next_sheet: next,
      })
  );
}

/** Il riquadro non è più com'era: qualcuno l'ha riscritto nel frattempo. */
export class BlockChangedError extends Error {}

/** Riscrive un riquadro della biografia, o lo elimina con `source` nullo. */
export function changeBlock(
  biographyId: string,
  block: Block,
  source: string | null,
  sectionTitle: SectionTitle
): Promise<void> {
  return changeSheet(
    biographyId,
    sectionTitle,
    (sheet) => {
      const next = replaceBlock(sheet, block, source);
      if (next === null) throw new BlockChangedError();
      return next;
    },
    (previous, next) =>
      supabase.rpc('change_biography_text', {
        p_biography_id: biographyId,
        p_story_id: block.story?.id ?? null,
        p_body: source === null ? null : nfc(source.trim()),
        p_previous_sheet: previous,
        p_next_sheet: next,
      })
  );
}
