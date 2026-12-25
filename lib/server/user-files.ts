import type { AnyClient } from '@/lib/server/service-client';

const BUCKET = 'biography-photos';
const PAGE = 100;

/** Toglie tutte le foto di una persona: una cartella per biografia, con eventuali sottocartelle. */
export async function removeUserPhotos(svc: AnyClient, userId: string): Promise<void> {
  const files: string[] = [];
  const folders = [userId];
  while (folders.length) {
    const folder = folders.pop() as string;
    for (let offset = 0; ; offset += PAGE) {
      const { data, error } = await svc.storage.from(BUCKET).list(folder, { limit: PAGE, offset });
      if (error) throw new Error(error.message);
      for (const entry of data ?? []) {
        // Le cartelle non hanno un identificativo proprio.
        (entry.id ? files : folders).push(`${folder}/${entry.name}`);
      }
      if ((data ?? []).length < PAGE) break;
    }
  }
  for (let i = 0; i < files.length; i += PAGE) {
    const { error } = await svc.storage.from(BUCKET).remove(files.slice(i, i + PAGE));
    if (error) throw new Error(error.message);
  }
}
