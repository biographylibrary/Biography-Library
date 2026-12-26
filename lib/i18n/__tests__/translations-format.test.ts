import { describe, expect, it } from 'vitest';
import { translations } from '@/lib/i18n/translations';

/** Percorso di ogni testo, con i segnaposto che contiene. */
function texts(value: unknown, path = ''): Array<[string, string]> {
  if (typeof value === 'string') return [[path, value]];
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([key, child]) => texts(child, path ? `${path}.${key}` : key));
}
const placeholders = (text: string) => Array.from(new Set(text.match(/\{\w+\}/g) ?? [])).sort();

describe('formato delle traduzioni', () => {
  it('nessun testo usa la formattazione ICU, che l’app non interpreta', () => {
    for (const [language, entries] of Object.entries(translations)) {
      const raw = texts(entries).filter(([, text]) => /,\s*(plural|select)\s*,/.test(text));
      expect(raw.map(([path]) => `${language}: ${path}`)).toEqual([]);
    }
  });

  it('gli stessi segnaposto compaiono nelle quattro lingue', () => {
    const english = new Map(texts(translations.en));
    const different: string[] = [];
    for (const [language, entries] of Object.entries(translations)) {
      for (const [path, text] of texts(entries)) {
        const base = english.get(path);
        if (base !== undefined && placeholders(base).join() !== placeholders(text).join()) different.push(`${language}: ${path}`);
      }
    }
    expect(different).toEqual([]);
  });
});
