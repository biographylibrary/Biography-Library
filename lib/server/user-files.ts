import { buildIndexJson, type ArchiveVersionEntry } from '@/lib/archive-package';
import { EXPORTS_BUCKET } from '@/lib/biography-files';
import { PHOTO_BUCKET } from '@/lib/server/photo-storage';
import type { AnyClient } from '@/lib/server/service-client';
import { toCanonical } from '@/lib/um-id';

const ARCHIVE_BUCKET = 'archive';
const VOICE_BUCKET = 'voice-clips';
const PAGE = 100;
const ATTEMPTS = 3;

/** Riga del registro errori con i file da togliere a mano: la pulizia periodica non la tocca. */
export const FILES_LEFT_MESSAGE = 'files_left_after_deletion';

type Folder = { bucket: string; path: string };

/** Dove stanno i file di una o più biografie: si raccoglie prima di eliminare le righe, che portano l'elenco. */
export interface StoredFiles {
  folders: Folder[];
  archives: { umId: string; versions: ArchiveVersionEntry[] }[];
}

/** Tutti i file di una cartella, comprese le sottocartelle. */
export async function listFiles(svc: AnyClient, { bucket, path }: Folder): Promise<string[]> {
  const files: string[] = [];
  const folders = [path];
  while (folders.length) {
    const folder = folders.pop() as string;
    for (let offset = 0; ; offset += PAGE) {
      const { data, error } = await svc.storage.from(bucket).list(folder, { limit: PAGE, offset });
      if (error) throw new Error(error.message);
      for (const entry of data ?? []) {
        // Le cartelle non hanno un identificativo proprio.
        (entry.id ? files : folders).push(`${folder}/${entry.name}`);
      }
      if ((data ?? []).length < PAGE) break;
    }
  }
  return files;
}

async function removeFiles(svc: AnyClient, bucket: string, paths: string[]): Promise<void> {
  for (let i = 0; i < paths.length; i += PAGE) {
    const { error } = await svc.storage.from(bucket).remove(paths.slice(i, i + PAGE));
    if (error) throw new Error(error.message);
  }
}

/** Foto, file definitivi e pacchetti di conservazione delle biografie indicate. */
export async function collectBiographyFiles(
  svc: AnyClient,
  biographies: { id: string; user_id: string; um_id: string | null }[]
): Promise<StoredFiles> {
  if (biographies.length === 0) return { folders: [], archives: [] };
  const { data, error } = await svc
    .from('archive_package_versions')
    .select('biography_id, version_number, generated_at, manifest_sha256')
    .in('biography_id', biographies.map((bio) => bio.id));
  if (error) throw new Error(error.message);
  const versions = (data ?? []) as {
    biography_id: string;
    version_number: number;
    generated_at: string;
    manifest_sha256: string;
  }[];
  return {
    folders: biographies.flatMap(({ id, user_id }) => [
      { bucket: PHOTO_BUCKET, path: `${user_id}/${id}` },
      { bucket: EXPORTS_BUCKET, path: `${EXPORTS_BUCKET}/${id}` },
    ]),
    archives: biographies
      .filter((bio) => bio.um_id)
      .map((bio) => ({
        umId: toCanonical(bio.um_id as string),
        versions: versions
          .filter((row) => row.biography_id === bio.id)
          .map((row) => ({
            version: row.version_number,
            generated_at: row.generated_at,
            manifest_sha256: row.manifest_sha256,
            reason: 'data_protection',
            status: 'destroyed',
          })),
      })),
  };
}

/** Le cartelle intere della persona, oltre ai file delle sue biografie. */
export async function collectUserFiles(svc: AnyClient, userId: string): Promise<StoredFiles> {
  const { data, error } = await svc.from('biographies').select('id, user_id, um_id').eq('user_id', userId);
  if (error) throw new Error(error.message);
  const files = await collectBiographyFiles(svc, (data ?? []) as Parameters<typeof collectBiographyFiles>[1]);
  return {
    ...files,
    folders: [{ bucket: PHOTO_BUCKET, path: userId }, { bucket: VOICE_BUCKET, path: userId }, ...files.folders],
  };
}

/** Toglie tutte le versioni depositate; resta solo un index.json che le dichiara distrutte, senza dati personali. */
async function destroyArchive(svc: AnyClient, { umId, versions }: StoredFiles['archives'][number]): Promise<void> {
  const index = `${umId}/index.json`;
  const files = await listFiles(svc, { bucket: ARCHIVE_BUCKET, path: umId });
  if (files.length === 0 && versions.length === 0) return;
  await removeFiles(svc, ARCHIVE_BUCKET, files.filter((path) => path !== index));
  const { error } = await svc.storage.from(ARCHIVE_BUCKET).upload(index, Buffer.from(buildIndexJson(umId, versions), 'utf8'), {
    contentType: 'application/json',
    upsert: true,
  });
  if (error) throw new Error(error.message);
}

/**
 * Da chiamare dopo aver eliminato le righe. A quel punto non si torna indietro: quello che non si
 * riesce a togliere si riprova subito e poi si scrive nel registro errori, con i percorsi, perché
 * qualcuno possa completare la rimozione.
 */
export async function removeStoredFiles(svc: AnyClient, files: StoredFiles): Promise<void> {
  const jobs = [
    ...files.folders.map((folder) => ({
      where: `${folder.bucket}:${folder.path}`,
      run: async () => removeFiles(svc, folder.bucket, await listFiles(svc, folder)),
    })),
    ...files.archives.map((archive) => ({
      where: `${ARCHIVE_BUCKET}:${archive.umId}`,
      run: () => destroyArchive(svc, archive),
    })),
  ];
  const left: string[] = [];
  for (const { where, run } of jobs) {
    for (let attempt = 1; ; attempt += 1) {
      try {
        await run();
        break;
      } catch (err) {
        if (attempt < ATTEMPTS) continue;
        console.error('[user-files] not removed', where, err instanceof Error ? err.message : err);
        left.push(where);
        break;
      }
    }
  }
  if (left.length === 0) return;
  const { error } = await svc.from('error_logs').insert({
    level: 'critical',
    source: 'server',
    message: FILES_LEFT_MESSAGE,
    metadata: { left },
  });
  if (error) console.error('[user-files] log', error.message);
}
