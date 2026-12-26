import { PHOTO_BUCKET, storagePathFromFileUrl } from '@/lib/photo-path';
import type { AnyClient } from '@/lib/server/service-client';

export { PHOTO_BUCKET, storagePathFromFileUrl };

/** Quanto dura l'indirizzo firmato consegnato a chi legge. */
const SIGNED_URL_SECONDS = 3600;

/** Le colonne che servono per sapere a chi appartiene il file di una riga. */
export interface PhotoRow {
  file_url: string;
  user_id: string;
  biography_id: string;
}

/**
 * Percorso del file, solo se sta nella cartella della biografia a cui la riga appartiene.
 * Il server legge, firma e cancella con la chiave di servizio, che apre ogni cartella: un
 * indirizzo scritto nella riga non basta per fidarsi. Null se il file è di qualcun altro.
 */
export function ownedPhotoPath(row: PhotoRow): string | null {
  const path = storagePathFromFileUrl(row.file_url);
  if (path.split('/').includes('..')) return null;
  return path.startsWith(`${row.user_id}/${row.biography_id}/`) ? path : null;
}

/** Indirizzo temporaneo della foto; null se non è leggibile. Mai l'indirizzo grezzo: il bucket è privato. */
export async function signPhotoUrl(svc: AnyClient, row: PhotoRow): Promise<string | null> {
  const path = ownedPhotoPath(row);
  if (!path) return null;
  const { data } = await svc.storage.from(PHOTO_BUCKET).createSignedUrl(path, SIGNED_URL_SECONDS);
  return data?.signedUrl ?? null;
}

/** Contenuto della foto. Lancia se manca: chi conserva o controlla non deve scambiarla per «nessuna foto». */
export async function downloadPhoto(svc: AnyClient, row: PhotoRow): Promise<Buffer> {
  const path = ownedPhotoPath(row);
  if (!path) throw new Error('photo_download_failed: path_not_owned');
  const { data, error } = await svc.storage.from(PHOTO_BUCKET).download(path);
  if (error || !data) throw new Error(`photo_download_failed: ${error?.message ?? 'empty'}`);
  return Buffer.from(await data.arrayBuffer());
}
