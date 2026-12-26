import type { Translations } from '@/lib/i18n/translations';
import { photoLabel } from '@/lib/review/highlight';

/** Nome di un blocco del testo esaminato: foto, parte del libro o sezione. */
export function blockLabel(key: string, t: Translations): string {
  return (
    photoLabel(key, { photo: t.editor.authorCheck.photo, cover: t.editor.authorCheck.cover }) ??
    t.admin.reviewBlocks[key] ??
    (t.sectionTitles as Record<string, string>)[key] ??
    key
  );
}
