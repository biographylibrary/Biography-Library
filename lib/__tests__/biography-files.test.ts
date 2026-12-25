import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { biographyFileHref } from '@/lib/biography-files';
import { BIOGRAPHY_PDF_SELECT } from '@/lib/biography-view-select';

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');
const STORED = 'https://x/storage/v1/object/public/biography-exports/biography-exports/b/final.pdf';

describe('indirizzi dei file di una biografia', () => {
  it('passano dalla rotta che controlla l\'accesso, anche per i valori vecchi', () => {
    expect(biographyFileHref('b', 'pdf', STORED)).toBe('/api/biography/b/files/pdf');
    expect(biographyFileHref('b', 'pdf', STORED, 'a&b')).toBe('/api/biography/b/files/pdf?shareToken=a%26b');
    expect(biographyFileHref('b', 'pdf', ' ')).toBeNull();
  });

  it('le copertine dimostrative restano dove sono', () => {
    expect(biographyFileHref('b', 'cover', 'https://picsum.photos/1')).toBe('https://picsum.photos/1');
  });

  it('catalogo e pagina di lettura non usano gli indirizzi diretti', () => {
    for (const page of ['app/biographies/page.tsx', 'app/biography/[id]/view/page.tsx']) {
      expect(read(page)).not.toMatch(/(href|src)=\{[^}]*(final_pdf_url|export_\w+_url|listing_cover_url)/);
      expect(read(page)).not.toMatch(/setCover\w*\(\{?[^)]*listing_cover_url/);
    }
  });

  it('il PDF creato dall\'autore riceve gli stessi campi del PDF del server', () => {
    const server = read('lib/server/final-pdf-artifacts.ts').match(/'(title, author_name[^']+)'/)![1];
    expect(BIOGRAPHY_PDF_SELECT.split(', ').sort()).toEqual(['id', ...server.split(', ')].sort());
  });
});
