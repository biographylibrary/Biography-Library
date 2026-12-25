// Copia di tutti i file di Supabase Storage in una cartella. Si esegue dentro il contenitore
// dell'app (node - < scripts/backup-storage.cjs), che ha già indirizzo e chiave di servizio.
// Nessuna dipendenza: solo l'API di Storage.
const { mkdir, writeFile } = require('node:fs/promises');
const { dirname, join, normalize } = require('node:path');

const base = `${(process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '')}/storage/v1`;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const out = process.env.BACKUP_OUT;
const PAGE = 1000;

async function call(path, init = {}) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const res = await fetch(`${base}${path}`, {
        ...init,
        headers: { Authorization: `Bearer ${key}`, apikey: key, 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(60_000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res;
    } catch (err) {
      if (attempt >= 3) throw new Error(`${path}: ${err.message}`);
      await new Promise((resolve) => setTimeout(resolve, attempt * 2_000));
    }
  }
}

async function* files(bucket, folder = '') {
  for (let offset = 0; ; offset += PAGE) {
    const res = await call(`/object/list/${bucket}`, {
      method: 'POST',
      body: JSON.stringify({ prefix: folder, limit: PAGE, offset, sortBy: { column: 'name', order: 'asc' } }),
    });
    const entries = await res.json();
    for (const entry of entries) {
      const path = folder ? `${folder}/${entry.name}` : entry.name;
      if (entry.id) yield path;
      else yield* files(bucket, path);
    }
    if (entries.length < PAGE) return;
  }
}

(async () => {
  if (!key || !out || !base.startsWith('http')) throw new Error('missing configuration');
  const buckets = await (await call('/bucket')).json();
  let count = 0;
  for (const { id: bucket } of buckets) {
    for await (const path of files(bucket)) {
      const target = normalize(join(out, bucket, path));
      if (!target.startsWith(join(out, bucket))) throw new Error('unexpected path');
      const res = await call(`/object/${bucket}/${path.split('/').map(encodeURIComponent).join('/')}`);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, Buffer.from(await res.arrayBuffer()), { mode: 0o600 });
      count += 1;
    }
  }
  console.error(`storage: ${count} files in ${buckets.length} buckets`);
})().catch((err) => {
  console.error('storage backup failed:', err.message);
  process.exit(1);
});
