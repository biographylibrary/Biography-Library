import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

/**
 * I motori di PDF, Word e importazione pesano centinaia di kilobyte: chi apre una pagina non deve
 * scaricarli finché non chiede un file. Si seguono gli import statici, che finiscono nel pacchetto
 * della pagina; `import()` e `import type` restano fuori.
 */
const ENGINES = ['jspdf', 'docx', 'jszip', 'mammoth', 'rtf.js', 'file-saver'];
const STATIC_IMPORT = /^(?:import|export)\s+(?!type\b)(?:[^'";]*?\sfrom\s+)?['"]([^'"]+)['"]/gm;

function resolve(name: string, from: string): string | null {
  const base = name.startsWith('@/') ? join(process.cwd(), name.slice(2)) : join(from, '..', name);
  return ['.ts', '.tsx', '/index.ts', '/index.tsx'].map((end) => base + end).find(existsSync) ?? null;
}

function enginesReached(entry: string): string[] {
  const seen = new Set<string>();
  const found: string[] = [];
  const visit = (file: string, path: string[]) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const [, name] of readFileSync(file, 'utf8').matchAll(STATIC_IMPORT)) {
      if (ENGINES.includes(name)) found.push([...path, name].join(' > '));
      const next = /^(@\/|\.)/.test(name) ? resolve(name, file) : null;
      if (next) visit(next, [...path, name]);
    }
  };
  visit(join(process.cwd(), entry), [entry]);
  return found;
}

it.each([
  'app/biography/[id]/view/page.tsx',
  'components/export/AdvancedExportDialog.tsx',
  'lib/text-import-parser.ts',
  'lib/pdf-readiness.ts',
])('%s non porta con sé i motori dei file', (entry) => {
  expect(enginesReached(entry)).toEqual([]);
});

it('il controllo riconosce un import statico', () => {
  expect(enginesReached('lib/pdf-export.ts')).toContain('lib/pdf-export.ts > jspdf');
});
