import { Globe, Lock, Users, type LucideIcon } from 'lucide-react';
import type { Translations } from '@/lib/i18n/translations';

export type BiographyVisibility = 'private' | 'link-only' | 'public';

/** Chi può leggere una biografia: valore, icona e testi, uguali in ogni punto in cui si sceglie. */
export const VISIBILITY_OPTIONS = [
  { value: 'private', icon: Lock, labelKey: 'private', shortKey: 'onlyYouCanAccess', descriptionKey: 'privateModeDescription' },
  { value: 'link-only', icon: Users, labelKey: 'family', shortKey: 'shareWithFamily', descriptionKey: 'familyModeDescription' },
  { value: 'public', icon: Globe, labelKey: 'public', shortKey: 'anyoneWithLink', descriptionKey: 'publicModeDescription' },
] as const satisfies ReadonlyArray<{
  value: BiographyVisibility;
  icon: LucideIcon;
  /** In `t.dashboard`. */
  labelKey: keyof Translations['dashboard'];
  /** In `t.biography`: una riga, per i moduli di creazione. */
  shortKey: keyof Translations['biography'];
  /** In `t.share`: la spiegazione intera, per la finestra «Visibilità». */
  descriptionKey: keyof Translations['share'];
}>;

export function visibilityOption(value: BiographyVisibility) {
  return VISIBILITY_OPTIONS.find((option) => option.value === value) ?? VISIBILITY_OPTIONS[0];
}
