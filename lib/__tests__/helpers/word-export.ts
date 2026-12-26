import { vi } from 'vitest';

const saved: Array<{ blob: Blob; name: string }> = [];
vi.mock('file-saver', () => ({ saveAs: (blob: Blob, name: string) => saved.push({ blob, name }) }));

import { exportAsDOCX } from '@/lib/export-utils';

export const WORD_BIOGRAPHY = { title: 'Titolo', author_name: 'Autore', created_at: '2026-01-01T10:00:00Z' };

/** jsdom non ha `Blob.arrayBuffer`. */
function bytes(blob: Blob): Promise<Buffer> {
  if (typeof FileReader === 'undefined') return blob.arrayBuffer().then((data) => Buffer.from(data));
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(Buffer.from(new Uint8Array(reader.result as ArrayBuffer)));
    reader.readAsArrayBuffer(blob);
  });
}

/** Il file che `exportAsDOCX` farebbe scaricare. */
export async function wordFile(...args: Parameters<typeof exportAsDOCX>): Promise<{ name: string; buffer: Buffer }> {
  saved.length = 0;
  await exportAsDOCX(...args);
  return { name: saved[0].name, buffer: await bytes(saved[0].blob) };
}

/** Un foglio esportato in Word con la copertina di prova. */
export async function wordOf(content: string): Promise<Buffer> {
  return (await wordFile({ ...WORD_BIOGRAPHY, content_freeflow: content })).buffer;
}
