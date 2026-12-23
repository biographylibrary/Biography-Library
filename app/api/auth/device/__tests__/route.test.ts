import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { hashDeviceToken } from '@/lib/server/trusted-devices';

type Row = Record<string, any>;
let devices: Row[] = [];
let profile: Row = {};
let ended: string[] = [];
let nextId = 0;
const generateLink = vi.fn();
const verifyOtp = vi.fn();

function table(name: string) {
  const filters: [string, unknown][] = [];
  let op: 'select' | 'delete' | 'update' = 'select';
  let patch: Row = {};
  const run = () => {
    if (name === 'profiles') return { data: [profile], error: null };
    const hit = devices.filter((d) => filters.every(([k, v]) => d[k] === v));
    if (op === 'delete') devices = devices.filter((d) => !hit.includes(d));
    if (op === 'update') hit.forEach((d) => Object.assign(d, patch));
    return { data: [...hit], error: null };
  };
  const q: any = {
    select: () => q,
    eq: (k: string, v: unknown) => (filters.push([k, v]), q),
    order: () => q,
    delete: () => ((op = 'delete'), q),
    update: (p: Row) => ((op = 'update'), (patch = p), q),
    insert: async (row: Row) => (devices.unshift({ id: `d${++nextId}`, ...row }), { error: null }),
    maybeSingle: async () => ({ data: run().data[0] ?? null, error: null }),
    then: (ok: any, ko: any) => Promise.resolve(run()).then(ok, ko),
  };
  return q;
}

vi.mock('@/lib/server/service-client', () => ({
  buildServiceClient: () => ({
    from: table,
    rpc: async (_: string, args: Row) => (ended.push(args.p_session_id), { error: null }),
    auth: {
      admin: {
        getUserById: async () => ({ data: { user: { email: 'maria@example.com' } }, error: null }),
        generateLink,
      },
    },
  }),
}));
vi.mock('@/lib/server/anon-client', () => ({ buildAnonClient: () => ({ auth: { verifyOtp } }) }));
vi.mock('@/lib/server/onboarding-api-auth', () => ({
  getAuthenticatedUser: async (req: Request) =>
    req.headers.get('authorization')
      ? { user: { id: 'u1' } }
      : { error: 'Authentication required', status: 401 },
}));

import { DELETE, GET, POST } from '../route';
import { POST as RESTORE } from '../restore/route';

const jwt = (sessionId: string) =>
  `x.${Buffer.from(JSON.stringify({ session_id: sessionId })).toString('base64url')}.y`;

function req(method: string, o: { token?: string; auth?: string; body?: unknown } = {}) {
  return new NextRequest('http://localhost/api/auth/device', {
    method,
    headers: {
      'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_4)',
      ...(o.auth ? { authorization: `Bearer ${jwt(o.auth)}` } : {}),
      ...(o.token ? { cookie: `bl_device=${o.token}` } : {}),
    },
    ...(o.body !== undefined ? { body: JSON.stringify(o.body) } : {}),
  });
}
const tokenFrom = (res: Response) =>
  /bl_device=([^;,]+)/.exec(res.headers.get('set-cookie') ?? '')?.[1] ?? '';

async function register(sessionId = 's1') {
  return tokenFrom(await POST(req('POST', { auth: sessionId, body: {} })));
}

beforeEach(() => {
  devices = [];
  ended = [];
  nextId = 0;
  profile = { role: 'user', account_status: 'active' };
  generateLink.mockReset().mockResolvedValue({
    data: { properties: { hashed_token: 'h' } },
    error: null,
  });
  verifyOtp.mockReset().mockResolvedValue({
    data: { session: { access_token: jwt('s2'), refresh_token: 'r2' } },
    error: null,
  });
});

