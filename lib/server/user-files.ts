import { BIOGRAPHY_FILES, biographyFilePath, EXPORTS_BUCKET, type BiographyFileKind } from '@/lib/biography-files';
import { CLEARED_FILE_COLUMNS } from '@/lib/server/publication-text';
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

/** Toglie PDF, testo, Word e copertine del catalogo di tutte le biografie di una persona. */
export async function removeUserExports(svc: AnyClient, userId: string): Promise<void> {
  const { data, error } = await svc.from('biographies').select('id').eq('user_id', userId);
  if (error) throw new Error(error.message);
  const paths = ((data ?? []) as { id: string }[]).flatMap(({ id }) =>
    (Object.keys(BIOGRAPHY_FILES) as BiographyFileKind[]).map((kind) => biographyFilePath(id, kind))
  );
  if (paths.length === 0) return;
  const { error: removeError } = await svc.storage.from(EXPORTS_BUCKET).remove(paths);
  if (removeError) throw new Error(removeError.message);
  // Se l'eliminazione dell'account poi non riesce, il lavoro giornaliero rifà i file mancanti.
  const { error: updateError } = await svc.from('biographies').update(CLEARED_FILE_COLUMNS).eq('user_id', userId);
  if (updateError) throw new Error(updateError.message);
}
