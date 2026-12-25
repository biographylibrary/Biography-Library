import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { biographyFilePath, type BiographyFileKind } from '@/lib/biography-files';
import { withFakeStorage } from '@/lib/server/__tests__/helpers/fake-storage';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

const ID = '11111111-1111-4111-8111-111111111111';
let db: FakeDb;
let userId: string | null;

vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));
vi.mock('@/lib/server/onboarding-api-auth', () => ({
  getAuthenticatedUser: async () => (userId ? { user: { id: userId } } : { error: 'no', status: 401 }),
}));

import { GET } from '@/app/api/biography/[id]/files/[kind]/route';

const url = (name: string) => `https://x/storage/v1/object/public/biography-exports/biography-exports/${ID}/${name}`;

function seed(over: Record<string, unknown> = {}) {
  userId = null;
  db = createFakeDb({
    profiles: [{ id: 'staff', role: 'reviewer' }, { id: 'altro', role: 'user' }],
    biographies: [
      {
        id: ID, user_id: 'autore', status: 'published', visibility: 'private',
        final_pdf_url: url('final.pdf'), export_txt_url: url('biography.txt'),
        export_docx_url: url('biography.docx'), listing_cover_url: url('listing-cover.jpg'), ...over,
      },
    ],
  });
  const files = withFakeStorage(db);
  for (const kind of ['pdf', 'txt', 'docx', 'cover'] as BiographyFileKind[]) {
    files.set(`biography-exports:${biographyFilePath(ID, kind)}`, { body: kind, created_at: '' });
  }
  (db.client as unknown as { rpc: unknown }).rpc = async (name: string, args: { p_token?: string }) =>
    name === 'get_biography_by_share_token'
      ? { data: args.p_token === 'codice' ? [{ id: ID }] : [], error: null }
      : { data: true, error: null };
}

const get = (kind: string, query = '') =>
  GET(
    new NextRequest(`http://localhost/api/biography/${ID}/files/${kind}${query}`, {
      headers: userId ? { authorization: 'Bearer jwt' } : {},
    }),
    { params: Promise.resolve({ id: ID, kind }) }
  );

beforeEach(() => seed());

describe('GET /api/biography/[id]/files/[kind]', () => {
  it('pubblica: chiunque, con un indirizzo firmato che scade', async () => {
    seed({ visibility: 'public' });
    const pdf = await get('pdf');
    expect(pdf.status).toBe(302);
    expect(pdf.headers.get('location')).toMatch(/\/sign\/.*final\.pdf\?s=300$/);
    expect(pdf.headers.get('cache-control')).toContain('no-store');
    expect((await get('docx')).headers.get('location')).toContain('download');
  });

  it('privata: rifiuta chi non ha titolo, serve autore, staff e link con codice', async () => {
    expect((await get('pdf')).status).toBe(403);
    expect((await get('pdf', '?shareToken=sbagliato')).status).toBe(403);
    expect((await get('pdf', '?shareToken=codice')).status).toBe(302);
    for (const [who, status] of [['altro', 403], ['autore', 200], ['staff', 200]] as const) {
      userId = who;
      expect((await get('pdf', '?format=json')).status, who).toBe(status);
    }
  });

  it.each(['draft', 'removed', 'under_review'])('stato %s: nessun file, neanche all\'autore', async (status) => {
    seed({ status, visibility: 'public' });
    userId = 'autore';
    expect((await get('pdf', '?format=json')).status).toBe(404);
  });

  it('copertina: memorizzabile solo se la biografia è pubblica', async () => {
    const hidden = await get('cover', '?shareToken=codice');
    expect(await hidden.text()).toBe('cover');
    expect(hidden.headers.get('cache-control')).toBe('private, no-store');
    seed({ visibility: 'public' });
    const open = await get('cover');
    expect(open.headers.get('content-type')).toBe('image/jpeg');
    expect(open.headers.get('cache-control')).toBe('public, max-age=3600');
  });

  it('404 per un tipo sconosciuto o un file che non c\'è', async () => {
    seed({ visibility: 'public', final_pdf_url: null });
    expect((await get('pdf')).status).toBe(404);
    expect((await get('toString')).status).toBe(404);
  });
});
