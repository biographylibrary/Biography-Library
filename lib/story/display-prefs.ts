/** Come vedere la schermata semplice: vale per il dispositivo, non per l'account. */
export const TEXT_SIZES = [1, 1.2, 1.45] as const;

export interface DisplayPrefs {
  size: (typeof TEXT_SIZES)[number];
  contrast: boolean;
}

const KEY = 'bl_story_display';

export function readDisplayPrefs(): DisplayPrefs {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<DisplayPrefs>;
    return {
      size: TEXT_SIZES.find((size) => size === saved.size) ?? 1,
      contrast: saved.contrast === true,
    };
  } catch {
    return { size: 1, contrast: false };
  }
}

export function writeDisplayPrefs(prefs: DisplayPrefs): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    /* senza memoria la scelta vale finché l'app resta aperta */
  }
}
