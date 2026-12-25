import type { PhotoToScreen } from '@/lib/agents/screening/run-photo-screening';
import { PHOTO_BUCKET, storagePathFromFileUrl } from '@/lib/server/photo-storage';
import type { AnyClient } from '@/lib/server/service-client';

/** Basta per leggere un documento o un cartello, senza spedire l'originale. */
const MAX_SIDE = 1280;

export interface PublicationPhotos {
  photos: PhotoToScreen[];
  /** Quali file andranno online. Se cambia fra il controllo e la pubblicazione, non si pubblica. */
  key: string;
}

type MediaRow = { id: string; file_url: string; layout: string | null; display_order: number | null };

/** Copertina e galleria come le vedrà il pubblico: per un'edizione sono quelle dell'originale. */
export async function listPublicationPhotos(client: AnyClient, biographyId: string): Promise<PublicationPhotos> {
  // Qui un errore di lettura deve fermare tutto: «nessuna foto» varrebbe come «foto pulite».
  const { data: bio, error: bioError } = await client
    .from('biographies')
    .select('translation_of')
    .eq('id', biographyId)
    .maybeSingle();
  if (bioError) throw new Error(`photo_owner_failed: ${bioError.message}`);
  const ownerId = (bio as { translation_of?: string | null } | null)?.translation_of || biographyId;
  const { data, error } = await client
    .from('biography_media')
    .select('id, file_url, layout, display_order')
    .eq('biography_id', ownerId)
    .order('display_order', { ascending: true });
  if (error) throw new Error(`photo_list_failed: ${error.message}`);

  const rows = ((data ?? []) as MediaRow[]).filter((r) => Boolean(r.file_url));
  const seen = new Set<string>();
  const photos: PhotoToScreen[] = [];
  let number = 0;
  for (const row of rows) {
    const isCover = row.layout === 'cover' || row.layout === 'cover_a5';
    if (!isCover) number += 1;
    const path = storagePathFromFileUrl(row.file_url);
    // Le due copertine usano lo stesso file: si guarda una volta sola.
    if (seen.has(path)) continue;
    seen.add(path);
    photos.push({
      mediaId: row.id,
      key: isCover ? 'photo:cover' : `photo:${number}`,
      load: async () => {
        const { data: file, error: downloadError } = await client.storage.from(PHOTO_BUCKET).download(path);
        if (downloadError || !file) throw new Error(`photo_download_failed: ${downloadError?.message ?? 'empty'}`);
        const { default: sharp } = await import('sharp');
        const jpeg = await sharp(Buffer.from(await file.arrayBuffer()))
          .rotate()
          .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
          .jpeg({ quality: 80 })
          .toBuffer();
        return `data:image/jpeg;base64,${jpeg.toString('base64')}`;
      },
    });
  }
  return { photos, key: Array.from(seen).sort().join('\n') };
}
