import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDb, type FakeDb } from './helpers/fake-supabase';

const chat = vi.fn();
vi.mock('@/lib/agents/infomaniak-client', () => ({ chat: (...a: unknown[]) => chat(...a) }));
let ctx: { userId: string; role: string } | null = null;
vi.mock('@/lib/server/admin-api-auth', () => ({
  getCallerStaffContext: vi.fn(async () => ctx),
  isStaffModerator: (role: string) => role !== 'user',
}));
let db: FakeDb;
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => db.client }));
vi.mock('@/lib/server/screening-public-text', () => ({
  fetchScreeningPublicText: vi.fn(async () => ({ text: '[SECTION: freeflow]\n# Titulo\n\nPrimeiro.\n\nSegundo.' })),
}));

import { POST } from '@/app/api/admin/review/[id]/translate/route';
import { runPhotoScreening, parsePhotoVerdict } from '@/lib/agents/screening/run-photo-screening';
import { buildTranslationParts, translateTexts } from '@/lib/server/review-translation';

const usage = { userId: 'u', biographyId: 'b' };
/** Risponde come il modello: ripete il segno di ogni pezzo e traduce quelli non saltati. */
const model = (skip: number[] = [], finish = 'stop') => async (o: { messages: Array<{ content: string }> }) => {
  const pieces = Array.from(o.messages[0].content.split('\n\n').slice(1).join('\n\n').matchAll(/<<(\w+):(\d+)>>\n([^<]*)/g));
  return {
    finish_reason: finish,
    content: pieces.filter((p) => !skip.includes(Number(p[2]))).map((p) => `<<${p[1]}:${p[2]}>>\nT(${p[3].trim()})`).join('\n'),
  };
};

beforeEach(() => {
  chat.mockReset();
  chat.mockImplementation(model());
  ctx = { userId: 'rev', role: 'reviewer' };
  db = createFakeDb({
    profiles: [
      { id: 'rev', name: 'Rita', role: 'reviewer', language: 'it', account_status: 'active' },
      { id: 'autore', name: 'Autore', role: 'user', language: 'pt', account_status: 'active' },
    ],
    reviewer_languages: [],
    biographies: [{ id: 'b1', user_id: 'autore', status: 'under_review', record_language_tag: 'pt-PT' }],
    moderation_reports: [{
      id: 'r1', biography_id: 'b1', origin: 'screening', status: 'assigned',
      ai_analysis: { flagged_passages: [{ text: 'lieve', reason: 'motivo 1', level: 1 }, { text: 'grave', reason: 'motivo 3', level: 3 }] },
    }],
    moderation_messages: [],
  });
});
const call = async (body: Record<string, unknown>) => {
  const res = await POST(new Request('http://x', { method: 'POST', body: JSON.stringify(body) }) as never, { params: Promise.resolve({ id: 'b1' }) });
  return { status: res.status, body: await res.json() };
};

