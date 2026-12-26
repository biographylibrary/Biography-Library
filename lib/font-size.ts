export type FontSize = 'small' | 'normal' | 'large' | 'extra-large';

/** Grandezza del testo di tutta l'app, sull'elemento radice. */
export const fontSizeMap: Record<FontSize, string> = {
  small: '90%',
  normal: '100%',
  large: '115%',
  'extra-large': '130%',
};
