import { expect, it } from 'vitest';
import { storagePathFromFileUrl } from '@/lib/photo-path';

it('il percorso della foto si ricava dall\'indirizzo, decodificato, o resta com\'è', () => {
  const url = 'https://x.supabase.co/storage/v1/object/public/biography-photos/u/b/foto%20di%20casa.jpg';
  expect(storagePathFromFileUrl(url)).toBe('u/b/foto di casa.jpg');
  expect(storagePathFromFileUrl('u/b/a.jpg')).toBe('u/b/a.jpg');
  expect(storagePathFromFileUrl('https://altrove.test/a.jpg')).toBe('https://altrove.test/a.jpg');
});