describe('traduzione d’emergenza', () => {
  it('traduce i passaggi nell’ordine di lettura, lascia traccia e poi una parte alla volta', async () => {
    const start = await call({ target: 'it' });
    expect(start.body).toMatchObject({ parts: 1, passages: [{ text: 'T(grave)', reason: 'T(motivo 3)' }, { text: 'T(lieve)' }] });
    expect(db.tables.moderation_messages).toHaveLength(1);
    expect(db.tables.moderation_messages[0]).toMatchObject({ report_id: 'r1', is_internal: true });
    const part = await call({ target: 'it', part: 0 });
    expect(part.body.items).toEqual([
      { block: 0, paragraph: 0, text: 'T(Titulo)' },
      { block: 0, paragraph: 1, text: 'T(Primeiro.)' },
      { block: 0, paragraph: 2, text: 'T(Segundo.)' },
    ]);
    expect(db.tables.moderation_messages).toHaveLength(1);
  });

  it('se qualcuno legge la lingua dice chi e chiede conferma', async () => {
    db.tables.profiles.push({ id: 'pt', name: 'Paulo', role: 'admin', language: 'pt', account_status: 'active' });
    expect(await call({ target: 'it' })).toMatchObject({ status: 409, body: { error: 'reader_available', readers: ['Paulo'] } });
    expect(chat).not.toHaveBeenCalled();
    expect((await call({ target: 'it', confirmed: true })).status).toBe(200);
    expect(db.tables.moderation_messages[0].message).toContain('Paulo');
  });

  it('non serve a leggere bozze, testi propri o senza un caso, né a chi non è staff', async () => {
    db.tables.biographies[0].status = 'draft';
    expect((await call({ target: 'it' })).status).toBe(409);
    db.tables.biographies[0].status = 'under_review';
    db.tables.moderation_reports[0].status = 'decided';
    expect((await call({ target: 'it' })).body.error).toBe('no_open_case');
    ctx = { userId: 'autore', role: 'admin' };
    expect((await call({ target: 'it' })).status).toBe(403);
    ctx = { userId: 'x', role: 'user' };
    expect((await call({ target: 'it' })).status).toBe(403);
    expect(chat).not.toHaveBeenCalled();
  });

  it('ciò che manca si richiede una volta, poi resta segnato come non tradotto', async () => {
    chat.mockImplementationOnce(model([1])).mockImplementationOnce(model());
    expect(await translateTexts(['a', 'b'], 'it', 'pt', usage)).toEqual(['T(a)', 'T(b)']);
    chat.mockImplementation(model([0]));
    expect(await translateTexts(['a'], 'it', 'pt', usage)).toEqual([null]);
  });

  it('una risposta tagliata non mostra il pezzo a metà', async () => {
    chat.mockImplementationOnce(model([], 'length')).mockRejectedValueOnce(new Error('giù'));
    expect(await translateTexts(['a', 'b'], 'it', 'pt', usage)).toEqual(['T(a)', null]);
  });

  it('un testo lungo si divide senza perdere nulla', () => {
    const long = Array.from({ length: 900 }, (_, i) => `Frase numero ${i}.`).join(' ');
    const parts = buildTranslationParts([{ key: 'freeflow', text: `${long}\n\nFine.` }]);
    expect(parts.length).toBeGreaterThan(3);
    expect(parts.flat().filter((p) => p.paragraph === 0).map((p) => p.text).join('')).toBe(long);
    expect(parts.flat().at(-1)).toMatchObject({ paragraph: 1, text: 'Fine.' });
  });
});

describe('controllo delle foto', () => {
  const photo = (key: string, load = async () => 'data:image/jpeg;base64,AA==') => ({ mediaId: key, key, load });

  it('solo uno zero leggibile è pulito', () => {
    expect(parsePhotoVerdict('{"severity":0,"reason":""}')).toEqual({ severity: 0, reason: '' });
    expect(parsePhotoVerdict('Ecco: {"severity":"2","reason":"x"}')).toEqual({ severity: 2, reason: 'x' });
    expect(parsePhotoVerdict('{"severity":0.4}')?.severity).toBe(1);
    for (const bad of ['', 'ok', '{}', '{"severity":""}', '{"severity":null}', '{"severity":-1}', '{"severity":']) {
      expect(parsePhotoVerdict(bad)).toBeNull();
    }
  });

  it('una foto illeggibile, un modello muto o in errore restano «non esaminate»', async () => {
    chat.mockImplementation(async (o: { messages: Array<{ images: string[] }> }) => {
      expect(o.messages[0].images).toHaveLength(1);
      return { content: 'non saprei', finish_reason: 'stop' };
    });
    expect(await runPhotoScreening([photo('photo:1')], 'it')).toEqual({ passages: [], unexamined: ['photo:1'] });
    chat.mockRejectedValue(new Error('giù'));
    const broken = photo('photo:2', async () => { throw new Error('file mancante'); });
    expect((await runPhotoScreening([photo('photo:1'), broken], 'it')).unexamined).toEqual(['photo:1', 'photo:2']);
  });

  it('una segnalazione senza motivo resta una segnalazione e indica la foto', async () => {
    chat.mockResolvedValue({ content: '{"severity":3}', finish_reason: 'stop' });
    const { passages } = await runPhotoScreening([photo('photo:cover')], 'it');
    expect(passages[0]).toMatchObject({ severity: 3, section_key: 'photo:cover', media_id: 'photo:cover' });
    expect(passages[0].reason).not.toBe('');
  });
});