describe('accesso lungo', () => {
  it('conserva solo l’impronta e mette un cookie HttpOnly di 12 mesi', async () => {
    const res = await POST(req('POST', { auth: 's1', body: {} }));
    const token = tokenFrom(res);
    expect(token.length).toBeGreaterThan(40);
    expect(devices[0]).toMatchObject({ token_hash: hashDeviceToken(token), label: 'iPhone', session_id: 's1' });
    expect(JSON.stringify(devices)).not.toContain(token);
    const cookie = res.headers.get('set-cookie')!;
    expect(cookie).toContain('Path=/api/auth/device; HttpOnly; SameSite=Strict; Max-Age=31536000');
  });

  it('il rinnovo non crea un secondo dispositivo', async () => {
    const token = await register();
    const res = await POST(req('POST', { auth: 's9', token, body: { renewOnly: true } }));
    expect(res.status).toBe(200);
    expect(devices).toHaveLength(1);
    expect(devices[0].session_id).toBe('s9');
  });

  it('un cookie rimasto da un altro account si butta, non si rinnova', async () => {
    const token = await register();
    devices[0].user_id = 'altro';
    const res = await POST(req('POST', { auth: 's1', token, body: { renewOnly: true } }));
    expect(res.status).toBe(404);
    expect(res.headers.get('set-cookie')).toContain('bl_device=;');
  });

  it('lo staff non può attivarlo', async () => {
    profile.role = 'reviewer';
    expect((await POST(req('POST', { auth: 's1', body: {} }))).status).toBe(403);
    expect(devices).toEqual([]);
  });

  it('oltre 10 dispositivi si scollega il più vecchio', async () => {
    for (let i = 1; i <= 11; i++) await register(`s${i}`);
    expect(devices).toHaveLength(10);
    expect(ended).toEqual(['s1']);
  });

  it('riapre la sessione e lega il dispositivo a quella nuova', async () => {
    const token = await register();
    const res = await RESTORE(req('POST', { token }));
    expect(await res.json()).toEqual({ accessToken: jwt('s2'), refreshToken: 'r2' });
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(devices[0].session_id).toBe('s2');
  });

  it('gettone ignoto, scaduto o account sospeso: nessuna sessione', async () => {
    expect((await RESTORE(req('POST', { token: 'inventato' }))).status).toBe(401);
    const token = await register();
    profile.account_status = 'suspended';
    expect((await RESTORE(req('POST', { token }))).status).toBe(403);
    profile.account_status = 'active';
    const second = await register();
    devices[0].expires_at = '2020-01-01T00:00:00Z';
    expect((await RESTORE(req('POST', { token: second }))).status).toBe(401);
    expect(generateLink).not.toHaveBeenCalled();
  });

  it('scollegare un telefono chiude la sua sessione, solo se è dell’autore', async () => {
    await register();
    devices.push({ id: 'estraneo', user_id: 'u2', session_id: 'sx' });
    const del = (id: string) => DELETE(req('DELETE', { auth: 's5', body: { scope: 'one', id } }));
    expect((await del('estraneo')).status).toBe(404);
    expect((await del('d1')).status).toBe(200);
    expect(ended).toEqual(['s1']);
    expect(devices.map((d) => d.id)).toEqual(['estraneo']);
  });

  it('uscire da qui basta il cookie; uscire da tutti chiede l’accesso', async () => {
    const token = await register();
    expect((await DELETE(req('DELETE', { token, body: { scope: 'all' } }))).status).toBe(401);
    expect((await DELETE(req('DELETE', { token, body: { scope: 'current' } }))).status).toBe(200);
    expect(devices).toEqual([]);
    expect(ended).toEqual([]);
  });

  it('l’elenco segna il dispositivo in uso e non espone impronte', async () => {
    const token = await register();
    const text = await (await GET(req('GET', { auth: 's1', token }))).text();
    expect(JSON.parse(text).devices[0]).toMatchObject({ id: 'd1', label: 'iPhone', current: true });
    expect(text).not.toContain('hash');
  });
});
