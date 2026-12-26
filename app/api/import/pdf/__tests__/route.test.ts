import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

const state = vi.hoisted(() => ({ user: null as { id: string } | null }));
const read = vi.hoisted(() => vi.fn());
const db = createFakeDb({ biographies: [{ id: 'mia', user_id: 'autore' }, { id: 'altrui', user_id: 'altro' }] });

vi.mock('@/lib/server/onboarding-api-auth', () => ({
  getAuthenticatedUser: async () => (state.user ? { user: state.user } : { error: new Response(null, { status: 401 }) }),
}));
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));
vi.mock('@/lib/server/read-import-pdf', () => {
  class TooManyPagesError extends Error {}
  return { readImportPdf: read, TooManyPagesError };
});

import { TooManyPagesError } from '@/lib/server/read-import-pdf';
import { POST } from '../route';

const MB = 1024 * 1024;

function request({ query = '', formId, length }: { query?: string; formId?: string; length?: number }) {
  const body = new FormData();
  body.set('file', new File(['%PDF-'], 'libro.pdf', { type: 'application/pdf' }));
  if (formId) body.set('biographyId', formId);
  const req = new NextRequest(`https://app.test/api/import/pdf${query}`, {
    method: 'POST',
    body,
    headers: length ? { 'content-length': String(length) } : {},
  });
  return { req, formData: vi.spyOn(req, 'formData') };
}

const answer = async (req: NextRequest) => {
  const res = await POST(req);
  return [res.status, (await res.json()).error ?? 'ok'];
};

beforeEach(() => {
  state.user = { id: 'autore' };
  read.mockReset().mockResolvedValue({
    hasText: true, bodyHasText: true, htmlAll: '<p>a</p>', htmlAfterCover: '',
    previewJpeg: Buffer.from('p'), coverJpeg: Buffer.from('c'),
  });
});

describe('importazione di un PDF: controlli prima di leggere il corpo', () => {
  it.each([
    ['senza accesso', { query: '?biographyId=mia' }, null, [401, 'auth']],
    ['file dichiarato troppo grande', { query: '?biographyId=mia', length: 40 * MB }, { id: 'autore' }, [413, 'too_large']],
    ['biografia di un altro', { query: '?biographyId=altrui' }, { id: 'autore' }, [403, 'forbidden']],
  ])('%s', async (_name, options, user, expected) => {
    state.user = user;
    const { req, formData } = request(options);
    expect(await answer(req)).toEqual(expected);
    expect(formData).not.toHaveBeenCalled();
  });

  it('legge il file dell\'autore', async () => {
    expect(await answer(request({ query: '?biographyId=mia' }).req)).toEqual([200, 'ok']);
  });

  it('accetta ancora le schede aperte prima, con l\'identificativo solo nel modulo', async () => {
    expect(await answer(request({ formId: 'mia' }).req)).toEqual([200, 'ok']);
    expect(await answer(request({ formId: 'altrui' }).req)).toEqual([403, 'forbidden']);
    expect(read).toHaveBeenCalledOnce();
  });

  it('dice quando le pagine sono troppe', async () => {
    read.mockRejectedValue(new TooManyPagesError());
    expect(await answer(request({ query: '?biographyId=mia' }).req)).toEqual([413, 'too_many_pages']);
  });
});
