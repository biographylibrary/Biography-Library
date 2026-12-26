import { beforeEach, describe, expect, it, vi } from 'vitest';
import { deleteAccount } from '@/lib/server/delete-account';
import { createFakeDb, type FakeDb } from './helpers/fake-supabase';
import { withFakeStorage } from './helpers/fake-storage';

const UM = 'UM-0000-K3NQ-7FX2-MVP4';
let db: FakeDb;
let files: ReturnType<typeof withFakeStorage>;
let deleteUser: ReturnType<typeof vi.fn>;

const put = (key: string) => files.set(key, { body: 'x', created_at: '' });
const version = (n: number) => ({
  biography_id: 'mia', version_number: n, generated_at: `2026-10-0${n}`, manifest_sha256: 'a', reason: 'publication', status: 'stored',
});

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  db = createFakeDb({
    biographies: [
      { id: 'mia', user_id: 'u1', um_id: UM.toLowerCase().replaceAll('-', '') },
      { id: 'trad', user_id: 'u1', um_id: null },
      { id: 'altrui', user_id: 'u2', um_id: null },
    ],
    archive_package_versions: [version(1), version(2)],
    error_logs: [{ id: 'e1', user_id: 'u1' }, { id: 'e2', user_id: 'u2' }],
    admin_action_log: [{ id: 'l1', target_id: 'u1', details: { email: 'maria@example.org', nota: 1 } }],
  });
  files = withFakeStorage(db);
  for (const key of [
    'biography-photos:u1/mia/a.jpg',
    'voice-clips:u1/voce.ogg',
    'biography-exports:biography-exports/mia/final.pdf',
    'biography-exports:biography-exports/trad/biography.txt',
    `archive:${UM}/index.json`,
    `archive:${UM}/v1/biography.md`,
    `archive:${UM}/v1/media/foto.jpg`,
    `archive:${UM}/v2/biography.md`,
    'biography-photos:u2/altrui/b.jpg',
    'biography-exports:biography-exports/altrui/final.pdf',
  ]) put(key);
  // Come le chiavi esterne del database: con la persona spariscono biografie e versioni.
  deleteUser = vi.fn(async (id: string) => {
    db.tables.biographies = db.tables.biographies.filter((row) => row.user_id !== id);
    db.tables.archive_package_versions = [];
    return { error: null };
  });
  (db.client as unknown as { auth: unknown }).auth = { admin: { deleteUser } };
});

describe('deleteAccount', () => {
  it('toglie foto, voce, file e tutte le versioni d’archivio; gli altri restano', async () => {
    await deleteAccount(db.client, 'u1');
    expect([...files.keys()].sort()).toEqual([
      `archive:${UM}/index.json`,
      'biography-exports:biography-exports/altrui/final.pdf',
      'biography-photos:u2/altrui/b.jpg',
    ]);
    const index = JSON.parse(files.get(`archive:${UM}/index.json`)!.body);
    expect(index.versions.map((v: { version: number; status: string }) => [v.version, v.status])).toEqual([
      [1, 'destroyed'],
      [2, 'destroyed'],
    ]);
  });

  it('nei registri non restano né gli errori né l’indirizzo email', async () => {
    await deleteAccount(db.client, 'u1');
    expect(db.tables.error_logs.map((row) => row.id)).toEqual(['e2']);
    expect(db.tables.admin_action_log[0].details).toEqual({ nota: 1 });
  });

  it('se le righe non si eliminano, i file restano tutti', async () => {
    deleteUser.mockResolvedValueOnce({ error: { message: 'vincolo' } });
    await expect(deleteAccount(db.client, 'u1')).rejects.toThrow('vincolo');
    expect(files.size).toBe(10);
  });

  it('un file che non si toglie finisce nel registro errori, e gli altri spariscono lo stesso', async () => {
    const storage = db.client.storage as unknown as { from: (bucket: string) => { remove: unknown } };
    const from = storage.from;
    const remove = vi.fn(async () => ({ data: null, error: { message: 'rete' } }));
    storage.from = (bucket) => (bucket === 'voice-clips' ? { ...from(bucket), remove } : from(bucket));
    await deleteAccount(db.client, 'u1');
    expect(remove).toHaveBeenCalledTimes(3);
    expect(files.has('voice-clips:u1/voce.ogg')).toBe(true);
    expect(files.has('biography-photos:u1/mia/a.jpg')).toBe(false);
    expect(db.tables.error_logs.at(-1)).toMatchObject({
      message: 'files_left_after_deletion',
      metadata: { left: ['voice-clips:u1'] },
    });
  });
});
