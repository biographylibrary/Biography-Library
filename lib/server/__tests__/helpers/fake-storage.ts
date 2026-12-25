import type { FakeDb } from './fake-supabase';

export interface FakeFile {
  body: string;
  created_at: string;
}

/** Archivio file in memoria da aggiungere alla base finta; le chiavi sono «contenitore:percorso». */
export function withFakeStorage(db: FakeDb, options: { failUpload?: (path: string) => boolean } = {}) {
  const files = new Map<string, FakeFile>();
  const missing = { data: null, error: { message: 'not found' } };
  (db.client as unknown as { storage: unknown }).storage = {
    from: (bucket: string) => ({
      async list(dir: string) {
        const prefix = `${bucket}:${dir}/`;
        const items = new Map<string, { name: string; id: string | null; created_at: string | null }>();
        for (const [key, file] of files) {
          if (!key.startsWith(prefix)) continue;
          const [name, ...rest] = key.slice(prefix.length).split('/');
          items.set(name, rest.length > 0 ? { name, id: null, created_at: null } : { name, id: key, created_at: file.created_at });
        }
        return { data: [...items.values()], error: null };
      },
      async upload(path: string, body: Buffer | ArrayBuffer | string, opts?: { upsert?: boolean }) {
        if (options.failUpload?.(path)) return { data: null, error: { message: 'upload_failed' } };
        const key = `${bucket}:${path}`;
        if (files.has(key) && !opts?.upsert) return { data: null, error: { message: 'exists' } };
        const text = typeof body === 'string' ? body : Buffer.from(body as ArrayBuffer).toString('utf8');
        files.set(key, { body: text, created_at: new Date().toISOString() });
        return { data: { path }, error: null };
      },
      async download(path: string) {
        const file = files.get(`${bucket}:${path}`);
        return file ? { data: new Blob([file.body]), error: null } : missing;
      },
      async remove(paths: string[]) {
        for (const path of paths) files.delete(`${bucket}:${path}`);
        return { data: [], error: null };
      },
      getPublicUrl: (path: string) => ({ data: { publicUrl: `https://x/storage/v1/object/public/${bucket}/${path}` } }),
      async createSignedUrl(path: string, seconds: number, opts?: { download?: boolean }) {
        if (!files.has(`${bucket}:${path}`)) return missing;
        return { data: { signedUrl: `https://x/sign/${path}?s=${seconds}${opts?.download ? '&download=' : ''}` }, error: null };
      },
    }),
  };
  return files;
}
